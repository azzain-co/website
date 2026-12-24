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
/* زرار الدولة جنب اللغة: بيحفظ مفتاح الاتصال على جهاز الزائر ويستخدمه في خانات الجوال.
   مالوش علاقة بمناطق الخدمة (الخدمة داخل السعودية بس). الأعلام بتتحمّل لما القايمة تتفتح */
(function () {
  const btns = [...document.querySelectorAll(".cc-btn")];
  if (!btns.length) return;
  /* دول مجلس التعاون الخليجي بس. أي دولة تانية محفوظة من قبل كده عند الزائر بترجع للسعودية */
  const LIST = [
    ["sa", "966", "السعودية", "Saudi Arabia"], ["ae", "971", "الإمارات", "United Arab Emirates"], ["kw", "965", "الكويت", "Kuwait"],
    ["qa", "974", "قطر", "Qatar"], ["bh", "973", "البحرين", "Bahrain"], ["om", "968", "عُمان", "Oman"]
  ];
  const KEY = "zn-country", PHONE = "input[type=tel][name=phone]";
  const flag = (c) => `/assets/img/flags/${c}.webp`, name = (c) => T(c[2], c[3]);
  let cur = LIST[0], pop = null, opener = null;
  try { cur = LIST.find((c) => c[0] === localStorage.getItem(KEY)) || cur; } catch (e) { /* التخزين مقفول: السعودية */ }

  /* رقم محلي + دولة غير السعودية = رقم دولي ظاهر في الخانة. أرقام السعودية بتفضل زي ما الزائر كتبها */
  const fixPhone = (el) => {
    if (cur[0] === "sa") return;
    const v = el.value.replace(/[\s().-]/g, "");
    if (!/^\d{6,14}$/.test(v)) return;
    if (v.startsWith("00")) el.value = "+" + v.slice(2);
    else if (v.startsWith(cur[1]) && v.length >= cur[1].length + 7) el.value = "+" + v;
    else el.value = "+" + cur[1] + v.replace(/^0/, "");
  };
  const hint = (el) => {
    if (el.dataset.ph === undefined) el.dataset.ph = el.placeholder;
    el.placeholder = cur[0] === "sa" ? el.dataset.ph : `+${cur[1]} xxxxxxxx`;
  };
  const show = () => {
    btns.forEach((b) => {
      const img = b.querySelector("img");
      if (img.getAttribute("src") !== flag(cur[0])) img.src = flag(cur[0]);
      b.querySelector("span").textContent = "+" + cur[1];
      b.setAttribute("aria-label", `${T("مفتاح الدولة", "Country code")}: ${name(cur)} +${cur[1]}`);
    });
    document.querySelectorAll(PHONE).forEach(hint);
  };
  const close = (focus) => {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    btns.forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (focus && opener) opener.focus();
  };
  const open = (b) => {
    if (!pop) {
      pop = document.createElement("div");
      pop.className = "cc-pop"; pop.hidden = true;
      pop.setAttribute("role", "dialog"); pop.setAttribute("aria-labelledby", "cc-title");
      pop.innerHTML = `<p class="cc-title" id="cc-title">${T("مفتاح الدولة لرقم جوالك", "Your mobile country code")}</p>
        <p class="cc-note">${T("خدماتنا داخل السعودية", "We work inside Saudi Arabia")}</p>
        <ul>${LIST.map((c) => `<li><button type="button" data-cc="${c[0]}"><img src="${flag(c[0])}" width="20" height="15" alt=""><span>${name(c)}</span><b dir="ltr">+${c[1]}</b></button></li>`).join("")}</ul>`;
      pop.addEventListener("click", (e) => {
        const o = e.target.closest("[data-cc]");
        if (!o) return;
        cur = LIST.find((c) => c[0] === o.dataset.cc);
        try { localStorage.setItem(KEY, cur[0]); } catch (err) { /* الاختيار للصفحة دي بس */ }
        show();
        document.querySelectorAll(PHONE).forEach(fixPhone);
        close(true);
      });
      pop.addEventListener("keydown", (e) => {
        const all = [...pop.querySelectorAll("button")], i = all.indexOf(document.activeElement);
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (step) { e.preventDefault(); all[(i + step + all.length) % all.length].focus(); }
      });
      pop.addEventListener("focusout", (e) => { if (e.relatedTarget && !pop.contains(e.relatedTarget) && !btns.includes(e.relatedTarget)) close(); });
      document.querySelector(".site-header").append(pop);
    }
    opener = b;
    pop.querySelectorAll("[data-cc]").forEach((o) => o.setAttribute("aria-pressed", o.dataset.cc === cur[0]));
    pop.hidden = false;
    const r = b.getBoundingClientRect(), h = pop.parentElement.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 12)) - h.left + "px";
    pop.style.top = r.bottom + 8 - h.top + "px";
    pop.style.maxHeight = Math.max(220, innerHeight - r.bottom - 90) + "px";
    b.setAttribute("aria-expanded", "true");
    pop.querySelector("[aria-pressed=true]").focus();
  };
  btns.forEach((b) => b.addEventListener("click", () => (pop && !pop.hidden ? close() : open(b))));
  document.addEventListener("pointerdown", (e) => { if (pop && !pop.contains(e.target) && !e.target.closest(".cc-btn")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
  window.addEventListener("resize", () => close());
  document.addEventListener("focusin", (e) => { if (e.target.matches(PHONE)) hint(e.target); });
  document.addEventListener("change", (e) => { if (e.target.matches(PHONE)) fixPhone(e.target); });
  show();
})();
/* قايمة التواصل في كروت المقالات (details): واحدة بس مفتوحة، وبتتقفل بالضغط براها أو Esc أو بعد الاختيار */
(function () {
  const OPEN = "details.art-cta[open]";
  if (!document.querySelector(".art-cta")) return;
  const closeAll = (keep) => document.querySelectorAll(OPEN).forEach((d) => { if (d !== keep) d.open = false; });
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.matches || !d.matches(OPEN)) return;
    closeAll(d);
    /* القايمة بتفتح لفوق: لو هتستخبى ورا الهيدر ننزّلها جوه الشاشة */
    const menu = d.querySelector(".art-cta-menu"), h = document.querySelector(".site-header");
    const fit = () => { if (d.open && menu.getBoundingClientRect().top < (h ? Math.max(0, h.getBoundingClientRect().bottom) : 0)) menu.scrollIntoView({ block: "center" }); };
    fit();
    setTimeout(fit, 450); /* لو الصفحة كانت لسه بتتحرك وقت الفتح */
  }, true);
  document.addEventListener("click", (e) => closeAll(e.target.closest(".art-cta-menu a") ? null : e.target.closest(".art-cta")));
  document.addEventListener("keydown", (e) => {
    const d = e.key === "Escape" && document.querySelector(OPEN);
    if (!d) return;
    const inside = d.contains(document.activeElement);
    d.open = false;
    if (inside) d.querySelector("summary").focus();
  });
})();
/* GA4: زيارات الصفحات + أحداث المقالات (docs/ARTICLE-SEO-STANDARD.md بند 20).
   - على الموقع الحقيقي بس، ومش بيشتغل في صفحات الحساب والإدارة والتتبع.
   - مفيش أي بيانات عملاء ولا روابط فيها رموز خاصة بتتبعت.
   - ملف جوجل بيتحمّل بعد أول تفاعل أو بعد 4 ثواني من اكتمال الصفحة، علشان السرعة */
(function () {
  const GA_ID = "G-KGBRGFSPFH";
  if (!GA_ID || !/^(www\.)?azzain\.co$/.test(location.hostname) || /^(account|admin|track)$/.test(document.body.dataset.page || "")) return;
  /* رابط فيه رمز خاص (زي /?review=) = مفيش تتبع في الصفحة دي ولا في اللي بعدها مباشرة: ملف جوجل بيبعت الرابط كامل
     وعنوان الصفحة السابقة أول ما يتحمّل، ومش بيلتزم بـ page_location اللي بنحدده (اتأكدنا على الموقع 2026-12-24) */
  const secret = (u) => {
    try {
      const x = new URL(u);
      return x.hostname === location.hostname && [...x.searchParams].some(([k, v]) => /^(review|token|setup|verify|code|key|t)$/i.test(k) || /[a-f0-9]{24}/i.test(v));
    } catch (e) { return false; }
  };
  if (secret(location.href) || secret(document.referrer)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.append(s);
  };
  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((e) => addEventListener(e, load, { once: true, passive: true }));
  if (document.readyState === "complete") setTimeout(load, 4000);
  else addEventListener("load", () => setTimeout(load, 4000), { once: true });

  /* ضغطة واحدة = حدث واحد */
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".art-card a[href], .art-ask a[href], .cta-band a[href]");
    if (!a) return;
    const path = location.pathname, card = a.closest(".art-card"), art = path.match(/^\/(?:en\/)?articles\/[\w-]+/);
    if (!card && !art) return;
    const href = a.getAttribute("href");
    const name = href.startsWith("tel:") ? "article_phone_click" : /^https:\/\/wa\.me\//.test(href) ? "article_whatsapp_click" : card ? "article_read_more_click" : "";
    if (!name) return;
    const ask = document.querySelector(".art-ask");
    const title = card ? card.querySelector("h3").textContent : ask ? ask.dataset.title : document.querySelector("h1").textContent;
    gtag("event", name, {
      article_title: title.trim().slice(0, 100),
      article_path: card ? new URL(card.querySelector("h3 a").href).pathname : art[0],
      article_category: (card || ask || { dataset: {} }).dataset.cat || "",
      card_location: !card ? (a.closest(".art-ask") ? "article_intro" : "article_end")
        : /^\/(en\/?)?$/.test(path) ? "home" : /\/articles\/?$/.test(path) ? "archive"
        : /\/(riyadh|dammam|jeddah|makkah|qassim|taif|khobar|madinah)$/.test(path) ? "city" : "service"
    });
  });
})();
