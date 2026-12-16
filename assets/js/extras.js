/* إضافات: آراء العملاء، شريط الخدمات، كروت القطاعات، الفيديو التعريفي، اسم الشركة في الفوتر */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* صورة خلفية الهيرو */
  const heroEl = document.querySelector(".hero");
  if (heroEl && heroEl.classList.contains("collage")) {
    /* الصورة متعرفة في site.css ومعمولها preload في الصفحة */
  } else if (heroEl && SITE.heroPhoto) heroEl.style.setProperty("--hero-photo", `url("${asset(SITE.heroPhoto)}")`);

  /* شريط الخدمات المتحرك */
  const mq = $("marquee");
  if (mq && !mq.firstElementChild) {
    const items = SERVICES.map((s) => `<span>${s.title}</span><i aria-hidden="true">◆</i>`).join("");
    mq.innerHTML = `<div class="marquee-track"><div class="marquee-group">${items}</div><div class="marquee-group" aria-hidden="true">${items}</div></div>`;
  }

  /* مصمم لقطاعك */
  const aud = $("audiences");
  if (aud) aud.innerHTML = AUDIENCES.map((a) => `
    <article class="aud-card">
      <div class="ico">${a.icon}</div>
      <h3>${a.title}</h3>
      <p class="aud-lead">${a.lead}</p>
      <ul class="checks">${a.points.map((p) => `<li>${p}</li>`).join("")}</ul>
    </article>`).join("");

  /* الفيديو التعريفي: بيظهر بس لو SITE.introVideo موجود */
  const vid = $("intro-video");
  if (vid) {
    if (SITE.introVideo) {
      vid.querySelector(".video-frame").innerHTML = `<video controls preload="none" playsinline poster="${asset(SITE.introPoster)}"><source src="${asset(SITE.introVideo)}"></video>`;
    } else vid.remove();
  }

  /* آراء العملاء: بتظهر بس التقييمات الحقيقية اللي اتراجعت واتضافت في REVIEWS. لو القائمة فاضية بيظهر زر «شاركنا تقييمك» بس */
  const rv = $("reviews");
  if (rv) {
    const EN = document.documentElement.lang === "en";
    const pick = (r, k) => (EN && r[k + "_en"]) || r[k] || "";
    const quote = '<svg class="t-q" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 7C7.5 8.6 4 13 4 18.5V25h9v-9H8.3c.4-3.3 2.4-5.6 5.7-6.6zm15 0c-5.5 1.6-9 6-9 11.5V25h9v-9h-4.7c.4-3.3 2.4-5.6 5.7-6.6z" fill="currentColor"/></svg>';
    const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
    const reviewBtn = SITE.googleReviewUrl
      ? `<a class="btn" href="${SITE.googleReviewUrl}" target="_blank" rel="noopener">${T("اكتب تقييمك على جوجل", "Review us on Google")}</a>`
      : `<a class="btn" href="${wa(T("مرحبًا، أحب أشارك تقييمي لتجربتنا مع زينوفا:", "Hello, I would like to share our review of working with Zainova:"))}" target="_blank" rel="noopener">${T("شاركنا تقييمك", "Share your review")}</a>`;
    if (!REVIEWS.length) {
      rv.innerHTML = `<div class="rv-empty card"><h3>${T("رأيك يهمنا", "Your feedback matters")}</h3><p>${T("تعاملت معنا؟ شاركنا تجربتك، ونراجع التقييمات قبل نشرها.", "Worked with us? Share your experience. We review every submission before publishing it.")}</p>${reviewBtn}</div>`;
    } else rv.innerHTML = `<div class="t-grid">${REVIEWS.map((r) => `
      <article class="t-card">
        ${quote}
        ${r.stars ? `<span class="st" aria-label="${r.stars}/5">${"★".repeat(r.stars)}<i>${"★".repeat(5 - r.stars)}</i></span>` : ""}
        <p class="t-text">${esc(pick(r, "text"))}</p>
        <div class="t-meta">
          ${pick(r, "service") ? `<span class="t-svc">${esc(pick(r, "service"))}</span>` : ""}
          ${pick(r, "city") ? `<span class="t-city">${pin}${esc(pick(r, "city"))}</span>` : ""}
          ${r.name ? `<b class="t-name">${esc(pick(r, "name"))}</b>` : ""}
        </div>
        ${r.reply ? `<div class="rreply"><b>${T("رد زينوفا:", "Reply from Zainova:")}</b> ${esc(r.reply)}</div>` : ""}
      </article>`).join("")}</div>
      <div class="t-cta">${reviewBtn}</div>`;
  }

  /* اسم الشركة ضخم في آخر الفوتر */
  const fb = document.querySelector(".footer-body");
  if (fb && !fb.querySelector(".footer-wordmark")) fb.insertAdjacentHTML("beforeend", `<div class="footer-wordmark" aria-hidden="true">${SITE.name}</div>`);

  /* تلميح السحب للكروت على الموبايل */
  ["projects-featured", "services-grid", "audiences", "projects-related"].forEach((id) => {
    const el = $(id);
    if (el && el.children.length > 1) el.insertAdjacentHTML("beforebegin", `<p class="swipe-hint">${T("اسحب لعرض المزيد ←", "Swipe for more →")}</p>`);
  });
})();
