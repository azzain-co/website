/* Zainova assistant: checks that run on the visitor's device, before anything is sent. */
"use strict";
window.ZvCore = (() => {
  // Same rules as norm() in assistant.php: one spelling for Arabic letters that people write in different ways.
  const norm = (t) => t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();
  // \b only knows Latin letters, so a word edge is written for Arabic too.
  const B = "(?:(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}]))";
  const hit = (list, t) => (list || []).some((p) => new RegExp(p.replace(/\\b/g, B), "u").test(t));
  const safety = (rules, text) => {
    const t = norm(text);
    for (const k of ["gas", "wet", "electric", "structure"]) if ((hit(rules[k].match, t) || (rules[k].pairs || []).some(([a, b]) => hit([a], t) && hit([b], t))) && !hit(rules[k].not, t)) return k;
    return null;
  };
  // Phone numbers, long digit runs and e-mail addresses never leave the device.
  const mask = (t) => t.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[…]").replace(/\+?[\d٠-٩](?:[\s-]?[\d٠-٩]){6,}/g, "[…]");
  return { norm, safety, mask };
})();
