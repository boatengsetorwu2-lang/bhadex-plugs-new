"use strict";

// Separate-origin BHADEX ADMIN shell.
// All admin API requests are securely proxied to the existing main backend,
// which continues to own authentication, sessions, business logic and database access.
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 10000);
const backendValue = String(process.env.ADMIN_BACKEND_URL || "").trim();
if (!backendValue) throw new Error("ADMIN_BACKEND_URL must point to the existing BHADEX PLUGS backend.");
const backend = new URL(backendValue);
if (backend.protocol !== "https:" && backend.protocol !== "http:") {
  throw new Error("ADMIN_BACKEND_URL must use HTTP or HTTPS.");
}
if (process.env.NODE_ENV === "production" && backend.protocol !== "https:") {
  throw new Error("ADMIN_BACKEND_URL must use HTTPS in production.");
}

const publicDir = path.join(__dirname, "public");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function sendFile(res, file, cache = "no-cache") {
  fs.readFile(file, (error, data) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }
    res.writeHead(200, {
      "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin"
    });
    res.end(data);
  });
}

function proxyToBackend(req, res) {
  const transport = backend.protocol === "https:" ? https : http;
  const targetPath = new URL(req.url, backend).pathname + new URL(req.url, backend).search;
  const headers = { ...req.headers, host: backend.host };
  // The browser's admin-origin session cookie is relayed to the existing
  // backend. Set-Cookie responses return through this proxy to the admin origin.
  delete headers["content-length"];
  const proxyReq = transport.request({
    protocol: backend.protocol,
    hostname: backend.hostname,
    port: backend.port || (backend.protocol === "https:" ? 443 : 80),
    method: req.method,
    path: targetPath,
    headers
  }, proxyRes => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxyReq.on("error", error => {
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "The BHADEX backend could not be reached." }));
    console.error("Admin proxy error:", error.message);
  });
  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://admin.local");
  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, service: "bhadex-admin" }));
  }

  if (url.pathname === "/admin-app" || url.pathname === "/admin-app/" || url.pathname === "/") {
    return sendFile(res, path.join(publicDir, "admin.html"));
  }
  if (url.pathname === "/admin.html") {
    res.writeHead(302, { Location: "/admin-app/", "Cache-Control": "no-store" });
    return res.end();
  }
  if (url.pathname === "/admin.webmanifest") {
    return sendFile(res, path.join(publicDir, "admin.webmanifest"));
  }
  if (url.pathname === "/service-worker.js") {
    res.writeHead(200, {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/admin-app/",
      "X-Content-Type-Options": "nosniff"
    });
    return res.end(`self.addEventListener("install", event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", event => { event.waitUntil(self.clients.claim()); });
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const title = data.title || "BHADEX ADMIN · New order";
  const options = {
    body: data.body || "A new paid order has been received.",
    icon: "/icons/bhadex-notification-icon.svg",
    badge: "/icons/bhadex-notification-icon.svg",
    tag: "bhadex-new-paid-order",
    renotify: true,
    data: { url: data.url || "/admin-app/" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data && event.notification.data.url || "/admin-app/", self.location.origin).href;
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
self.addEventListener("fetch", event => {
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => new Response("You are offline. Reconnect to use BHADEX Admin.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })));
  }
});`);
  }
  if (url.pathname.startsWith("/icons/")) {
    const name = path.basename(url.pathname);
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
      res.writeHead(400); return res.end("Bad request");
    }
    return sendFile(res, path.join(publicDir, "icons", name), "public, max-age=3600");
  }

  // Only application API and the existing backend status endpoint are proxied.
  if (url.pathname.startsWith("/api/") || url.pathname === "/status") {
    return proxyToBackend(req, res);
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log("BHADEX ADMIN service listening on port " + PORT);
});
