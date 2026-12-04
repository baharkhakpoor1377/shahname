// Offline shell: the app itself and cover pictures are cached; audio is always streamed.
const V='shahname-v1',SHELL=['/','/app.js','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range')||/\.(m4a|mp3|aac|wav|ogg|mp4)$/i.test(u.pathname))return;
  const fresh=u.origin===location.origin&&(u.pathname==='/'||/\.(js|json|html)$/.test(u.pathname));
  if(fresh){ // network first, fall back to cache
    e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r)));
  }else{ // pictures and fonts: cache first
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x})));
  }
});
