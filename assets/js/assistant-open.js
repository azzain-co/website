/* Zainova assistant button: a small file on the pages that show the assistant. The visitor can drag it anywhere on the screen.
   On the homepage the button is written in the page (#zain-home): fixed under the header, not draggable.
   Nothing else is loaded until the visitor presses the button. */
(() => {
  const V = "?v=20261225a", en = document.documentElement.lang === "en", home = document.getElementById("zain-home");
  const look = document.createElement("style");
  look.textContent = `.zvb-open{position:fixed;inset-inline-start:16px;bottom:20px;z-index:44;display:flex;align-items:center;gap:10px;min-height:56px;padding:4px 18px 4px 5px;border:1px solid #f6dc98;border-radius:999px;background:linear-gradient(180deg,#f6dc98,#cda557);color:#0b2e25;font:700 1.06rem/1.25 Cairo,Tahoma,sans-serif;text-align:start;box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.zvb-open.zvb-drag{cursor:grabbing;box-shadow:0 12px 28px rgba(0,0,0,.38)}.zvb-open img{pointer-events:none}[dir=rtl] .zvb-open{padding:4px 5px 4px 18px}.zvb-open img{width:46px;height:46px;border-radius:50%}.zvb-open small{display:block;font-size:.8rem;font-weight:600}.zvb-open[hidden]{display:none}.zvb-open:focus-visible{outline:3px solid #0b2e25;outline-offset:2px}@media (max-width:760px){.zvb-open{bottom:calc(80px + env(safe-area-inset-bottom))}}`;
  const face = "/assets/img/zain.svg" + V, b = home || document.createElement("button"), pic = new Image(46, 46), text = document.createElement("span"), kind = document.createElement("small");
  if (!home) {
  pic.alt = ""; pic.src = face; text.textContent = en ? "Ask Zain" : "اسأل زين"; kind.textContent = en ? "Automated assistant" : "المساعد الآلي";
  b.type = "button"; b.title = en ? "Drag to move" : "اسحبه لتنقله"; b.className = "zvb-open"; text.append(kind); b.append(pic, text);
  document.head.append(look); document.body.append(b);
  }

  // where the visitor left the button: a share of the free width and height, so it fits every screen and both languages
  const KEY = "zain-place", root = document.documentElement, GAP = 8;
  let place = null, from = null, moved = false, chat;
  if (!home) try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) place = p; } catch (e) {}
  const room = () => { const bar = document.querySelector(".mobile-bar"), low = bar ? bar.getBoundingClientRect() : null, h = window.innerHeight; // never over the call and WhatsApp bar
    return { x: Math.max(1, root.clientWidth - b.offsetWidth - 2 * GAP), y: Math.max(1, (low && low.height && low.top > h / 2 ? Math.min(h, low.top) : h) - b.offsetHeight - 2 * GAP) }; };
  const put = () => {
    if (place && !b.hidden) { const r = room(); Object.assign(b.style, { left: GAP + place.x * r.x + "px", top: GAP + place.y * r.y + "px", right: "auto", bottom: "auto" }); }
    if (chat && !chat.box.hidden) { chat.fit(); // on wide screens the chat opens where the button is; on phones it fills the width as before
      const s = chat.box.style, wide = place && window.innerWidth > 760, w = chat.box.offsetWidth, h = chat.box.offsetHeight, up = GAP + (parseFloat(s.getPropertyValue("--zvb-head")) || 0); // below the website header
      const at = wide ? { left: GAP + place.x * (root.clientWidth - w - 2 * GAP) + "px", top: up + place.y * Math.max(0, window.innerHeight - h - GAP - up) + "px", right: "auto", bottom: "auto" } : { left: "", top: "", right: "", bottom: "" };
      Object.assign(s, at);
    }
  };
  if (!home) {
  b.addEventListener("pointerdown", (e) => { moved = false; if (e.button || !e.isPrimary) return; const r = b.getBoundingClientRect(); from = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top }; b.setPointerCapture(e.pointerId); });
  b.addEventListener("pointermove", (e) => {
    if (!from || e.pointerId !== from.id) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (!moved) { if (Math.hypot(dx, dy) < 8) return; moved = true; b.classList.add("zvb-drag"); } // a small shake is still a tap
    const r = room(), share = (v, max) => Math.min(1, Math.max(0, (v - GAP) / max));
    place = { x: share(from.left + dx, r.x), y: share(from.top + dy, r.y) }; put();
  });
  const drop = (e) => { if (!from || e.pointerId !== from.id) return; from = null; b.classList.remove("zvb-drag"); if (moved) try { localStorage.setItem(KEY, JSON.stringify(place)); } catch (x) {} };
  b.addEventListener("pointerup", drop); b.addEventListener("pointercancel", drop);
  }
  put(); addEventListener("resize", put); const follow = () => { if (chat && !chat.box.hidden) put(); }, head = document.getElementById("site-header"); // the header changes its height while scrolling
  addEventListener("scroll", follow, { passive: true }); if (head) new ResizeObserver(follow).observe(head); addEventListener("load", put); document.fonts?.ready.then(put);

  const js = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src + V; s.onload = ok; s.onerror = no; document.head.append(s); });
  const load = async () => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/assets/css/assistant.css" + V;
    const styled = new Promise((ok, no) => { css.onload = ok; css.onerror = no; }); document.head.append(css);
    const [rules] = await Promise.all([fetch("/assets/js/assistant-safety.json" + V).then((r) => r.json()), js("/assets/js/assistant-core.js"), js("/assets/js/assistant.js"), styled]);
    return ZvChat.create({ face, engine: "gemini", lang: en ? "en" : "ar", rules, phone: SITE.phone, phoneText: SITE.phoneDisplay, wa: SITE.whatsapp, opener: home ? { focus: () => b.focus({ preventScroll: true }) } : b, onclose: () => { b.hidden = false; put(); }, ask, vote });
  };
  const ask = async (q, history, website) => {
    const r = await fetch("/api/assistant.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, history, website, lang: en ? "en" : "ar" }), signal: AbortSignal.timeout(32000) });
    const d = await r.json(); if (!d.ok) throw new Error(d.error); return d;
  };
  const vote = (id, yes) => fetch("/api/assistant.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, vote: yes }) }).catch(() => {});
  b.addEventListener("click", async (e) => {
    if (moved && e.detail) { moved = false; return; } // the end of a drag, not a tap
    b.disabled = true;
    try { chat ??= await load(); b.hidden = !home; chat.show(true); put(); }
    catch (e) { location.href = "https://wa.me/" + SITE.whatsapp; } // files did not load: WhatsApp instead
    b.disabled = false;
  });
})();
