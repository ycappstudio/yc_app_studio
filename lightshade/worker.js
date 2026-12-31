/* Light & Shade - AI fill worker. Runs LaMa (Apache-2.0) with ONNX Runtime Web (MIT) on this device only.
   The weights are shared by three small graphs (256, 384, 512 px). Joining the bytes of the
   weight file and a graph file gives one valid ONNX model, so each graph reuses one download. */
const CACHE = 'ls-model-v1', PARTS = ['weights-0.bin', 'weights-1.bin', 'weights-2.bin'], WEIGHT_BYTES = 64187279;
let session = null, size = 0;

async function get(name, onBytes) {
  const url = new URL('models/' + name, self.location.href).href;
  let cache = null, res = null;
  try { cache = await caches.open(CACHE); res = await cache.match(url); } catch (e) { cache = null; }
  const stored = !!res;
  if (!res) {
    res = await fetch(url);
    if (!res.ok) throw new Error('download ' + res.status);
  }
  const rd = res.body.getReader(), list = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; list.push(value); n += value.length; onBytes && onBytes(value.length); }
  const out = new Uint8Array(n); let o = 0;
  for (const c of list) { out.set(c, o); o += c.length; }
  if (cache && !stored) { try { await cache.put(url, new Response(out)); } catch (e) {} }
  return out;
}

async function load(S) {
  if (session && size === S) return;
  if (session) { try { await session.release(); } catch (e) {} session = null; }
  if (!self.ort) {
    importScripts('ort/ort.wasm.min.js');
    ort.env.wasm.wasmPaths = new URL('ort/', self.location.href).href;
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 1;
  }
  let got = 0, last = 0;
  const graph = await get('lama-' + S + '.bin');
  let all = new Uint8Array(WEIGHT_BYTES + graph.length), o = 0;
  for (const p of PARTS) {
    const b = await get(p, k => { got += k; if (got - last > 5e5) { last = got; postMessage({ t: 'load', p: got / WEIGHT_BYTES }); } });
    if (o + b.length > WEIGHT_BYTES) throw new Error('model size');
    all.set(b, o); o += b.length;
  }
  if (o !== WEIGHT_BYTES) throw new Error('model size');
  all.set(graph, o);
  postMessage({ t: 'start' });
  session = await ort.InferenceSession.create(all, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false, extra: { session: { disable_quant_qdq: '1' } } });
  size = S;
}

onmessage = async e => {
  const { id, S, rgba, mask } = e.data;
  try {
    await load(S);
    postMessage({ t: 'run' });
    const n = S * S, x = new Float32Array(3 * n), m = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      x[i] = rgba[i * 4] / 255; x[i + n] = rgba[i * 4 + 1] / 255; x[i + 2 * n] = rgba[i * 4 + 2] / 255;
      m[i] = mask[i] ? 1 : 0;
    }
    const r = await session.run({ image: new ort.Tensor('float32', x, [1, 3, S, S]), mask: new ort.Tensor('float32', m, [1, 1, S, S]) });
    const y = r.output.data, out = new Uint8ClampedArray(n * 4);
    for (let i = 0; i < n; i++) { out[i * 4] = y[i]; out[i * 4 + 1] = y[i + n]; out[i * 4 + 2] = y[i + 2 * n]; out[i * 4 + 3] = 255; }
    postMessage({ t: 'done', id, out }, [out.buffer]);
  } catch (err) {
    session = null; size = 0;
    postMessage({ t: 'error', id, m: String(err && err.message || err) });
  }
};
