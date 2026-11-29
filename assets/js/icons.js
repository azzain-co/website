/* أيقونات SVG موحدة بدل الإيموجي (بتاخد لون الباليتة).
   أي إيموجي في .ico أو .tool span أو عناوين كروت التواصل بيتبدل تلقائيًا لو ليه أيقونة هنا */
const ICONS = (() => {
  const P = {
    drop: '<path d="M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    roller: '<rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-8v3"/><rect x="10" y="14" width="4" height="7" rx="1"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    calc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="4" rx=".5"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3" rx="1"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',
    hotel: '<path d="M3 20V6M21 20v-6a3 3 0 0 0-3-3h-7v6M3 17h18"/><circle cx="7" cy="12" r="2"/>',
    factory: '<path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17z"/><path d="M7 17h2M12 17h2"/>',
    crane: '<path d="M6 21V3l14 4H6M6 7l-3 2M17 7v5"/><path d="M15 12h4v3h-4z"/><path d="M3 21h8"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    eye: '<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>',
    handshake: '<path d="m11 17 2 2a1.4 1.4 0 0 0 2-2M13 15l2.5 2.5a1.4 1.4 0 0 0 2-2L14 12"/><path d="m3 11 5-5 4 2 2-1 7 5-3 3M3 11l7 7a1.4 1.4 0 0 0 2-2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-6"/><path d="M4 18h16"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
    ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1" transform="rotate(-30 12 12)"/><path d="m7 13.5 1 1.8M10 11.8l1.5 2.6M13 10l1 1.8M16 8.3l1.5 2.6"/>',
    plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    spray: '<rect x="7" y="9" width="8" height="12" rx="1.5"/><path d="M9 9V6h4v3M13 6h2l2-2M18 7h.01M20 5h.01M20 9h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    ladder: '<path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
    siren: '<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 2v2M4 6l1.5 1.5M20 6l-1.5 1.5"/>',
    hardhat: '<path d="M3 17h18v2H3zM5 17v-3a7 7 0 0 1 14 0v3M10 7V5h4v2M12 7v5"/>'
  };
  const map = { "💧": "drop", "⚡": "bolt", "🎨": "roller", "🔧": "wrench", "🛡️": "shield", "🛡": "shield", "🏢": "building", "🧮": "calc", "📅": "calendar", "📋": "clipboard", "📄": "file",
    "🏨": "hotel", "🏭": "factory", "🏗️": "crane", "🏗": "crane", "📞": "phone", "💬": "chat", "✉️": "mail", "✉": "mail", "📍": "pin", "🕘": "clock", "🔎": "search", "🎯": "target", "👁️": "eye", "👁": "eye",
    "🤝": "handshake", "⭐": "star", "🎧": "headphones", "🌡️": "thermo", "🌡": "thermo", "📟": "gauge", "🔬": "flask", "📏": "ruler", "🔌": "plug", "🧭": "compass", "🧱": "layers", "🪜": "ladder",
    "🗓️": "calendar", "🗓": "calendar", "📝": "note", "🚨": "siren", "👷": "hardhat" };
  const svg = (name) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  const swap = (el) => {
    const t = el.textContent.trim();
    const k = keys.find((e) => t.startsWith(e));
    if (!k) return;
    if (t === k) { el.innerHTML = svg(map[k]); el.classList.add("has-svg"); }
    else { el.innerHTML = svg(map[k]) + el.innerHTML.replace(k, "").trim(); el.classList.add("has-svg-inline"); }
  };
  const run = () => document.querySelectorAll(".ico, .tool > span, .contact-info h3, .service-row h2, .page-banner h1").forEach(swap);
  return { run, svg };
})();
