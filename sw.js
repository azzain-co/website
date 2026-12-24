/* Service worker: بيخلي الموقع يشتغل كتطبيق ويفتح صفحة "غير متصل" من غير نت.
   غيّر رقم الإصدار كل ما ترفع تعديلات عشان الزوار ياخدوا النسخة الجديدة */
const VERSION = "azzain-v106";
const CORE = ["./", "/offline", "/en/offline", "manifest.webmanifest",
  "assets/css/site.css",
  "assets/js/i18n.js", "assets/js/icons.js", "assets/js/data.js", "assets/js/city-pages.js", "assets/js/main.js", "assets/js/features.js", "assets/js/extras.js", "assets/js/anim.js",
  "assets/js/home-main.js?v=20261224g", "assets/js/home-anim.js?v=20261223a",
  "assets/icons/icon.svg", "assets/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* الحسابات والـ API: من النت دايمًا ومش بتتخزن أبدًا (بيانات شخصية وحالة تسجيل الدخول) */
const NO_CACHE = /^\/(api\/|assets\/video\/|_private\/|(en\/)?(account|admin|login|reset)(\.html)?$)/;
const cacheable = (res) => res && res.ok && res.type === "basic";

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (NO_CACHE.test(url.pathname)) return;
  if (req.mode === "navigate") {
    /* الصفحات: من النت الأول، ولو مفيش نت من الكاش أو صفحة غير متصل */
    e.respondWith(fetch(req).then((res) => { if (cacheable(res)) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req).then((r) => r || caches.match(url.pathname.startsWith("/en/") ? "/en/offline" : "/offline"))));
    return;
  }
  /* الملفات الثابتة: من الكاش وبعدين يتحدث في الخلفية */
  e.respondWith(caches.match(req).then((cached) => {
    const net = fetch(req).then((res) => { if (cacheable(res)) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; }).catch(() => cached);
    return cached || net;
  }));
});
