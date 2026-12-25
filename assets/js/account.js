/* صفحات الحساب: دخول، حساب جديد، استرجاع كلمة المرور، حسابي، لوحة التحكم */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const page = document.body.dataset.page;
  const file = location.pathname.split("/").pop().replace(/\.html$/, "");
  const msg = (form, text, ok) => { const p = $(".form-msg", form); if (p) { p.textContent = text || ""; p.className = "form-msg" + (ok ? " ok" : text ? " err" : ""); } };
  const busy = (form, on) => $$("button[type=submit]", form).forEach((b) => (b.disabled = on));
  const data = (form) => Object.fromEntries(new FormData(form));
  const date = (s) => (s ? String(s).slice(0, 10) : "");

  /* صفحات العميل ليها نسخة إنجليزي في /en/، ولوحة الإدارة عربي بس */
  const ROOT = LANG === "en" ? "/en/" : "/";
  const STATUS = {
    new: T("جديد", "New"), contacted: T("تم التواصل", "Contacted"), inspection: T("معاينة", "Site visit"), quoted: T("تم إرسال العرض", "Quote sent"),
    in_progress: T("قيد التنفيذ", "In progress"), done: T("مكتمل", "Completed"), cancelled: T("ملغي", "Cancelled")
  };
  const TYPES = { quote: T("طلب عرض سعر", "Quote request"), estimate: T("تسعير من الحاسبة", "Calculator estimate"), contract: T("عقد صيانة سنوي", "Annual maintenance contract"), visit: T("حجز معاينة", "Site visit booking"), other: T("طلب", "Request") };
  const STAGES = [T("استلام الطلب", "Request received"), T("المعاينة", "Site visit"), T("عرض السعر والتعاقد", "Quote and contract"), T("التنفيذ", "Work in progress"), T("الفحص والتسليم", "Inspection and handover"), T("فترة الضمان", "Warranty period")];
  const badge = (s) => `<span class="badge st-${esc(s)}">${esc(STATUS[s] || s)}</span>`;
  const go = (p) => location.replace(p);
  Object.assign(API_ERRORS, {
    invalid_verify: T("رابط التأكيد غير صالح أو انتهت صلاحيته. سجّل الدخول بالحساب نفسه، أو اطلب رابطًا جديدًا.", "This confirmation link is invalid or expired. Log in with the same account, or ask for a new link."),
    mail_failed: T("تعذّر إرسال الرسالة الآن. حاول مرة أخرى بعد قليل.", "We couldn't send the email right now. Please try again shortly.")
  });

  async function submit(form, path, body, done) {
    busy(form, true); msg(form, "");
    const r = await API.call(path, body);
    busy(form, false);
    if (r.ok) done(r); else msg(form, apiError(r));
  }

  /* ===== /login ===== */
  if (file === "login") {
    API.call("auth.php?a=me").then((r) => { if (r.ok && r.user) go(r.user.role === "admin" ? "/admin" : ROOT + "account"); });
    const show = (name) => {
      $$("[data-panel]").forEach((f) => (f.hidden = f.dataset.panel !== name));
      $$(".auth-tab").forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    };
    $$(".auth-tab").forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
    $$("[data-show]").forEach((b) => b.addEventListener("click", () => show(b.dataset.show)));
    const setup = new URLSearchParams(location.search).get("setup") || "";
    if (location.hash === "#register" || setup) show("register");
    const next = (u) => go(new URLSearchParams(location.search).get("next") === "admin" && u.role === "admin" ? "/admin" : u.role === "admin" ? "/admin" : ROOT + "account");
    $("#login-form").addEventListener("submit", (e) => { e.preventDefault(); submit(e.target, "auth.php?a=login", data(e.target), (r) => next(r.user)); });
    $("#register-form").addEventListener("submit", (e) => { e.preventDefault(); submit(e.target, "auth.php?a=register", { ...data(e.target), setup }, (r) => next(r.user)); });
    $("#forgot-form").addEventListener("submit", (e) => {
      e.preventDefault();
      submit(e.target, "auth.php?a=forgot", data(e.target), () => msg(e.target, T("إذا كان البريد مسجّلًا لدينا، فسيصلك رابط خلال دقائق. تحقّق أيضًا من مجلد الرسائل غير المرغوب فيها (Spam).", "If this email is registered with us, you will receive a link within a few minutes. Please also check your spam folder."), true));
    });
  }

  /* ===== /reset ===== */
  if (file === "reset") {
    const token = location.hash.slice(1);
    const form = $("#reset-form");
    if (!token) msg(form, apiError({ error: "invalid_token" }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submit(form, "auth.php?a=reset", { token, password: data(form).password }, () => {
        history.replaceState(null, "", ROOT + "reset");
        form.innerHTML = `<p class="form-msg ok">${T("تم تغيير كلمة المرور.", "Your password has been changed.")}</p><a class="btn" href="${ROOT}login">${T("تسجيل الدخول", "Log in")}</a>`;
      });
    });
  }

  /* ===== /account ===== */
  const reqCard = (r) => {
    const isProject = r.ref || ["in_progress", "done"].includes(r.status);
    return `<article class="card req-card">
      <header><div><strong>${esc(r.title || TYPES[r.type] || TYPES.other)}</strong>
        <small class="muted">${r.ref ? T("رقم المشروع ", "Project no. ") + esc(r.ref) + " · " : ""}${date(r.created_at)}</small></div>${badge(r.status)}</header>
      ${isProject ? `<ol class="stages">${STAGES.map((s, i) => `<li class="${i < r.stage ? "done" : i === r.stage ? "now" : ""}">${s}</li>`).join("")}</ol>
        <div class="bar" role="progressbar" aria-valuenow="${r.progress}" aria-valuemin="0" aria-valuemax="100"><span style="width:${r.progress}%"></span></div>` : ""}
      ${r.updates && r.updates.length ? `<ul class="updates">${r.updates.slice().reverse().map((u) => `<li><time>${esc(u.date)}</time> ${esc(u.text)}</li>`).join("")}</ul>` : ""}
      <details><summary>${T("تفاصيل الطلب", "Request details")}</summary><pre class="req-msg">${esc(r.message)}</pre></details>
    </article>`;
  };

  if (file === "account") {
    (async () => {
      /* رابط تأكيد البريد: بنحتفظ بالرمز في التبويب ده لحد ما صاحب الحساب يسجل دخول */
      const fromLink = (location.hash.match(/^#verify=([0-9a-f]{64})$/) || [])[1];
      if (fromLink) { sessionStorage.setItem("zv", fromLink); history.replaceState(null, "", ROOT + "account"); }
      const me = await API.call("auth.php?a=me");
      if (!me.ok) { $("#acc-hello").textContent = apiError(me); return; }
      if (!me.user) return go(ROOT + "login");
      let u = me.user;
      const vBox = $("#verify-box"), vMsg = (t, ok) => { const p = $(".form-msg", vBox); p.textContent = t; p.className = "form-msg" + (ok ? " ok" : " err"); };
      const token = sessionStorage.getItem("zv");
      if (token) {
        sessionStorage.removeItem("zv");
        const v = await API.call("auth.php?a=verify", { token });
        if (v.ok) { u = v.user; vMsg(T("تم تأكيد بريدك.", "Your email is confirmed."), true); } else if (!u.email_verified) vMsg(apiError(v));
        if (v.ok) vBox.hidden = false;
      }
      $("#verify-ask").hidden = u.email_verified;
      if (!u.email_verified) {
        vBox.hidden = false; $("#verify-email").textContent = u.email;
        $("#verify-send").addEventListener("click", async (e) => {
          e.target.disabled = true;
          const s = await API.call("auth.php?a=resend_verify", {});
          e.target.disabled = false;
          vMsg(s.ok ? T("أرسلنا رابطًا جديدًا. تحقّق أيضًا من مجلد الرسائل غير المرغوب فيها (Spam).", "We sent a new link. Please also check your spam folder.") : apiError(s), s.ok);
        });
      }
      $("#acc-hello").textContent = `${T("أهلًا", "Hello")} ${u.name}${u.company ? " · " + u.company : ""}`;
      $("#admin-link").hidden = u.role !== "admin";
      const pf = $("#profile-edit"); pf.name.value = u.name; pf.company.value = u.company || ""; pf.phone.value = u.phone || "";
      const list = $("#my-requests");
      const r = await API.call("requests.php?a=mine");
      if (!r.ok) list.innerHTML = `<p class="form-msg err">${esc(apiError(r))}</p>`;
      else if (!r.requests.length) list.innerHTML = `<div class="card empty"><p>${T("لسه مفيش طلبات في حسابك.", "There are no requests in your account yet.")}</p><a class="btn" href="${ROOT}contact#quote">${T("اطلب عرض سعر", "Request a quote")}</a></div>`;
      else list.innerHTML = r.requests.map(reqCard).join("");
    })();
    $("#logout-btn").addEventListener("click", async () => { await API.call("auth.php?a=logout", {}); go(ROOT + "login"); });
    $("#profile-edit").addEventListener("submit", (e) => { e.preventDefault(); submit(e.target, "auth.php?a=profile", data(e.target), () => msg(e.target, T("تم الحفظ.", "Saved."), true)); });
    $("#password-edit").addEventListener("submit", (e) => { e.preventDefault(); submit(e.target, "auth.php?a=password", data(e.target), () => { e.target.reset(); msg(e.target, T("تم تغيير كلمة المرور.", "Your password has been changed."), true); }); });
  }

  /* ===== /admin ===== */
  if (file === "admin") {
    let status = "", q = "", timer;
    const listEl = $("#adm-list"), dlg = $("#req-dialog"), det = $("#req-detail");

    async function loadList() {
      const r = await API.call(`admin.php?a=list&status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`);
      if (!r.ok) { if (r.error === "login_required") return go("/login?next=admin"); listEl.innerHTML = `<p class="form-msg err">${esc(apiError(r))}</p>`; return; }
      const total = Object.values(r.counts).reduce((a, b) => a + Number(b), 0);
      $("#adm-status").innerHTML = [["", "الكل", total], ...Object.keys(STATUS).map((k) => [k, STATUS[k], r.counts[k] || 0])]
        .map(([k, t, n]) => `<button type="button" class="chip${k === status ? " on" : ""}" data-s="${k}">${t} <b>${n}</b></button>`).join("");
      listEl.innerHTML = r.requests.length ? `<table><thead><tr><th>التاريخ</th><th>النوع</th><th>العميل</th><th>الجوال</th><th>رقم المشروع</th><th>الحالة</th></tr></thead><tbody>
        ${r.requests.map((x) => `<tr data-id="${x.id}" tabindex="0"><td>${date(x.created_at)}</td><td>${esc(x.title || TYPES[x.type] || x.type)}</td>
          <td>${esc(x.company || x.name)}${x.account_name ? ' <span class="tag">له حساب</span>' : ""}</td><td dir="ltr">${esc(x.phone)}</td><td>${esc(x.ref || "")}</td><td>${badge(x.status)}</td></tr>`).join("")}
        </tbody></table>` : `<p class="muted">مفيش طلبات.</p>`;
    }

    async function openReq(id) {
      let x = { id: 0, status: "in_progress", stage: 0, progress: 0, ref: "", title: "", admin_note: "", updates: [], message: "" };
      if (id) { const r = await API.call(`admin.php?a=get&id=${id}`); if (!r.ok) return alert(apiError(r)); x = r.request; }
      det.innerHTML = `<h3>${id ? esc(x.title || TYPES[x.type] || "طلب") : "مشروع جديد"}</h3>
        ${id ? `<p class="muted">${date(x.created_at)} · ${esc(x.company || "")} ${esc(x.name || "")} · <span dir="ltr">${esc(x.phone)}</span> ${x.email ? "· " + esc(x.email) : ""}</p>
          ${x.account_email ? `<p class="muted">مربوط بحساب: ${esc(x.account_name)} (${esc(x.account_email)})</p>` : ""}
          <pre class="req-msg">${esc(x.message)}</pre>` : ""}
        <form class="quote-form" id="req-form">
          ${id ? "" : `<div class="row"><label>اسم العميل<input name="name"></label><label>الشركة<input name="company"></label></div>
            <div class="row"><label>جوال العميل (لمتابعة المشروع)<input name="phone" dir="ltr" required></label><label>وصف المشروع<input name="message"></label></div>`}
          <div class="row">
            <label>الحالة<select name="status">${Object.keys(STATUS).map((k) => `<option value="${k}"${k === x.status ? " selected" : ""}>${STATUS[k]}</option>`).join("")}</select></label>
            <label>رقم المشروع (للمتابعة)<input name="ref" dir="ltr" value="${esc(x.ref || "")}" placeholder="AZ-1001"></label>
          </div>
          <label>عنوان المشروع (بيظهر للعميل)<input name="title" value="${esc(x.title || "")}"></label>
          <div class="row">
            <label>المرحلة<select name="stage">${STAGES.map((s, i) => `<option value="${i}"${i === Number(x.stage) ? " selected" : ""}>${s}</option>`).join("")}</select></label>
            <label>نسبة الإنجاز %<input name="progress" type="number" min="0" max="100" value="${Number(x.progress) || 0}"></label>
          </div>
          <label>ربط بحساب عميل (البريد)<input name="link_email" type="email" dir="ltr" placeholder="اختياري" value="${id ? "" : ""}"></label>
          <label>ملاحظات داخلية (لا تظهر للعميل)<textarea name="admin_note" rows="2">${esc(x.admin_note || "")}</textarea></label>
          <button class="btn" type="submit">حفظ</button>
          <p class="form-msg" aria-live="polite"></p>
        </form>
        ${id ? `<div class="adm-inv"><h4>رابط تقييم خاص بالعميل</h4>
          <p class="muted small">ابعته للعميل بعد انتهاء الشغل. التقييم اللي يوصل منه بيظهر عليه «عميل موثّق ✓». كل طلب له تقييم واحد بس.</p>
          <button type="button" class="btn btn-sm" id="inv-make">إنشاء رابط التقييم</button><div id="inv-out"></div></div>
          <h4>تحديثات تظهر للعميل</h4>
          <ul class="updates">${(x.updates || []).map((u) => `<li><time>${date(u.created_at)}</time> ${esc(u.text)} <button type="button" class="link-btn" data-del="${u.id}">حذف</button></li>`).join("") || '<li class="muted">لا توجد تحديثات بعد.</li>'}</ul>
          <form class="quote-form" id="upd-form"><label>تحديث جديد<input name="text" required maxlength="1000" placeholder="مثال: تم الانتهاء من أعمال الكهرباء في الدور الثالث"></label>
          <button class="btn btn-sm" type="submit">إضافة التحديث</button><p class="form-msg" aria-live="polite"></p></form>` : ""}`;
      $("#req-form", det).addEventListener("submit", (e) => {
        e.preventDefault();
        submit(e.target, "admin.php?a=save", { ...data(e.target), id }, (r) => { loadList(); openReq(r.id); });
      });
      const im = $("#inv-make", det);
      if (im) im.addEventListener("click", async () => {
        const r = await API.call(`admin.php?a=review_invite&id=${id}`), out = $("#inv-out", det);
        if (!r.ok) { out.innerHTML = `<p class="form-msg err">${esc(apiError(r))}</p>`; return; }
        const first = String(x.name || "").trim().split(/\s+/)[0] || "";
        const txt = `مرحبًا${first ? " " + first : ""}، شكرًا لثقتك في زينوفا. يسعدنا تقييم تجربتك معنا من هذا الرابط:\n${r.url}`;
        const ph = String(x.phone || "").replace(/\D/g, "").replace(/^00/, "").replace(/^0(5\d{8})$/, "966$1");
        out.innerHTML = `${r.used ? '<p class="form-msg ok">العميل ده قيّم بالفعل ✓</p>' : ""}
          <input class="inv-url" readonly dir="ltr" value="${esc(r.url)}">
          <div class="adm-rv-act"><button type="button" class="btn btn-sm btn-outline-dark" id="inv-copy">نسخ الرابط</button>
          ${ph.length >= 11 ? `<a class="btn btn-sm" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(txt)}">إرسال واتساب</a>` : ""}</div>`;
        $("#inv-copy", det).addEventListener("click", (e) => { const i = $(".inv-url", det); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(r.url) : Promise.resolve(document.execCommand("copy"))).then(() => { e.target.textContent = "تم النسخ ✓"; }); });
      });
      const uf = $("#upd-form", det);
      if (uf) uf.addEventListener("submit", (e) => { e.preventDefault(); submit(uf, "admin.php?a=add_update", { id, text: data(uf).text }, () => openReq(id)); });
      $$("[data-del]", det).forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("حذف التحديث؟")) return;
        const r = await API.call("admin.php?a=delete_update", { id, update_id: Number(b.dataset.del) });
        if (r.ok) openReq(id); else alert(apiError(r));
      }));
      if (!dlg.open) dlg.showModal();
    }

    async function loadUsers() {
      const r = await API.call("admin.php?a=users"), el = $("#adm-users");
      if (!r.ok) { el.innerHTML = `<p class="form-msg err">${esc(apiError(r))}</p>`; return; }
      el.innerHTML = `<table><thead><tr><th>الاسم</th><th>البريد</th><th>الجوال</th><th>الشركة</th><th>الطلبات</th><th>آخر دخول</th><th>الصلاحية</th></tr></thead><tbody>
        ${r.users.map((u) => `<tr><td>${esc(u.name)}</td><td dir="ltr">${esc(u.email)}</td><td dir="ltr">${esc(u.phone)}</td><td>${esc(u.company)}</td><td>${u.requests}</td><td>${date(u.last_login_at)}</td>
          <td><select data-role="${u.id}"><option value="customer"${u.role === "customer" ? " selected" : ""}>عميل</option><option value="admin"${u.role === "admin" ? " selected" : ""}>إدارة</option></select></td></tr>`).join("")}</tbody></table>`;
      $$("[data-role]", el).forEach((s) => s.addEventListener("change", async () => {
        if (!confirm(s.value === "admin" ? "إعطاء صلاحية الإدارة لهذا الحساب؟" : "إزالة صلاحية الإدارة؟")) return loadUsers();
        const r = await API.call("admin.php?a=set_role", { id: Number(s.dataset.role), role: s.value });
        if (!r.ok) alert(apiError(r)); loadUsers();
      }));
    }

    $("#adm-status").addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) { status = b.dataset.s; loadList(); } });
    $("#adm-q").addEventListener("input", (e) => { clearTimeout(timer); timer = setTimeout(() => { q = e.target.value.trim(); loadList(); }, 300); });
    listEl.addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) openReq(Number(tr.dataset.id)); });
    listEl.addEventListener("keydown", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr && e.key === "Enter") openReq(Number(tr.dataset.id)); });
    $("#new-project").addEventListener("click", () => openReq(0));
    /* التقييمات: بتوصل «قيد المراجعة»، ومش بتظهر في الموقع غير بعد «نشر» */
    const RV = { pending: "قيد المراجعة", approved: "منشور", rejected: "مرفوض" };
    let rvStatus = "pending";
    async function loadReviews() {
      const r = await API.call(`admin.php?a=reviews&status=${rvStatus}`), el = $("#adm-reviews");
      if (!r.ok) { el.innerHTML = `<p class="form-msg err">${esc(apiError(r))}</p>`; return; }
      $("#rv-pending-n").textContent = r.counts.pending ? `(${r.counts.pending})` : "";
      $("#adm-rv-status").innerHTML = Object.keys(RV).map((k) => `<button type="button" class="chip${k === rvStatus ? " on" : ""}" data-rs="${k}">${RV[k]} <b>${r.counts[k] || 0}</b></button>`).join("");
      el.innerHTML = r.reviews.length ? r.reviews.map((x) => `<article class="card adm-rv">
          <div class="adm-rv-top"><span class="st">${"★".repeat(x.stars)}<i>${"★".repeat(5 - x.stars)}</i></span>${Number(x.verified) ? `<span class="t-ver">✓ عميل موثّق${x.request_ref ? " · " + esc(x.request_ref) : ""}</span>` : ""}<span class="muted">${date(x.created_at)}</span></div>
          <p>${esc(x.text)}</p>
          <p class="muted">${[x.name, x.service, x.city].filter(Boolean).map(esc).join(" · ") || "بدون اسم"}${x.phone ? ` · <span dir="ltr">${esc(x.phone)}</span> (لا يظهر)` : ""}</p>
          <div class="adm-rv-act">
            ${x.status !== "approved" ? `<button type="button" class="btn btn-sm" data-rv="${x.id}" data-to="approved">نشر في الموقع</button>` : ""}
            ${x.status !== "rejected" ? `<button type="button" class="btn btn-sm btn-outline-dark" data-rv="${x.id}" data-to="rejected">${x.status === "approved" ? "إخفاء من الموقع" : "رفض"}</button>` : ""}
            <button type="button" class="link-btn" data-rv-del="${x.id}">حذف نهائي</button>
          </div></article>`).join("") : `<p class="muted">مفيش تقييمات هنا.</p>`;
    }
    $("#adm-rv-status").addEventListener("click", (e) => { const b = e.target.closest("[data-rs]"); if (b) { rvStatus = b.dataset.rs; loadReviews(); } });
    $("#adm-reviews").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-rv]"), d = e.target.closest("[data-rv-del]");
      if (b) { const r = await API.call("admin.php?a=review_set", { id: Number(b.dataset.rv), status: b.dataset.to }); if (!r.ok) alert(apiError(r)); loadReviews(); }
      if (d) { if (!confirm("حذف التقييم نهائيًا؟ مش هينفع ترجعه.")) return; const r = await API.call("admin.php?a=review_delete", { id: Number(d.dataset.rvDel) }); if (!r.ok) alert(apiError(r)); loadReviews(); }
    });

    $$("[data-view]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-view]").forEach((x) => x.classList.toggle("btn-outline-dark", x !== b));
      $("#view-requests").hidden = b.dataset.view !== "requests"; $("#view-users").hidden = b.dataset.view !== "users"; $("#view-reviews").hidden = b.dataset.view !== "reviews";
      if (b.dataset.view === "users") loadUsers();
      if (b.dataset.view === "reviews") loadReviews();
    }));
    API.call("admin.php?a=reviews&status=pending").then((r) => { if (r.ok && r.counts.pending) $("#rv-pending-n").textContent = `(${r.counts.pending})`; });
    loadList();
  }
})();
