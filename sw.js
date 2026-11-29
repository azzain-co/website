/* Service worker: بيخلي الموقع يشتغل كتطبيق ويفتح صفحة "غير متصل" من غير نت.
   غيّر رقم الإصدار كل ما ترفع تعديلات عشان الزوار ياخدوا النسخة الجديدة */
const VERSION = "azzain-v10";
const CORE = ["./", "index.html", "offline.html", "manifest.webmanifest",
  "assets/css/style.css", "assets/css/features.css", "assets/css/art.css", "assets/css/anim.css", "assets/css/gradients.css", "assets/css/extras.css", "assets/css/ux.css",
  "assets/js/i18n.js", "assets/js/icons.js", "assets/js/data.js", "assets/js/city-pages.js", "assets/js/main.js", "assets/js/features.js", "assets/js/extras.js", "assets/js/anim.js",
  "assets/icons/icon.svg", "assets/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    /* الصفحات: من النت الأول، ولو مفيش نت من الكاش أو صفحة غير متصل */
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((r) => r || caches.match("offline.html"))));
    return;
  }
  /* الملفات الثابتة: من الكاش وبعدين يتحدث في الخلفية */
  e.respondWith(caches.match(req).then((cached) => {
    const net = fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; }).catch(() => cached);
    return cached || net;
  }));
});
