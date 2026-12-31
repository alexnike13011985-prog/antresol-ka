const CACHE='antresol-v3';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys().then(names=>Promise.all(names.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())
 );
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 const isPage=req.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname==='/antresol-ka/';
 if(isPage){
  // страница: ВСЕГДА из сети, кэш — только если нет интернета
  e.respondWith(
   fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(req,c));return res;})
   .catch(()=>caches.match(req).then(r=>r||caches.match('/antresol-ka/index.html')))
  );
 }else{
  // картинки/шрифты/pdf.js: сначала кэш, иначе сеть
  e.respondWith(
   caches.match(req).then(r=>r||fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(req,c));return res;}).catch(()=>r))
  );
 }
});
