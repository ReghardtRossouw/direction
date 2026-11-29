const CACHE='direction-pwa-v1.3.2';
const FILES=['./index.html','./style.css?v=1.3.2','./app.js?v=1.3.2','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith('direction-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 if(url.searchParams.has('direction-update')){e.respondWith(fetch(req,{cache:'no-store'}));return;}
 e.respondWith((async()=>{const c=await caches.open(CACHE);
 const navigation=req.mode==='navigate';
 // A live navigation must try the network; offline uses the bundled release.
 try{const response=await fetch(req,{cache:'no-store'});if(response.ok&&!navigation)await c.put(req,response.clone());return response;}catch(err){return (await c.match(req))||(navigation&&await c.match(new URL('./index.html',self.registration.scope)))||Response.error();}
 })());
});
