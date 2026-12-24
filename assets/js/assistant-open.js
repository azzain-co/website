/* Zainova assistant button: a small file on the pages that show the assistant.
   Nothing else is loaded until the visitor presses the button. */
(() => {
  const V = "?v=20261224a", en = document.documentElement.lang === "en";
  const look = document.createElement("style");
  look.textContent = `.zvb-open{position:fixed;inset-inline-start:16px;bottom:20px;z-index:44;min-height:48px;padding:8px 20px;border:2px solid #cda557;border-radius:999px;background:#0b382f;color:#fff;font:700 1rem/1.4 Cairo,Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer}.zvb-open[hidden]{display:none}.zvb-open:focus-visible{outline:3px solid #cda557;outline-offset:3px}@media (max-width:760px){.zvb-open{bottom:calc(80px + env(safe-area-inset-bottom))}}`;
  const b = document.createElement("button");
  b.type = "button"; b.className = "zvb-open"; b.textContent = en ? "Ask Zainova assistant" : "اسأل مساعد زينوفا";
  document.head.append(look); document.body.append(b);

  const js = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + V; s.onload = ok; s.onerror = no; document.head.append(s); });
  const load = async () => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/assets/css/assistant.css" + V;
    const styled = new Promise((ok, no) => { css.onload = ok; css.onerror = no; }); document.head.append(css);
    const [rules] = await Promise.all([fetch("/assets/js/assistant-safety.json" + V).then((r) => r.json()), js("/assets/js/assistant-core.js"), js("/assets/js/assistant.js"), styled]);
    return ZvChat.create({ engine: "gemini", lang: en ? "en" : "ar", rules, phone: SITE.phone, phoneText: SITE.phoneDisplay, wa: SITE.whatsapp, opener: b, onclose: () => { b.hidden = false; }, ask });
  };
  const ask = async (q, history, website) => {
    const r = await fetch("/api/assistant.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, history, website, lang: en ? "en" : "ar" }), signal: AbortSignal.timeout(32000) });
    const d = await r.json(); if (!d.ok) throw new Error(d.error); return d;
  };
  let chat;
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { chat ??= await load(); b.hidden = true; chat.show(true); }
    catch (e) { location.href = "https://wa.me/" + SITE.whatsapp; } // files did not load: WhatsApp instead
    b.disabled = false;
  });
})();
