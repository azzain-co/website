/* إضافات: آراء العملاء، شريط الخدمات، كروت القطاعات، الفيديو التعريفي، اسم الشركة في الفوتر */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* صورة خلفية الهيرو */
  const heroEl = document.querySelector(".hero");
  if (heroEl && Array.isArray(SITE.heroCollage) && SITE.heroCollage.length >= 4) {
    heroEl.classList.add("collage");
    const set = (window.matchMedia("(max-width: 767px)").matches && SITE.heroCollageMobile) || SITE.heroCollage;
    heroEl.style.setProperty("--hero-collage", set.slice(0, 4).map((u) => `url("${asset(u)}")`).join(","));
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

  /* آراء العملاء */
  const rv = $("reviews");
  if (rv) {
    const reviewBtn = SITE.googleReviewUrl
      ? `<a class="btn" href="${SITE.googleReviewUrl}" target="_blank" rel="noopener">${T("اكتب تقييمك على جوجل", "Review us on Google")}</a>`
      : `<a class="btn" href="${wa(T("مرحبًا، أحب أشارك تقييمي لتجربتنا مع الزين:", "Hello, I would like to share our review of working with Az Zain:"))}" target="_blank" rel="noopener">${T("شاركنا تقييمك", "Share your review")}</a>`;
    if (!REVIEWS.length) {
      rv.innerHTML = `<div class="rv-empty card"><div class="ico">⭐</div><h3>${T("رأيك يهمنا", "Your feedback matters")}</h3><p>${T("تعاملت معنا؟ شاركنا تجربتك وساعد الشركات الأخرى في اختيار شريكها.", "Worked with us? Share your experience and help other companies choose their partner.")}</p>${reviewBtn}</div>`;
    } else {
      const avg = REVIEWS.reduce((a, r) => a + (r.stars || 5), 0) / REVIEWS.length;
      const stars = (n) => "★".repeat(Math.round(n)) + `<i>${"★".repeat(5 - Math.round(n))}</i>`;
      rv.innerHTML = `
        <div class="rv-sum"><b>${avg.toFixed(1)}</b><span class="st">${stars(avg)}</span><span>${T("من", "from")} ${REVIEWS.length} ${T("تقييم", "reviews")}</span>${reviewBtn}</div>
        <div class="rv-wall">${REVIEWS.map((r) => `
          <article class="rcard card">
            <span class="st">${stars(r.stars || 5)}</span>
            <p class="rt">${esc(r.text)}</p>
            <div class="rmeta"><b>${esc(r.name)}</b>${r.role ? " · " + esc(r.role) : ""}${r.company ? " · " + esc(r.company) : ""}</div>
            ${r.reply ? `<div class="rreply"><b>${T("رد الزين:", "Reply from Az Zain:")}</b> ${esc(r.reply)}</div>` : ""}
          </article>`).join("")}</div>`;
    }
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
