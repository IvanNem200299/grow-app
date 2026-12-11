const CACHE="grow-v5-live";
const FILES=["./","./index.html","./manifest.json",
"./birch-1.webp","./birch-2.webp","./birch-3.webp","./birch-4.webp",
"./olive-1.webp","./olive-2.webp","./olive-3.webp","./olive-4.webp",
"./oak-1.webp","./oak-2.webp","./oak-3.webp","./oak-4.webp",
"./lavender-1.webp","./lavender-2.webp","./lavender-3.webp","./lavender-4.webp",
"./forest-texture.jpg"];
self.addEventListener("install",event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET") return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;
  if(request.mode==="navigate" || url.pathname.endsWith(".html")){
    event.respondWith(fetch(request,{cache:"no-store"}).then(response=>{
      const copy=response.clone();
      caches.open(CACHE).then(cache=>cache.put(request,copy));
      return response;
    }).catch(()=>caches.match(request).then(cached=>cached||caches.match("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});
