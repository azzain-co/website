/* اللغة: الصفحات العربي في الجذر، والإنجليزي في فولدر en/
   T("عربي", "English") بيرجع النص حسب لغة الصفحة */
const LANG = document.documentElement.lang === "en" ? "en" : "ar";
const T = (ar, en) => (LANG === "en" ? en : ar);
const BASE = LANG === "en" ? "../" : "";               // مسار الجذر من الصفحة الحالية
const asset = (p) => (!p || /^(https?:|data:|\/)/.test(p) ? p : BASE + p);
const ROOT = LANG === "en" ? "/en/" : "/";               // بداية روابط الصفحات (من غير .html)
const EN_PAGES = ["about", "projects", "contact", "privacy", "track", "work-warranty"];
const langSwitchHref = () => {
  const name = location.pathname.split("/").pop().replace(/(^index)?\.html$/, "");
  return (LANG === "en" ? "/" : "/en/") + (EN_PAGES.includes(name) ? name : "");
};

/* لو صورة خارجية ماتحملتش، اعرض الصورة المؤقتة المحلية (data-fallback) */
window.addEventListener("error", (e) => {
  const img = e.target;
  if (img && img.tagName === "IMG" && img.dataset.fallback && img.src.indexOf(img.dataset.fallback) === -1) {
    img.src = img.dataset.fallback;
  }
}, true);
