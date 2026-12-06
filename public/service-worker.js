const CACHE_NAME="bhadex-public-v12-admin-brand";
const STATIC_ASSETS=["/styles.css","/app.js","/install.js","/app-shell.js","/announcement-banner.js","/icons/bhadex-icon.svg","/icons/bhadex-app-icon.svg","/icons/bhadex-admin-192.png","/icons/bhadex-admin-icon.svg","/manifest.webmanifest","/admin.webmanifest","/index.html","/app-start.html","/marketplace.html","/promotions.html"];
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


// BHADEX ADMIN background push notifications.
// Never include order references, customer details, or account data in lock-screen alerts.
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const product = String(data.product || "New order").replace(/[\r\n\u0000-\u001f]/g, " ").trim().slice(0, 80) || "New order";
  const customerEmail = String(data.customerEmail || "").replace(/[\r\n\u0000-\u001f]/g, " ").trim().slice(0, 120);
  const title = "New paid order";
  const options = {
    body: customerEmail ? product + " — " + customerEmail : product,
    icon: "/icons/bhadex-admin-192.png",
    badge: "/icons/bhadex-admin-192.png",
    tag: "bhadex-admin-new-order",
    renotify: true,
    data: { url: "/admin-app/" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL("/admin-app/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients => {
    for (const client of clients) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
