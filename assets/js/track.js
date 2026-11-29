/* صفحة متابعة المشروع */
(function () {
  const form = document.getElementById("track-form");
  if (!form) return;
  const out = document.getElementById("track-result");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const show = (code, p) => {
    out.innerHTML = `
      <article class="card track-card">
        ${p.demo ? `<span class="tag">${T("مثال تجريبي", "Demo example")}</span>` : ""}
        <h2>${esc(p.title)}</h2>
        <p class="muted" dir="ltr" style="text-align:${T("right", "left")}">${esc(code)}</p>
        <div class="track-bar"><span style="width:${Math.max(0, Math.min(100, p.progress || 0))}%"></span></div>
        <p class="muted">${T("نسبة الإنجاز", "Progress")}: ${p.progress || 0}%</p>
        <ol class="track-steps">${TRACK_STAGES.map((s, i) => `<li class="${i < p.current ? "done" : i === p.current ? "now" : ""}">${s}</li>`).join("")}</ol>
        <h3>${T("آخر التحديثات", "Latest updates")}</h3>
        <ul class="track-updates">${(p.updates || []).slice().reverse().map((u) => `<li><time>${esc(u.date)}</time><span>${esc(u.text)}</span></li>`).join("")}</ul>
        <a class="btn" target="_blank" rel="noopener" href="${wa(T("استفسار عن المشروع رقم ", "Inquiry about project ") + code)}">${T("استفسر عن مشروعك", "Ask about your project")}</a>
      </article>`;
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = form.code.value.trim().toUpperCase(), last4 = form.last4.value.trim();
    const p = TRACKING[code];
    if (p && p.phoneLast4 === last4) return show(code, p);
    /* المشاريع الحقيقية من لوحة التحكم */
    if (typeof API !== "undefined") {
      const r = await API.call(`requests.php?a=track&ref=${encodeURIComponent(code)}&last4=${encodeURIComponent(last4)}`);
      if (r.ok && r.project) return show(code, { title: r.project.title || T("مشروعك", "Your project"), progress: r.project.progress, current: r.project.stage, updates: r.project.updates });
    }
    out.innerHTML = `<div class="card track-card"><h3>${T("لم نجد مشروعًا بهذه البيانات", "No project found with these details")}</h3><p class="muted">${T("تأكد من رقم المشروع وآخر 4 أرقام من الجوال، أو تواصل معنا.", "Check the project number and the last 4 digits of the mobile, or contact us.")}</p><a class="btn" target="_blank" rel="noopener" href="${wa(T("مرحبًا، أحتاج متابعة مشروعي رقم ", "Hello, I need an update on project ") + code)}">${T("تواصل عبر واتساب", "Contact us on WhatsApp")}</a></div>`;
  });
})();
