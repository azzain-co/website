/* Zainova chatbot window. Needs core.js. Text from the server or the visitor is only ever set with textContent. */
"use strict";
window.ZvChat = (() => {
  // the ten service sections of the website, in the order of its menu
  const SERVICES = [["water-leak-detection", "كشف تسربات المياه", "Water leak detection"], ["insulation", "العزل", "Insulation"], ["plumbing", "السباكة", "Plumbing"], ["electrical", "الكهرباء", "Electrical"], ["painting", "الدهانات", "Painting"], ["renovation", "الترميم", "Renovation"], ["marble-ceramic", "الرخام والسيراميك", "Marble & ceramics"], ["pools", "المسابح", "Swimming pools"], ["pest-control", "مكافحة الحشرات", "Pest control"], ["furniture-moving", "نقل العفش", "Furniture moving"]];
  const T = {
    ar: { name: "زين", sub: "مساعد زينوفا الآلي يرحب بك، حياك الله", close: "إغلاق", input: "اكتب مشكلتك أو سؤالك", send: "إرسال", wait: "يكتب الآن…",
      hello: "حياك الله، أنا زين، هنا في مساعدتك. اختر الخدمة، أو اكتب لي مشكلتك بكلامك.",
      menu: "خدماتنا العشر", ask: "أو اسأل زين مباشرة", want: "أبي خدمة ", pick: "أبشر. وش تحتاج في {s}؟ اكتب لي المشكلة أو الشغل اللي تبيه.", riyadh: " خدمة الترميم متوفرة في الرياض.", page: "صفحة الخدمة: ", all: "كل الخدمات",
      chips: ["الفاتورة عالية والعداد يتحرك", "السقف يخر بعد المطر", "القاطع يفصل كل شوي"],
      unsure: "ما عندي معلومة أكيدة عن هالشي، وما ودي أخمّن. كلّم فريقنا وهم يفيدونك.", off: "أقدر أساعدك في خدمات زينوفا بس، مثل التسربات والعزل والسباكة والكهرباء والترميم.",
      busy: "عليّ ضغط الحين. تواصل معنا مباشرة ونساعدك.", limit: "وصلت للحد المسموح من الأسئلة الحين. تواصل معنا مباشرة ونساعدك.",
      ready: "هذي معلومات من عندنا ممكن تفيدك:", care: "إذا فيه ريحة غاز أو ماء قريب من الكهرباء أو شرر، ابتعد عن المكان أول.", go: "ما فيه خطر، كمّل سؤالي", more: "اقرأ المزيد: ", wa: "واتساب الآن", tel: "اتصال مباشر",
      good: "أفادك الجواب؟", yes: "إيه", no: "لا", thanks: "شكرًا لك، رأيك يساعدني أتحسن.",
      msg: "السلام عليكم، سألت زين، المساعد الآلي في موقعكم، عن: ", plain: "السلام عليكم، أرغب في الاستفسار عن خدمات زينوفا." },
    en: { name: "Zain", sub: "Zainova's automated assistant, welcome", close: "Close", input: "Describe your problem or question", send: "Send", wait: "Typing…",
      hello: "Welcome, I am Zain, here to help you. Choose a service, or describe the problem in your own words.",
      menu: "Our 10 services", ask: "Or ask Zain directly", want: "I need this service: ", pick: "Sure. What do you need for {s}? Describe the problem or the work you want.", riyadh: " Renovation is available in Riyadh.", page: "Service page: ", all: "All services",
      chips: ["High bill and the meter keeps moving", "Ceiling leaks after rain", "The breaker keeps tripping"],
      unsure: "I have no confirmed information on this and do not want to guess. Contact our team and they will answer you.", off: "I can only help with Zainova's services, such as leaks, insulation, plumbing, electrical work and renovation.",
      busy: "The assistant is busy right now. Contact us directly and we will help.", limit: "You have reached the question limit for now. Contact us directly and we will help.",
      ready: "This information from our data may help:", care: "If you smell gas, or see sparks or water near electricity, move away first.", go: "There is no danger, continue", more: "Read more: ", wa: "WhatsApp now", tel: "Call now",
      good: "Did this help?", yes: "Yes", no: "No", thanks: "Thank you, this helps me improve.",
      msg: "Hello, I asked Zain, the automated assistant on your website, about: ", plain: "Hello, I would like to ask about Zainova's services." } };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  /* o: { engine, lang, rules, ask(q, history) -> {status, answer, links, danger, why, id}, vote(id, 1 or 0), phone, phoneText, wa } */
  function create(o) {
    const en = o.lang === "en", t = T[en ? "en" : "ar"], history = [];
    let busy = false;
    const touch = matchMedia("(pointer: coarse)").matches; // on phones the keyboard would cover the services
    const box = el("section", "zvb"); box.dir = en ? "ltr" : "rtl"; box.lang = en ? "en" : "ar"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", t.name);
    const top = el("div", "zvb-top"), name = el("strong", "", t.name), x = el("button", "", "×");
    name.append(el("small", "", t.sub)); if (o.face) { const pic = new Image(46, 46); pic.alt = ""; pic.src = o.face; top.append(pic); } x.type = "button"; x.setAttribute("aria-label", t.close); top.append(name, x);
    const log = el("div", "zvb-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); log.tabIndex = 0;
    const form = el("form"), input = el("textarea"), send = el("button", "", t.send), hp = el("input", "zvb-hp");
    input.id = "zvb-q"; input.maxLength = 400; input.rows = 1; input.placeholder = t.input; input.setAttribute("aria-label", t.input); input.enterKeyHint = "send";
    hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
    form.append(input, hp, send); box.append(top, log, form);

    const add = (n) => { log.append(n); log.scrollTop = n.offsetTop - log.offsetTop - 12; return n; };
    const say = (text, me) => add(el("div", "zvb-m" + (me ? " zvb-me" : ""), text));
    const call = (q) => {
      log.querySelectorAll(".zvb-call").forEach((n) => n.remove());
      const c = el("div", "zvb-call"), row = el("div"), wa = el("a", "zvb-wa", t.wa), tel = el("a", "", t.tel);
      wa.href = `https://wa.me/${o.wa}?text=${encodeURIComponent(q ? t.msg + q : t.plain)}`; wa.target = "_blank"; wa.rel = "noopener"; tel.href = "tel:" + o.phone;
      row.append(wa, tel); c.append(el("span", "", o.phoneText), row); log.append(c);
    };
    const danger = (kind, q, canGo) => {
      const s = o.rules[kind][en ? "en" : "ar"], c = el("div", "zvb-m zvb-safe"), ol = el("ol");
      c.setAttribute("role", "alert"); s.steps.forEach((x) => ol.append(el("li", "", x)));
      c.append(el("b", "", s.title), ol, el("p", "", s.after)); add(c); call(q);
      if (canGo) { const b = el("button", "zvb-go", t.go); b.type = "button"; b.addEventListener("click", () => { b.remove(); run(q); }); log.append(b); }
    };
    async function run(q) {
      busy = send.disabled = true;
      const wait = add(el("div", "zvb-m zvb-wait", t.wait));
      let r;
      try { r = await o.ask(ZvCore.mask(q), history.slice(-8), hp.value); } catch (e) { r = { status: "contact", why: "busy" }; }
      wait.remove(); busy = send.disabled = false;
      if (r.status === "danger" && o.rules[r.danger]) return danger(r.danger, q, false);
      if (r.status === "answer" || r.status === "chat") {
        const m = say((r.ready ? t.ready + "\n" : "") + r.answer);
        (r.links || []).forEach((l) => { if (!/^\/[\w/#-]*$/.test(l.url)) return; const a = el("a", "", t.more + l.title); a.href = (o.base || "") + l.url; m.append(a); });
        if (r.id && o.vote) {
          const v = el("div", "zvb-vote", t.good), pick = (yes) => { v.textContent = t.thanks; o.vote(r.id, yes); };
          [[t.yes, 1], [t.no, 0]].forEach(([x, y]) => { const b = el("button", "", x); b.type = "button"; b.addEventListener("click", () => pick(y)); v.append(b); });
          m.append(v);
        }
        history.push({ role: "user", text: ZvCore.mask(q) }, { role: "model", text: r.answer });
        if (r.status === "answer") call(q);
        return;
      }
      say(r.status === "unsure" ? t.unsure : r.status === "off_topic" ? t.off : (r.why === "limit" ? t.limit : t.busy) + (r.status === "contact" ? " " + t.care : ""));
      if (r.status !== "off_topic") call(q);
    }
    const submit = (q) => {
      q = q.trim(); if (busy || q.length < 2) return;
      log.querySelectorAll(".zvb-chips,.zvb-go").forEach((n) => n.remove());
      say(q, true); input.value = "";
      const k = ZvCore.safety(o.rules, q);
      k ? danger(k, q, true) : run(q);
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); submit(input.value); });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(input.value); } });
    const back = document.activeElement;
    const fit = () => { // the website header (flag, menu, language) stays visible above the window
      const h = document.getElementById("site-header"), b = h ? h.getBoundingClientRect().bottom : 0;
      box.style.setProperty("--zvb-head", Math.min(Math.max(b, 8), innerHeight / 2) + "px");
    };
    const show = (on) => { box.hidden = !on; if (on) fit(); if (on) (touch ? log : input).focus({ preventScroll: true }); else { (o.opener || back)?.focus?.(); o.onclose?.(); } };
    x.addEventListener("click", () => show(false));
    // touch: hold the gold bar and pull it down to close; a short pull springs back
    let pull = null;
    const slide = (y, ms) => { box.style.transition = ms ? `transform ${ms}ms ease-out` : ""; box.style.transform = y ? `translateY(${y}px)` : ""; };
    top.addEventListener("pointerdown", (e) => { if (pull || e.pointerType === "mouse" || !e.isPrimary || x.contains(e.target)) return; pull = { id: e.pointerId, y: e.clientY, at: e.timeStamp, d: 0, v: 0 }; top.setPointerCapture(e.pointerId); });
    top.addEventListener("touchstart", (e) => { if (!x.contains(e.target)) e.preventDefault(); }, { passive: false }); // else the browser takes a flick as its own and ignores the next tap
    top.addEventListener("pointermove", (e) => { if (e.pointerId !== pull?.id) return; const d = Math.max(0, e.clientY - pull.y), ms = e.timeStamp - pull.at; if (ms > 0) pull.v = (d - pull.d) / ms; pull.d = d; pull.at = e.timeStamp; slide(d); });
    const release = (e) => {
      if (e.pointerId !== pull?.id) return;
      const { d, at, v } = pull, far = e.type === "pointerup" && (d > 80 || (d > 40 && v > 0.6 && e.timeStamp - at < 150)); pull = null; // far enough, or a quick flick
      if (!far) return slide(0, 180);
      const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
      slide(innerHeight, ms); setTimeout(() => { show(false); slide(0); }, ms);
    };
    top.addEventListener("pointerup", release); top.addEventListener("pointercancel", release);
    document.addEventListener("keydown", (e) => { if (!box.hidden && e.key === "Escape") show(false); });
    say(t.hello);
    const button = (text, fn) => { const b = el("button", "", text); b.type = "button"; b.addEventListener("click", fn); return b; };
    const choose = ([slug, ar, eng]) => { // answered here, without using up one of the visitor's questions
      if (busy) return;
      const s = en ? eng : ar, text = t.pick.replace("{s}", s) + (slug === "renovation" ? t.riyadh : "");
      log.querySelectorAll(".zvb-chips,.zvb-go").forEach((n) => n.remove());
      say(s, true); const m = say(text), a = el("a", "", t.page + s); a.href = (o.base || "") + (en ? "/en" : "") + "/services/" + slug; m.append(a);
      history.push({ role: "user", text: t.want + s }, { role: "model", text });
      const again = el("div", "zvb-chips"); again.append(button(t.all, () => { again.remove(); menu(); })); log.append(again); call(s);
      log.scrollTop = log.scrollHeight; if (!touch) input.focus({ preventScroll: true });
    };
    const menu = () => {
      const c = el("div", "zvb-chips zvb-menu"); c.setAttribute("role", "group"); c.setAttribute("aria-label", t.menu);
      c.append(el("p", "", t.menu), ...SERVICES.map((s) => button(en ? s[2] : s[1], () => choose(s))), el("p", "", t.ask), ...t.chips.map((q) => { const b = button(q, () => submit(q)); b.className = "zvb-eg"; return b; }));
      log.querySelectorAll(".zvb-call").forEach((n) => n.remove()); add(c);
    };
    menu(); log.scrollTop = 0;
    document.body.append(box);
    return { show, box, fit };
  }
  return { create };
})();
