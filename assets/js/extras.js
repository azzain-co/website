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

  /* آراء العملاء: التقييمات بتتبعت من فورم في الموقع وبتتحفظ «قيد المراجعة».
     مفيش تقييم بيظهر غير بعد ما الإدارة توافق عليه من /admin (تبويب التقييمات). */
  const rv = $("reviews");
  if (rv) {
    const EN = document.documentElement.lang === "en";
    const pick = (r, k) => (EN && r[k + "_en"]) || r[k] || "";
    const quote = '<svg class="t-q" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 7C7.5 8.6 4 13 4 18.5V25h9v-9H8.3c.4-3.3 2.4-5.6 5.7-6.6zm15 0c-5.5 1.6-9 6-9 11.5V25h9v-9h-4.7c.4-3.3 2.4-5.6 5.7-6.6z" fill="currentColor"/></svg>';
    const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
    /* الرابط الرسمي لكتابة تقييم على ملف زينوفا في Google (من «طلب مراجعات»). بيظهر لكل الزوار من غير أي شرط على عدد النجوم.
       GOOGLE_REVIEW_ON: مفتاح واحد لزرار Google ونصوصه. مقفول من 24-12-2026 لأن ملف النشاط على Google موقوف. لما الملف يرجع: true (مع تغيير ?v= و VERSION). */
    const GOOGLE_REVIEW_ON = false;
    const GOOGLE_REVIEW = "https://g.page/r/CV3gPxc5YDrwEBM/review";
    const gIcon = '<span class="g-ico" aria-hidden="true"><svg viewBox="0 0 48 48"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.3v5.7C8 41.1 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.7 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.3C2.8 17.1 2 20.4 2 24s.8 6.9 2.3 9.9l7.4-5.7z"/><path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.4 2 8 6.9 4.3 14.1l7.4 5.7c1.7-5.2 6.6-9.1 12.3-9.1z"/></svg></span>';
    const gBtn = !GOOGLE_REVIEW_ON ? "" : `<a class="btn g-btn" href="${GOOGLE_REVIEW}" target="_blank" rel="noopener">${gIcon}${T("قيّمنا على Google", "Rate us on Google")}</a>`;
    const btn = `<div class="rv-actions">${gBtn}<button type="button" class="btn${GOOGLE_REVIEW_ON ? " btn-ghost" : ""}" data-review-open>${T("شاركنا تقييمك في الموقع", "Share your review on this site")}</button></div>`;
    const card = (r) => `
      <article class="t-card">
        ${quote}
        ${r.stars ? `<span class="st" aria-label="${r.stars}/5">${"★".repeat(r.stars)}<i>${"★".repeat(5 - r.stars)}</i></span>` : ""}
        <p class="t-text">${esc(pick(r, "text"))}</p>
        <div class="t-meta">
          ${pick(r, "service") ? `<span class="t-svc">${esc(pick(r, "service"))}</span>` : ""}
          ${pick(r, "city") ? `<span class="t-city">${pin}${esc(pick(r, "city"))}</span>` : ""}
          ${r.name ? `<b class="t-name">${esc(pick(r, "name"))}</b>` : ""}
          ${r.verified ? `<span class="t-ver" title="${T("تقييم من عميل نفّذنا له عملًا", "Review from a customer we did a job for")}">✓ ${T("عميل موثّق", "Verified customer")}</span>` : ""}
        </div>
        ${r.reply ? `<div class="rreply"><b>${T("رد زينوفا:", "Reply from Zainova:")}</b> ${esc(r.reply)}</div>` : ""}
      </article>`;
    const render = (list) => {
      rv.innerHTML = list.length
        ? `<div class="t-grid">${list.map(card).join("")}</div><div class="t-cta">${btn}</div>`
        : `<div class="rv-empty card"><h3>${T("رأيك يهمنا", "Your feedback matters")}</h3><p>${GOOGLE_REVIEW_ON ? T("تعاملت معنا؟ اكتب تقييمك مباشرة على Google، أو شاركنا تجربتك هنا في الموقع ونراجعها قبل نشرها.", "Worked with us? Write your review directly on Google, or share your experience here on the site. We review site submissions before publishing them.") : T("تعاملت معنا؟ شاركنا تجربتك هنا في الموقع ونراجعها قبل نشرها.", "Worked with us? Share your experience here on the site. We review submissions before publishing them.")}</p>${btn}</div>`;
    };
    render(REVIEWS);

    /* التقييمات المعتمدة من السيرفر: بتتحمل بس لما الزائر يقرب من القسم علشان السرعة */
    const load = () => {
      if (typeof API === "undefined") return;
      API.call("reviews.php?a=list").then((r) => { if (r.ok && r.reviews.length) render([...REVIEWS, ...r.reviews]); });
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "600px" });
      io.observe(rv);
    } else load();

    /* رابط التقييم الخاص بالعميل: /?review=<رقم الطلب>.<توقيع> بيفتح الفورم على طول،
       والتقييم اللي بيتبعت منه بيتعلّم «عميل موثّق». */
    let invite = "", inviteName = "";
    const code = new URLSearchParams(location.search).get("review") || "";

    /* فورم التقييم: بيتبني بس لما حد يدوس على الزرار */
    let dlg;
    const openForm = () => {
      if (!dlg) {
        const svcs = SERVICES.map((x) => `<option>${esc(x.title)}</option>`).join("");
        const cities = [T("الرياض", "Riyadh"), T("الدمام", "Dammam"), T("الخبر", "Khobar"), T("مدينة أخرى", "Other city")].map((c) => `<option>${c}</option>`).join("");
        const starsIn = [5, 4, 3, 2, 1].map((n) => `<input type="radio" name="stars" id="rs${n}" value="${n}"${n === 5 ? " checked" : ""}><label for="rs${n}" title="${n}/5">★</label>`).join("");
        document.body.insertAdjacentHTML("beforeend", `
          <dialog class="modal rv-modal" id="review-dialog" aria-labelledby="rv-title">
            <form method="dialog" class="modal-close-form"><button class="modal-x" aria-label="${T("إغلاق", "Close")}">×</button></form>
            <h3 id="rv-title">${T("شاركنا تقييمك", "Share your review")}</h3>
            <p class="muted" hidden></p>
            <form class="stack" id="review-form" novalidate>
              <fieldset class="rv-stars"><legend>${T("تقييمك", "Your rating")}</legend><div class="rv-stars-in">${starsIn}</div></fieldset>
              <label>${T("الخدمة", "Service")}<select name="service"><option value="">${T("اختر الخدمة", "Choose a service")}</option>${svcs}</select></label>
              <label>${T("المدينة", "City")}<select name="city">${cities}</select></label>
              <label>${T("تجربتك معنا", "Your experience")}<textarea name="text" rows="4" minlength="10" maxlength="800" required></textarea></label>
              <label>${T("الاسم (يظهر مع التقييم)", "Name (shown with the review)")}<input name="name" minlength="2" maxlength="80" autocomplete="name" required></label>
              <label>${T("رقم الجوال (للتأكد من التعامل، ولا يظهر للزوار)", "Mobile number (to verify the job; never shown)")}<input name="phone" type="tel" dir="ltr" inputmode="tel" minlength="9" maxlength="20" placeholder="05xxxxxxxx" autocomplete="tel" required></label>
              <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
              <button class="btn" type="submit">${T("إرسال التقييم", "Send review")}</button>
              <p class="form-msg" aria-live="polite"></p>
            </form>
          </dialog>`);
        dlg = $("review-dialog");
        const f = $("review-form"), msg = f.querySelector(".form-msg");
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(f));
          if ((d.text || "").trim().length < 10) { msg.className = "form-msg err"; msg.textContent = T("اكتب تجربتك في جملة على الأقل.", "Please write at least one sentence."); return; }
          if ((d.name || "").trim().length < 2) { msg.className = "form-msg err"; msg.textContent = T("اكتب اسمك من فضلك.", "Please enter your name."); return; }
          if (!/^\+?\d{9,15}$/.test((d.phone || "").replace(/[\s()-]/g, ""))) { msg.className = "form-msg err"; msg.textContent = T("اكتب رقم جوال صحيح، مثل 05xxxxxxxx.", "Please enter a valid mobile number."); return; }
          const b = f.querySelector("[type=submit]"); b.disabled = true;
          const r = await API.call("reviews.php?a=create", { ...d, stars: Number(d.stars), ...(invite ? { invite } : {}) });
          b.disabled = false;
          if (r.ok) { invite = ""; f.reset(); f.hidden = true; f.style.display = "none"; const ok = dlg.querySelector(".muted"); ok.hidden = false; ok.className = "rv-done"; ok.textContent = T("جارٍ نشر تقييمك، ونحن ممتنون لك جدًا على تجربتك معنا.", "Your review is being published. Thank you so much for sharing your experience with us."); 
            if (GOOGLE_REVIEW_ON) ok.insertAdjacentHTML("afterend", `<div class="rv-more"><p>${T("ويمكنك أيضًا كتابة تجربتك على Google.", "You can also write about your experience on Google.")}</p>${gBtn}</div>`); }
          else { msg.className = "form-msg err"; msg.textContent = typeof apiError === "function" ? apiError(r) : T("حصل خطأ، حاول مرة أخرى.", "Something went wrong, please try again."); }
        });
      }
      if (invite) {
        $("rv-title").textContent = inviteName ? T(`مرحبًا ${inviteName}، قيّم تجربتك معنا`, `Hi ${inviteName}, rate your experience`) : T("قيّم تجربتك معنا", "Rate your experience");
        const n = dlg.querySelector("[name=name]"); if (inviteName && !n.value) n.value = inviteName;
      }
      dlg.showModal();
    };
    rv.addEventListener("click", (e) => { if (e.target.closest("[data-review-open]")) openForm(); });
    if (/^\d{1,10}\.[0-9a-f]{32}$/.test(code) && typeof API !== "undefined") {
      history.replaceState(null, "", location.pathname + location.hash); // الرابط الخاص ما يفضلش ظاهر في الشريط
      API.call("reviews.php?a=invite&code=" + code).then((r) => {
        if (r.ok && !r.used) { invite = code; inviteName = r.name || ""; }
        openForm();
        if (!r.ok || r.used) { const m = dlg.querySelector(".form-msg"); m.className = "form-msg err"; m.textContent = apiError(r.ok ? { error: "already_reviewed" } : r); }
      });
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
