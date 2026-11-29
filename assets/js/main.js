/* الهيدر والفوتر وعرض البيانات من data.js */
(function () {
  const page = document.body.dataset.page || "home";
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const nav = [
    ["home", "index.html", T("الرئيسية", "Home")],
    ["about", "about.html", T("من نحن", "About")],
    ["services", "services.html", T("خدماتنا", "Services")],
    ["projects", "projects.html", T("مشاريعنا", "Projects")],
    ["contact", "contact.html", T("تواصل معنا", "Contact")]
  ];

  /* نقشة نجمة ثمانية + ضربات فرشاة: بتاخد ألوانها من الباليتة */
  const star = (id, size, op) => `
    <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="var(--primary)" stroke-opacity="${op}" stroke-width="1">
        <rect x="${size * .25}" y="${size * .25}" width="${size * .5}" height="${size * .5}"/>
        <rect x="${size * .25}" y="${size * .25}" width="${size * .5}" height="${size * .5}" transform="rotate(45 ${size / 2} ${size / 2})"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${size * .08}"/>
      </g>
    </pattern>`;
  const mark = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true">
      <rect x="9" y="9" width="30" height="30" rx="3" transform="rotate(45 24 24)" fill="none" stroke="var(--primary)" stroke-width="2.5"/>
      <rect x="14" y="14" width="20" height="20" rx="2" transform="rotate(45 24 24)" fill="var(--primary)" fill-opacity=".18"/>
      <path d="M18 31 V23 A6 6 0 0 1 30 23 V31 M15.5 31 H32.5 M24 17 V14" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  const logo = `<a href="index.html" class="logo">${mark}<span class="logo-text"><b>${T("الزين", "AZ ZAIN")}</b><small>${T("AZ ZAIN", "الزين")}</small></span></a>`;

  const header = $("#site-header");
  if (header) header.innerHTML = `
    <svg class="art" viewBox="0 0 1440 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>${star("hs", 44, .13)}
        <linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity="0"/><stop offset=".5" stop-color="var(--primary)"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="1440" height="80" fill="url(#hs)"/>
      <g fill="none" stroke-linecap="round">
        <path d="M-40 70 C 220 10, 420 90, 700 40 S 1150 0, 1480 50" stroke="var(--primary)" stroke-opacity=".32" stroke-width="18"/>
        <path d="M-40 20 C 260 70, 520 0, 820 55 S 1240 85, 1480 15" stroke="var(--accent)" stroke-opacity=".12" stroke-width="10"/>
        <path d="M200 80 C 380 40, 560 70, 760 30" stroke="var(--line)" stroke-opacity=".9" stroke-width="26"/>
        <path d="M980 0 C 1100 40, 1260 30, 1440 70" stroke="var(--primary)" stroke-opacity=".14" stroke-width="30"/>
      </g>
      <rect y="78" width="1440" height="2" fill="url(#hg)"/>
    </svg>
    <div class="container nav">
      ${logo}
      <button class="menu-toggle" aria-label="${T("القائمة", "Menu")}" aria-expanded="false">☰</button>
      <nav class="menu">
        ${nav.map(([id, href, t]) => `<a href="${href}"${id === page ? ' class="active" aria-current="page"' : ""}>${t}</a>`).join("")}
        <a href="${BASE}account.html" class="account-link"${page === "account" || page === "admin" ? ' aria-current="page"' : ""}>${T("حسابي", "My account")}</a>
        <a href="${langSwitchHref()}" class="lang-switch" hreflang="${T("en", "ar")}" lang="${T("en", "ar")}">${T("English", "العربية")}</a>
        <a href="contact.html#quote" class="btn btn-sm">${T("طلب عرض سعر", "Request a quote")}</a>
      </nav>
    </div>`;

  const footer = $("#site-footer");
  if (footer) footer.innerHTML = `
    <svg class="footer-horizon" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70 C 180 20, 330 110, 520 60 S 860 0, 1040 50 S 1320 100, 1440 40 V140 H0Z" fill="var(--primary)" fill-opacity=".55"/>
      <path d="M0 95 C 220 45, 420 125, 640 80 S 1000 30, 1200 85 S 1380 100, 1440 70 V140 H0Z" fill="var(--line)"/>
      <path d="M0 120 C 260 85, 480 135, 760 105 S 1180 80, 1440 110 V140 H0Z" fill="var(--deep)"/>
    </svg>
    <div class="footer-body">
      <svg class="art" aria-hidden="true"><defs>${star("fs", 64, .07)}</defs><rect width="100%" height="100%" fill="url(#fs)"/></svg>
      <svg class="footer-ornament" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="var(--primary)" stroke-opacity=".22" stroke-width="1.2">
        <rect x="40" y="40" width="120" height="120"/><rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)"/>
        <rect x="60" y="60" width="80" height="80"/><rect x="60" y="60" width="80" height="80" transform="rotate(45 100 100)"/>
        <circle cx="100" cy="100" r="22"/><circle cx="100" cy="100" r="88"/></g></svg>
      <div class="container footer-grid">
        <div>
          ${logo.replace('class="logo"', 'class="logo light"')}
          <p>${T("شريك المنشآت في أعمال الصيانة والتشطيبات: تسربات المياه، الكهرباء، الدهانات والمزيد.", "The maintenance and fit-out partner for businesses: water leaks, electrical works, painting and more.")}</p>
          <a href="contact.html#quote" class="btn btn-sm">${T("طلب عرض سعر", "Request a quote")}</a>
        </div>
        <div>
          <h4>${T("روابط", "Links")}</h4>
          ${nav.map(([, href, t]) => `<a href="${href}">${t}</a>`).join("")}
        </div>
        ${typeof CITY_PAGES !== "undefined" && LANG === "ar" ? `<div>
          <h4>خدماتنا في المدن</h4>
          ${Object.entries(CITY_PAGES.reduce((g, c) => ((g[c.service] = g[c.service] || []).push(c), g), {})).map(([svc, list]) => `<div class="city-group"><b>${svc.split(":")[0]}</b>${list.map((c) => `<a href="${c.href}">${c.city}</a>`).join("")}</div>`).join("")}
        </div>` : ""}
        <div>
          <h4>${T("تواصل", "Contact")}</h4>
          <a href="tel:${SITE.phone}" dir="ltr">${SITE.phoneDisplay}</a>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          <span>${SITE.city}</span>
          <span class="muted-light">${SITE.hours}</span>
          <a href="track.html">${T("متابعة مشروعك", "Track your project")}</a>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Date().getFullYear()} ${SITE.name}. ${T("جميع الحقوق محفوظة.", "All rights reserved.")}</span>
        <span>${SITE.cr ? `${T("س.ت", "CR")}: ${SITE.cr} · ` : ""}${SITE.vat ? `${T("الرقم الضريبي", "VAT")}: ${SITE.vat} · ` : ""}<a href="privacy.html">${T("سياسة الخصوصية", "Privacy policy")}</a></span>
      </div>
    </div>`;

  /* رابط تخطي للمحتوى (للكيبورد) */
  const firstMain = document.querySelector(".hero, .page-banner");
  if (firstMain) { firstMain.id = firstMain.id || "main"; document.body.insertAdjacentHTML("afterbegin", `<a class="skip-link" href="#${firstMain.id}">${T("تخطي إلى المحتوى", "Skip to content")}</a>`); }

  /* شريط الأكشن الثابت على الموبايل */
  const ic = (n) => (typeof ICONS !== "undefined" ? ICONS.svg(n) : "");
  document.body.insertAdjacentHTML("beforeend", `
    <nav class="mobile-bar" aria-label="${T("تواصل سريع", "Quick contact")}">
      <a href="tel:${SITE.phone}" class="mb-call">${ic("phone")}${T("اتصال", "Call")}</a>
      <a href="${wa(T("مرحبًا، أرغب في التواصل بخصوص خدمات الصيانة والتشطيبات لمنشأتنا.", "Hello, I would like to discuss maintenance and fit-out services for our facility."))}" target="_blank" rel="noopener" class="mb-wa">${ic("chat")}${T("واتساب", "WhatsApp")}</a>
      <a href="contact.html#quote" class="mb-quote">${ic("clipboard")}${T("طلب عرض سعر", "Get a quote")}</a>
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

  /* عناصر بتتملي من البيانات */
  document.querySelectorAll("[data-site]").forEach((el) => {
    const k = el.dataset.site;
    if (k === "phone") { el.href = `tel:${SITE.phone}`; el.textContent = SITE.phoneDisplay; el.dir = "ltr"; }
    else if (k === "email") { el.href = `mailto:${SITE.email}`; el.textContent = SITE.email; }
    else if (k === "whatsapp") { el.href = wa(T("مرحبًا، أرغب في طلب عرض سعر لمنشأتنا.", "Hello, I would like to request a quote for our facility.")); }
    else if (k === "profile") { el.href = asset(SITE.profilePdf) || wa(T("مرحبًا، نرجو إرسال ملف تعريف الشركة (Company Profile).", "Hello, please send us your company profile.")); if (!SITE.profilePdf) el.target = "_blank"; }
    else el.textContent = SITE[k];
  });

  const fill = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  fill("stats", STATS.map((s) => `<li><strong>${s.value}</strong><span>${s.label}</span></li>`).join(""));

  const serviceCard = (s) => `
    <article class="card service">
      <div class="ico">${s.icon}</div>
      <h3>${s.title}</h3>
      <p>${s.short}</p>
      <a class="more" href="services.html#${s.id}">${T("التفاصيل ←", "Details →")}</a>
    </article>`;
  fill("services-grid", SERVICES.map(serviceCard).join(""));

  fill("services-full", SERVICES.map((s, i) => `
    <article class="service-row${i % 2 ? " flip" : ""}" id="${s.id}">
      <img src="${asset(s.img)}" data-fallback="${asset(s.fallback || "")}" alt="${esc(s.title)}" loading="lazy">
      <div>
        <h2>${s.icon} ${s.title}</h2>
        <p>${s.short}</p>
        <ul class="checks">${s.points.map((p) => `<li>${p}</li>`).join("")}</ul>
        <a class="btn" href="contact.html?service=${s.id}#quote">${T("اطلب عرض سعر لهذه الخدمة", "Request a quote for this service")}</a>
      </div>
    </article>`).join(""));

  const catName = (id) => (SERVICES.find((s) => s.id === id) || {}).title || "";
  const projectCard = (p) => `
    <article class="card project" data-cat="${p.category}">
      <img src="${asset(p.img)}" data-fallback="${asset(p.fallback || "")}" alt="${esc(p.title)}" loading="lazy">
      <div class="project-body">
        <span class="tag">${catName(p.category)}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <dl class="meta"><div><dt>${T("العميل", "Client")}</dt><dd>${p.client}</dd></div><div><dt>${T("القطاع", "Sector")}</dt><dd>${p.sector}</dd></div><div><dt>${T("الموقع", "Location")}</dt><dd>${p.location} · ${p.year}</dd></div></dl>
      </div>
    </article>`;
  const featured = document.getElementById("projects-featured");
  if (featured) featured.innerHTML = PROJECTS.slice(0, 3).map(projectCard).join("");

  const related = document.getElementById("projects-related");
  if (related) {
    const cat = related.dataset.cat;
    const list = PROJECTS.filter((p) => p.category === cat);
    related.innerHTML = (list.length ? list : PROJECTS).slice(0, 3).map(projectCard).join("");
  }

  const cityLinks = document.getElementById("city-links");
  if (cityLinks && typeof CITY_PAGES !== "undefined") {
    cityLinks.innerHTML = CITY_PAGES.map((c) => `<a class="city-link" href="${c.href}"><strong>${c.service}</strong><span>في ${c.city}</span></a>`).join("");
  }

  const all = document.getElementById("projects-all");
  if (all) {
    all.innerHTML = PROJECTS.map(projectCard).join("");
    const cats = [...new Set(PROJECTS.map((p) => p.category))];
    fill("project-filters", `<button class="chip active" data-f="all">${T("الكل", "All")}</button>` +
      cats.map((c) => `<button class="chip" data-f="${c}">${catName(c)}</button>`).join(""));
    document.getElementById("project-filters").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
      all.querySelectorAll(".project").forEach((card) => {
        card.hidden = b.dataset.f !== "all" && card.dataset.cat !== b.dataset.f;
      });
    });
  }

  fill("sectors", SECTORS.map((s) => `<li>${s}</li>`).join(""));
  fill("clients", CLIENTS.map((c) => c.logo
    ? `<div class="logo-box"><img src="${asset(c.logo)}" alt="${esc(c.name)}"></div>`
    : `<div class="logo-box">${c.name}</div>`).join(""));
  fill("faq", FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join(""));

  /* فورم طلب عرض السعر: بيتبعت كرسالة واتساب جاهزة */
  const form = document.getElementById("quote-form");
  if (form) {
    const sel = form.querySelector("[name=service]");
    sel.innerHTML += SERVICES.map((s) => `<option value="${s.id}">${s.title}</option>`).join("") + `<option value="contract">${T("عقد صيانة سنوي شامل", "Comprehensive annual maintenance contract")}</option>`;
    const pre = new URLSearchParams(location.search).get("service");
    if (pre) sel.value = pre;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const svc = sel.options[sel.selectedIndex].text;
      const msg = [
        T("طلب عرض سعر من الموقع", "Quote request from the website"),
        `${T("الشركة", "Company")}: ${d.company}`,
        `${T("اسم المسؤول", "Contact person")}: ${d.name}${d.role ? " (" + d.role + ")" : ""}`,
        `${T("الجوال", "Mobile")}: ${d.phone}`,
        d.email && `${T("البريد", "Email")}: ${d.email}`,
        `${T("المدينة", "City")}: ${d.city}`,
        `${T("نوع المنشأة", "Facility type")}: ${d.sector}`,
        `${T("الخدمة", "Service")}: ${svc}`,
        `${T("نوع التعاقد", "Contract type")}: ${d.type}`,
        d.details && `${T("التفاصيل", "Details")}: ${d.details}`
      ].filter(Boolean).join("\n");
      window.open(wa(msg), "_blank");
      saveRequest("quote", d, msg.split("\n"));
    });
  }

  /* PWA: تسجيل الـ service worker (بيشتغل على https أو localhost بس) */
  if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) {
    window.addEventListener("load", () => navigator.serviceWorker.register(BASE + "sw.js").catch(() => {}));
  }
})();
