const CACHE_NAME="bhadex-public-v10-admin-pwa-icons";
const STATIC_ASSETS=["/styles.css","/app.js","/install.js","/app-shell.js","/announcement-banner.js","/icons/bhadex-icon.svg","/icons/bhadex-app-icon.svg","/icons/bhadex-admin-192.png","/icons/bhadex-admin-512.png","/manifest.webmanifest","/admin.webmanifest","/index.html","/app-start.html","/marketplace.html","/promotions.html"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(STATIC_ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  if(url.pathname.startsWith("/api/")||/\/(admin|account|payment|login|register|track|forgot-password)\.html$/i.test(url.pathname))return;
  if(request.mode==="navigate" && url.pathname==="/admin.html"){ event.respondWith(fetch(request)); return; }
  if(request.mode==="navigate"){
    if(!["/","/index.html","/marketplace.html","/app-start.html","/promotions.html","/about.html","/faq.html"].includes(url.pathname))return;
    event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match(request).then(hit=>hit||caches.match("/app-start.html"))));
    return;
  }
  if(STATIC_ASSETS.includes(url.pathname)){
    event.respondWith(caches.match(request).then(hit=>hit||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;})));
  }
});
