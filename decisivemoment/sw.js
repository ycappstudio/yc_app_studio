// Decisive Moment - offline support. (c) 2026 YC APP STUDIO
const V='dm-1.3.1',CORE=['./','index.html','manifest.webmanifest','assets/logo.png','assets/favicon.png','assets/icon-192.png','assets/wechat-tip.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dm-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Network first, so an upload shows at once; the saved copy is used offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(q=>{if(q.ok){const c=q.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return q}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
