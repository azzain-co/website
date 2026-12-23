/* Generated from main.js by .github/scripts/build-home-main.mjs — do not edit. */
(function () {
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const $ = (sel) => document.querySelector(sel);
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* رابط تخطي للمحتوى (للكيبورد) */
  const firstMain = document.querySelector("main") || document.querySelector(".hero, .page-banner, .city-hero, .leak-hero");
  if (firstMain) { firstMain.id = firstMain.id || "main"; document.body.insertAdjacentHTML("afterbegin", `<a class="skip-link" href="${location.pathname}#${firstMain.id}">${T("تخطي إلى المحتوى", "Skip to content")}</a>`); }

  /* شريط الأكشن الثابت على الموبايل */
  const ic = (n) => (typeof ICONS !== "undefined" ? ICONS.svg(n) : "");
  document.body.insertAdjacentHTML("beforeend", `
    <nav class="mobile-bar" aria-label="${T("تواصل سريع", "Quick contact")}">
      <a href="tel:${SITE.phone}" class="mb-call">${ic("phone")}${T("اتصال", "Call")}</a>
      <a href="${wa(T("مرحبًا، أرغب في التواصل بخصوص خدمات الصيانة والتشطيبات لمنشأتنا.", "Hello, I would like to discuss maintenance and fit-out services for our facility."))}" target="_blank" rel="noopener" class="mb-wa">${ic("chat")}${T("واتساب", "WhatsApp")}</a>
      <a href="${ROOT}contact#quote" class="mb-quote">${ic("calendar")}${T("احجز معاينة", "Book a visit")}</a>
    </nav>`);

  document.body.insertAdjacentHTML("beforeend", `
    <a class="wa-float" href="${wa(T("مرحبًا، أرغب في التواصل بخصوص خدمات الصيانة والتشطيبات لمنشأتنا.", "Hello, I would like to discuss maintenance and fit-out services for our facility."))}" target="_blank" rel="noopener" aria-label="${T("تواصل عبر واتساب", "Chat on WhatsApp")}">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3z"/></svg>
      <span>${T("تواصل واتساب", "WhatsApp us")}</span>
    </a>`);

  const menu = $(".menu"), toggle = $(".menu-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  /* الضغط في أي مكان برّه القائمة بيقفلها.
     pointerdown كمان علشان Safari على الآيفون مش بيبعت click لما اللمس يكون على مساحة فاضية */
  const closeOutside = (e) => {
    if (!menu || !menu.classList.contains("open") || menu.contains(e.target) || (toggle && toggle.contains(e.target))) return;
    menu.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  };
  document.addEventListener("click", closeOutside);
  document.addEventListener("pointerdown", closeOutside);
  /* عناوين المجموعات جوه القائمة ثابتة مفتوحة (الخدمات كلها ظاهرة ورا بعض) */
  document.querySelectorAll(".mm-head").forEach((h) => h.removeAttribute("aria-expanded"));
  document.querySelectorAll(".dd-btn, .dd-label").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    /* فتح قائمة يقفل أي قائمة تانية مفتوحة (التسربات / العزل) */
    document.querySelectorAll(".dd.open").forEach((d) => { if (!d.contains(b)) { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); } });
    const open = b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded", open);
  }));
  /* قائمة الموبايل: السطر كله (اسم القسم والسهم والمسافة بينهم) بيفتح ويقفل خدمات القسم،
     وأول سطر جوه الخدمات رابط لصفحة القسم نفسها (نفس الرابط الحالي). الكمبيوتر زي ما هو */
  const mobileMenu = window.matchMedia("(max-width: 900px)");
  document.querySelectorAll(".site-header .dd-mega").forEach((dd) => {
    const top = dd.querySelector(":scope > .dd-top"), btn = dd.querySelector(":scope > .dd-btn"), list = dd.querySelector(":scope > .mega");
    if (!top || !btn || !list) return;
    const en = document.documentElement.lang === "en";
    /* «عن زينوفا» مش محتاجة سطر «صفحة …» لأن «من نحن» أول بند فيها */
    if (!dd.classList.contains("dd-about")) list.insertAdjacentHTML("afterbegin", `<a class="mm-all mm-section" href="${top.getAttribute("href")}"><span>${en ? top.textContent.trim() + " page" : "صفحة " + top.textContent.trim()}</span><span aria-hidden="true">${en ? "→" : "←"}</span></a>`);
    dd.addEventListener("click", (e) => {
      if (!mobileMenu.matches || list.contains(e.target) || btn.contains(e.target)) return;
      e.preventDefault();
      btn.click();
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd")) document.querySelectorAll(".dd.open").forEach((d) => { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); });
  });
  /* قائمة الموبايل الزجاجية: عدد خدمات كل قسم جنب السهم (رقم من CSS مش نص في الصفحة، فمش بيأثر على الأرشفة)،
     وزرار Esc بيقفلها */
  document.querySelectorAll(".site-header .dd-mega").forEach((dd) => {
    const btn = dd.querySelector(":scope > .dd-btn"), list = dd.querySelector(":scope > .mega");
    if (!btn || !list || dd.querySelector(":scope > .mm-count")) return;
    const n = list.querySelectorAll("a:not(.mm-all):not(.mm-cta)").length;
    if (n) btn.insertAdjacentHTML("beforebegin", `<span class="mm-count" data-n="${n}" aria-hidden="true"></span>`);
  });
  if (menu) {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !menu.classList.contains("open") || !mobileMenu.matches) return;
      menu.classList.remove("open");
      if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  /* عناصر بتتملي من البيانات */
  document.querySelectorAll("[data-site]").forEach((el) => {
    const k = el.dataset.site;
    if (k === "phone") { el.href = `tel:${SITE.phone}`; el.textContent = SITE.phoneDisplay; el.dir = "ltr"; }
    else if (k === "email") { el.href = `mailto:${SITE.email}`; el.textContent = SITE.email; }
    else if (k === "whatsapp") { el.href = wa(T("مرحبًا، أرغب في طلب عرض سعر لمنشأتنا.", "Hello, I would like to request a quote for our facility.")); }
    else if (k === "profile") { el.href = asset(SITE.profilePdf) || wa(T("مرحبًا، نرجو إرسال ملف تعريف الشركة (Company Profile).", "Hello, please send us your company profile.")); if (!SITE.profilePdf) el.target = "_blank"; }
    else el.textContent = SITE[k];
  });

  const show = (img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
    img.removeAttribute("data-srcset");
  };
  const loadLater = () => {
    const imgs = document.querySelectorAll("img[data-src]");
    if (!("IntersectionObserver" in window)) return imgs.forEach(show);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { io.unobserve(e.target); show(e.target); }
    }), { rootMargin: "200px" });
    imgs.forEach((img) => io.observe(img));
  };
  if (document.readyState === "complete") setTimeout(loadLater);
  else addEventListener("load", () => setTimeout(loadLater), { once: true });

  /* PWA: تسجيل الـ service worker (بيشتغل على https أو localhost بس) */
  if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) {
    window.addEventListener("load", () => navigator.serviceWorker.register(BASE + "sw.js").catch(() => {}));
  }
})();
/* القوائم الكبيرة (التسربات والعزل): Escape يقفلها ويرجع التركيز للزرار */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const d = document.querySelector(".dd-mega.open, .dd-mega:focus-within, .dd-mega:hover");
  if (!d) return;
  d.classList.remove("open"); d.classList.add("esc");
  const b = d.querySelector(".dd-btn"); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
});
const unEsc = (keep) => document.querySelectorAll(".dd-mega.esc").forEach((d) => { if (keep(d)) d.classList.remove("esc"); });
document.addEventListener("mouseover", (e) => unEsc((d) => !d.contains(e.target)));
document.addEventListener("focusin", (e) => unEsc((d) => !d.contains(e.target)));
document.addEventListener("click", (e) => { if (e.target.closest(".dd-btn")) unEsc(() => true); }, true);
/* الحركات الزخرفية المستمرة بتبدأ بعد أول تفاعل أو بعد 7 ثواني، علشان أول ظهور للصفحة يبقى ثابت وسريع */
(function () {
  var d = document.documentElement, ev = ["pointerdown", "keydown", "touchstart", "scroll", "pointermove"];
  var on = function () { d.classList.add("motion-on"); ev.forEach(function (e) { removeEventListener(e, on); }); };
  ev.forEach(function (e) { addEventListener(e, on, { passive: true }); });
  setTimeout(on, 7000);
})();
