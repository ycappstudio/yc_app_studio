/* Light & Shade - offline support. Also adds the isolation headers that let the AI use several CPU cores. */
const V = 'ls-app-1.6.2';
const SHELL = ['./', 'index.html', 'app.js', 'overlays.js', 'edit.js', 'collage.js', 'poster.js', 'batch.js', 'creative.js', 'portrait.js', 'people.js', 'scene.js', 'install.js', 'fonts.js', 'vision.js', 'worker.js', 'manifest.webmanifest', 'manifest-zh.webmanifest', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/apple-touch-icon.png', 'assets/favicon.png', 'assets/sample.jpg', 'assets/wechat-tip.jpg'];
const LAZY = /\/(ort|fonts|skies)\//, ORT = 'ls-ort-1';

self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('ls-app-') && x !== V).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));

function isolate(r) {
  if (!r || r.status === 0 || r.type === 'opaque') return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/share')) { // a photo sent from the gallery on Android
    e.respondWith((async () => { try { const f = (await e.request.formData()).get('photo'), c = await caches.open('ls-share'); if (f) await c.put('shared', new Response(f, { headers: { 'content-type': f.type || 'image/jpeg', 'x-name': encodeURIComponent(f.name || 'photo') } })); } catch (x) {} return Response.redirect('./?shared=1', 303); })()); return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/models/')) return; // the AI worker keeps its own copy
  e.respondWith((async () => {
    const c = await caches.open(LAZY.test(u.pathname) ? ORT : V);
    if (LAZY.test(u.pathname)) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return isolate(hit);
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return isolate(r);
    }
    try {
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return isolate(r);
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html'));
      if (hit) return isolate(hit);
      throw err;
    }
  })());
});
