/* Zainova assistant button: a small file on the pages that show the assistant.
   Nothing else is loaded until the visitor presses the button. */
(() => {
  const V = "?v=20261224d", en = document.documentElement.lang === "en";
  const look = document.createElement("style");
  look.textContent = `.zvb-open{position:fixed;inset-inline-start:16px;bottom:20px;z-index:44;display:flex;align-items:center;gap:10px;min-height:56px;padding:4px 18px 4px 5px;border:1px solid #f6dc98;border-radius:999px;background:linear-gradient(180deg,#f6dc98,#cda557);color:#0b2e25;font:700 1.06rem/1.25 Cairo,Tahoma,sans-serif;text-align:start;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer}[dir=rtl] .zvb-open{padding:4px 5px 4px 18px}.zvb-open img{width:46px;height:46px;border-radius:50%}.zvb-open small{display:block;font-size:.8rem;font-weight:600}.zvb-open[hidden]{display:none}.zvb-open:focus-visible{outline:3px solid #0b2e25;outline-offset:2px}@media (max-width:760px){.zvb-open{bottom:calc(80px + env(safe-area-inset-bottom))}}`;
  const face = "/assets/img/zain.svg" + V, b = document.createElement("button"), pic = new Image(46, 46), text = document.createElement("span"), kind = document.createElement("small");
  pic.alt = ""; pic.src = face; text.textContent = en ? "Ask Zain" : "اسأل زين"; kind.textContent = en ? "Automated assistant" : "المساعد الآلي";
  b.type = "button"; b.className = "zvb-open"; text.append(kind); b.append(pic, text);
  document.head.append(look); document.body.append(b);

  const js = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + V; s.onload = ok; s.onerror = no; document.head.append(s); });
  const load = async () => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/assets/css/assistant.css" + V;
    const styled = new Promise((ok, no) => { css.onload = ok; css.onerror = no; }); document.head.append(css);
    const [rules] = await Promise.all([fetch("/assets/js/assistant-safety.json" + V).then((r) => r.json()), js("/assets/js/assistant-core.js"), js("/assets/js/assistant.js"), styled]);
    return ZvChat.create({ face, engine: "gemini", lang: en ? "en" : "ar", rules, phone: SITE.phone, phoneText: SITE.phoneDisplay, wa: SITE.whatsapp, opener: b, onclose: () => { b.hidden = false; }, ask, vote });
  };
  const ask = async (q, history, website) => {
    const r = await fetch("/api/assistant.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, history, website, lang: en ? "en" : "ar" }), signal: AbortSignal.timeout(32000) });
    const d = await r.json(); if (!d.ok) throw new Error(d.error); return d;
  };
  const vote = (id, yes) => fetch("/api/assistant.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, vote: yes }) }).catch(() => {});
  let chat;
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { chat ??= await load(); b.hidden = true; chat.show(true); }
    catch (e) { location.href = "https://wa.me/" + SITE.whatsapp; } // files did not load: WhatsApp instead
    b.disabled = false;
  });
})();
