/* المميزات التفاعلية: الحاسبة، عقد الصيانة، ملف الشركة، قبل وبعد، حجز زيارة
   كل الطلبات بتتبعت كرسالة واتساب جاهزة على رقم الشركة (الموقع static من غير سيرفر) */
(function () {
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const send = (lines, type, d) => { window.open(wa(lines.filter(Boolean).join("\n")), "_blank"); if (type) saveRequest(type, d || {}, lines); };
  const svcName = (id) => (SERVICES.find((s) => s.id === id) || {}).title || id;
  const money = (n) => Math.round(n / 50) * 50;
  const fmt = (n) => money(n).toLocaleString("en-US");
  const svcOptions = (ids) => (ids || SERVICES.map((s) => s.id)).map((id) => `<option value="${id}">${svcName(id)}</option>`).join("");
  const checks = (name, items) => items.map((t) => `<label class="check"><input type="checkbox" name="${name}" value="${t}"> ${t}</label>`).join("");

  /* 1) حاسبة التكلفة */
  const calc = document.getElementById("calc-form");
  if (calc) {
    const svc = calc.querySelector("[name=service]");
    svc.innerHTML = svcOptions(Object.keys(PRICING));
    calc.querySelector("[name=condition]").innerHTML = PRICING_CONDITION.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
    const area = calc.querySelector("[name=area]");
    const out = document.getElementById("calc-result");
    const areaLabel = document.getElementById("calc-area-label");
    let last = null;
    const update = () => {
      const p = PRICING[svc.value];
      areaLabel.textContent = `${p.label} (${p.unit})`;
      const a = parseFloat(area.value);
      if (!a || a <= 0) { out.innerHTML = `<p class="muted">${T("أدخل المساحة لعرض التكلفة التقريبية", "Enter the area to see the estimated cost")}</p>`; last = null; return; }
      const f = PRICING_CONDITION.find((c) => c.id === calc.condition.value).factor;
      const lo = Math.max(p.minTotal, a * p.min * f), hi = Math.max(p.minTotal * 1.3, a * p.max * f);
      last = { lo, hi, a, unit: p.unit };
      out.innerHTML = `<span class="muted">${T("التكلفة التقريبية", "Estimated cost")}</span>
        <strong>${fmt(lo)} - ${fmt(hi)} <small>${T("ريال", "SAR")}</small></strong>
        <span class="muted">${T("غير شامل ضريبة القيمة المضافة. السعر النهائي بعد المعاينة.", "Excluding VAT. Final price after site inspection.")}</span>`;
    };
    calc.addEventListener("input", update);
    update();
    calc.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!last) return area.focus();
      const d = Object.fromEntries(new FormData(calc));
      send([T("طلب تسعير من حاسبة الموقع", "Estimate request from the website calculator"),
        `${T("الشركة", "Company")}: ${d.company}`, `${T("الجوال", "Mobile")}: ${d.phone}`,
        `${T("الخدمة", "Service")}: ${svcName(d.service)}`,
        `${T("المساحة", "Area")}: ${last.a} ${last.unit}`,
        `${T("حالة الموقع", "Site condition")}: ${calc.condition.selectedOptions[0].text}`,
        `${T("التكلفة التقريبية", "Estimated cost")}: ${fmt(last.lo)} - ${fmt(last.hi)} ${T("ريال", "SAR")}`,
        T("نرجو ترتيب معاينة وإرسال عرض سعر نهائي.", "Please arrange a site visit and send a final quote.")], "estimate", d);
    });
  }

  /* 2) طلب عقد صيانة سنوي */
  const amc = document.getElementById("contract-form");
  if (amc) {
    amc.querySelector("#amc-buildings").innerHTML = checks("buildings", LANG === "en" ? ["Offices", "Hotel", "Hospital / clinics", "School / university", "Factory / warehouse", "Mall / branches", "Residential compound"] : ["مكاتب إدارية", "فندق", "مستشفى / عيادات", "مدرسة / جامعة", "مصنع / مستودع", "مركز تجاري / فروع", "مجمع سكني"]);
    amc.querySelector("#amc-services").innerHTML = checks("services", SERVICES.map((s) => s.title));
    amc.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(amc), d = Object.fromEntries(fd);
      const b = fd.getAll("buildings"), s = fd.getAll("services");
      if (!s.length) { alert(T("اختر خدمة واحدة على الأقل", "Please choose at least one service")); return; }
      const sep = T("، ", ", ");
      send([T("طلب عقد صيانة سنوي", "Annual maintenance contract request"),
        `${T("الشركة", "Company")}: ${d.company}`, `${T("المسؤول", "Contact")}: ${d.name}${d.role ? " (" + d.role + ")" : ""}`, `${T("الجوال", "Mobile")}: ${d.phone}`,
        d.email && `${T("البريد", "Email")}: ${d.email}`,
        `${T("عدد المواقع / الفروع", "Number of sites / branches")}: ${d.sites}`, `${T("المدن", "Cities")}: ${d.cities}`,
        d.area && `${T("إجمالي المساحة التقريبية", "Approx. total area")}: ${d.area} ${T("م²", "m²")}`,
        b.length && `${T("أنواع المباني", "Building types")}: ${b.join(sep)}`,
        `${T("الخدمات المطلوبة", "Required services")}: ${s.join(sep)}`,
        `${T("عدد الزيارات الوقائية", "Preventive visits")}: ${d.frequency}`,
        d.start && `${T("تاريخ البدء المتوقع", "Expected start")}: ${d.start}`,
        d.notes && `${T("ملاحظات", "Notes")}: ${d.notes}`], "contract", d);
    });
  }

  /* 3) تحميل ملف الشركة مقابل بيانات */
  document.body.insertAdjacentHTML("beforeend", `
    <dialog id="profile-dialog" class="modal">
      <form method="dialog" class="modal-close-form"><button class="modal-x" aria-label="${T("إغلاق", "Close")}">×</button></form>
      <form id="profile-form" class="stack">
        <h3>${T("ملف تعريف الشركة", "Company profile")}</h3>
        <p class="muted">${T("أدخل بيانات منشأتك لاستلام ملف الشركة (Company Profile).", "Enter your company details to receive our company profile.")}</p>
        <label>${T("اسم الشركة / المنشأة", "Company / facility name")}<input name="company" required></label>
        <label>${T("اسم المسؤول", "Contact person")}<input name="name" required></label>
        <label>${T("رقم الجوال", "Mobile number")}<input name="phone" type="tel" dir="ltr" required placeholder="05xxxxxxxx" pattern="[0-9+\\s]{9,15}"></label>
        <button class="btn" type="submit">${SITE.profilePdf ? T("تحميل الملف", "Download profile") : T("استلام الملف عبر واتساب", "Get it on WhatsApp")}</button>
      </form>
    </dialog>`);
  const dlg = document.getElementById("profile-dialog");
  document.querySelectorAll("[data-site=profile]").forEach((el) => el.addEventListener("click", (e) => {
    e.preventDefault();
    if (dlg.showModal) dlg.showModal(); else window.open(el.href, "_blank");
  }));
  document.getElementById("profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    send([T("طلب ملف تعريف الشركة (Company Profile)", "Company profile request"), `${T("الشركة", "Company")}: ${d.company}`, `${T("المسؤول", "Contact")}: ${d.name}`, `${T("الجوال", "Mobile")}: ${d.phone}`]);
    if (SITE.profilePdf) { const a = document.createElement("a"); a.href = asset(SITE.profilePdf); a.download = ""; a.click(); }
    dlg.close();
  });

  /* 4) قبل وبعد */
  const ba = document.getElementById("before-after");
  if (ba) {
    ba.innerHTML = BEFORE_AFTER.map((x) => `
      <figure class="ba">
        <div class="ba-frame" style="--pos:50%">
          <img src="${asset(x.after)}" data-fallback="${asset(x.afterFallback || "")}" alt="${x.title} - ${T("بعد", "after")}" loading="lazy">
          <img class="ba-before" src="${asset(x.before)}" data-fallback="${asset(x.beforeFallback || "")}" alt="${x.title} - ${T("قبل", "before")}" loading="lazy">
          <span class="ba-tag ba-tag-before">${T("قبل", "Before")}</span><span class="ba-tag ba-tag-after">${T("بعد", "After")}</span>
          <div class="ba-handle" aria-hidden="true"></div>
          <input type="range" min="0" max="100" value="50" aria-label="${T("اسحب للمقارنة بين قبل وبعد", "Drag to compare before and after")}">
        </div>
        <figcaption>${x.title} · ${T("صورة توضيحية", "Illustrative image")}</figcaption>
      </figure>`).join("");
    ba.addEventListener("input", (e) => {
      if (e.target.type === "range") e.target.parentElement.style.setProperty("--pos", e.target.value + "%");
    });
  }

  /* 5) حجز زيارة معاينة */
  const visit = document.getElementById("visit-form");
  if (visit) {
    visit.querySelector("[name=service]").innerHTML = svcOptions() + `<option value="${T("عقد رش حشرات سنوي", "Annual pest control contract")}">${T("عقد رش حشرات سنوي", "Annual pest control contract")}</option>`;
    visit.querySelector("[name=slot]").innerHTML = VISIT_SLOTS.map((s) => `<option>${s}</option>`).join("");
    const date = visit.querySelector("[name=date]");
    const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const t = new Date(); t.setDate(t.getDate() + 1);
    while (VISIT_OFF_DAYS.includes(t.getDay())) t.setDate(t.getDate() + 1);
    date.min = iso(t); date.value = iso(t);
    const max = new Date(); max.setDate(max.getDate() + 60); date.max = iso(max);
    const note = document.getElementById("visit-date-note");
    date.addEventListener("change", () => {
      const off = VISIT_OFF_DAYS.includes(new Date(date.value + "T12:00").getDay());
      const offMsg = T("يوم الجمعة إجازة، اختر يومًا آخر", "Friday is a day off, please choose another day");
      date.setCustomValidity(off ? offMsg : "");
      note.textContent = off ? offMsg : "";
    });
    visit.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(visit));
      const day = new Date(d.date + "T12:00").toLocaleDateString(T("ar-SA-u-ca-gregory", "en-GB"), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      const svc = SERVICES.some((s) => s.id === d.service) ? svcName(d.service) : d.service;
      send([T("طلب حجز زيارة معاينة", "Site visit booking request"),
        `${T("الاسم", "Name")}: ${d.name}`, `${T("الجوال", "Mobile")}: ${d.phone}`,
        `${T("الخدمة", "Service")}: ${svc}`, `${T("الموعد", "Date")}: ${day}`, `${T("الوقت", "Time")}: ${d.slot}`,
        `${T("العنوان", "Address")}: ${d.address}`, d.notes && `${T("ملاحظات", "Notes")}: ${d.notes}`,
        T("المعاينة: مجانية عند الاتفاق على تنفيذ العمل، وإلا برسم ثابت ورمزي يغطي المواصلات.", "Visit: free if we agree on the work, otherwise a small fixed fee that covers transport.")], "visit", d);
    });
  }
})();
