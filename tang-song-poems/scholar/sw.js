const C='tsp-sr-v1';
const CORE=["./", "./index.html", "./manifest.webmanifest", "./lib.json", "./dict.json", "./pdfkit.js", "./media/logo.webp", "./media/icon-192.png", "./media/icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))); self.clients.claim();});
self.addEventListener('fetch',e=>{const r=e.request; if(r.method!=='GET')return; const u=new URL(r.url); if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){ e.respondWith(fetch(r).then(res=>{caches.open(C).then(c=>c.put(r,res.clone()));return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html')))); return; }
 e.respondWith(caches.open(C).then(async c=>{ const hit=await c.match(r);
  if(hit){ e.waitUntil(fetch(r).then(res=>{ if(res&&res.ok) c.put(r,res.clone()); }).catch(()=>{})); return hit; }
  try{ const res=await fetch(r); if(res&&res.ok) c.put(r,res.clone()); return res; }
  catch(err){ return (await c.match('./index.html'))||Response.error(); } }));
});
