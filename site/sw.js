/* Service worker: keeps the site working offline, so the app opens without a connection */
const CACHE = "wbk-7497e0e5";
const CORE = ["/", "/offline.html", "/styles.css?v=7497e0e5", "/app.js?v=7497e0e5", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/favicon.svg", "/img/sample-phone.webp", "/img/sample-desktop.webp", "/qr-small.png", "/sample/", "/privacy/"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/(^|\.)(fonts\.googleapis|fonts\.gstatic)\.com$/.test(url.hostname)) {
    // Web fonts: keep a copy so the app looks right offline
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    // Pages: try the network first so updates show at once, fall back to the saved copy
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("/offline.html"))));
    return;
  }
  // Files: use the saved copy, refresh it in the background
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
