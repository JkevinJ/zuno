/* ZUNŌ : garde l'application disponible sans Internet ; la page est rafraîchie dès qu'il y a du réseau */
const V='zuno-1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zuno-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
  const page=r.mode==='navigate'||r.url.split('?')[0].endsWith('/index.html');
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(page?r.url:r,page?{cache:'no-cache'}:{}).then(res=>{if(res.ok)c.put(r,res.clone());return res});
    if(!hit)return net;
    if(!page){net.catch(()=>{});return hit}
    return Promise.race([net.then(res=>res.ok?res:hit,()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),2500))]);
  })));
});
