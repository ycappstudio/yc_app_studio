/* Light & Shade - AI worker: person, object and sky masks, face finding, face points, detail.
   MODNet, U2-Net-p and MediaPipe Face Mesh (Apache-2.0), Sky-Segmentation (MIT), Real-ESRGAN (BSD-3-Clause) with ONNX Runtime Web (MIT), on this device only. */
const CACHE = 'ls-model-v1', ses = {};
async function get(name, note) {
  const url = new URL('models/' + name, self.location.href).href; let cache = null, res = null; try { cache = await caches.open(CACHE); res = await cache.match(url); } catch (e) { cache = null; }
  const stored = !!res; if (!res) { res = await fetch(url); if (!res.ok) throw new Error('download ' + res.status); } const total = +res.headers.get('content-length') || 13e6, rd = res.body.getReader(), list = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; list.push(value); n += value.length; if (!stored) note(Math.min(1, n / total)); } const out = new Uint8Array(n); let o = 0; for (const c of list) { out.set(c, o); o += c.length; } if (cache && !stored) { try { await cache.put(url, new Response(out)); } catch (e) {} } return out;
}
let q = Promise.resolve();
onmessage = e => { q = q.then(() => job(e.data)); };
async function job({ id, m, input, dims, data, only }) {
  if (!data) { try { await ses[m].release(); } catch (x) {} delete ses[m]; postMessage({ t: 'done', id }); return; } // finished with this model
  try {
    if (!self.ort) { importScripts('ort/ort.wasm.min.js'); ort.env.wasm.wasmPaths = new URL('ort/', self.location.href).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) : 1; }
    if (!ses[m]) { const b = await get(m + '.bin', p => postMessage({ t: 'load', id, p })); ses[m] = await ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false }); }
    const r = await ses[m].run({ [input]: new ort.Tensor('float32', data, dims) }), out = {}; for (const k of only || Object.keys(r)) out[k] = Float32Array.from(r[k].data);
    if (m === 'person' || m === 'object' || m === 'sky') { try { await ses[m].release(); } catch (x) {} delete ses[m]; } // give the memory back
    postMessage({ t: 'done', id, out });
  } catch (err) { delete ses[m]; postMessage({ t: 'error', id, m: String(err && err.message || err) }); }
}
