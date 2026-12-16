/* اللغة: الصفحات العربي في الجذر، والإنجليزي في فولدر en/
   T("عربي", "English") بيرجع النص حسب لغة الصفحة */
const LANG = document.documentElement.lang === "en" ? "en" : "ar";
const T = (ar, en) => (LANG === "en" ? en : ar);
const BASE = LANG === "en" ? "../" : "";               // مسار الجذر من الصفحة الحالية
const asset = (p) => (!p || /^(https?:|data:|\/)/.test(p) ? p : BASE + p);
const EN_PAGES = ["index.html", "about.html", "projects.html", "contact.html", "privacy.html", "track.html", "work-warranty.html"];
const langSwitchHref = () => {
  const file = location.pathname.split("/").pop() || "index.html";
  if (LANG === "en") return "/" + (file === "index.html" ? "" : file);
  return "/en/" + (EN_PAGES.includes(file) && file !== "index.html" ? file : "");
};

/* لو صورة خارجية ماتحملتش، اعرض الصورة المؤقتة المحلية (data-fallback) */
window.addEventListener("error", (e) => {
  const img = e.target;
  if (img && img.tagName === "IMG" && img.dataset.fallback && img.src.indexOf(img.dataset.fallback) === -1) {
    img.src = img.dataset.fallback;
  }
}, true);
