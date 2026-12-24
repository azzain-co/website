// The home pages have a complete prerendered header, footer, services and cards.
// Reuse the common interactions and lazy image loader, without building unused
// menu/section HTML and forms on startup. Other pages continue to use main.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const output = path.join(root, "assets/js/home-main.js");
function part(source, start, end) {
  const a = source.indexOf(start), b = end === null ? source.length : source.indexOf(end, a + start.length);
  if (a < 0 || b < 0 || source.indexOf(start, a + start.length) >= 0) throw new Error("main.js markers changed: " + start);
  return source.slice(a, b);
}
export function homeMainSource() {
  const source = fs.readFileSync(path.join(root, "assets/js/main.js"), "utf8");
  return "/* Generated from main.js by .github/scripts/build-home-main.mjs — do not edit. */\n(function () {\n" +
    part(source, "  const wa = (msg)", "  const esc = ") +
    part(source, '  document.querySelectorAll("[data-year]")', "  /* المحتوى المكتوب جاهز") +
    part(source, "  const show = (img)", '  const featured = document.getElementById("projects-featured")') +
    part(source, "  /* PWA: تسجيل الـ service worker", null);
}
export function checkHomeMain({write = false} = {}) {
  const bundles = [[output, homeMainSource()]];
  const errors = [];
  for (const [name, expected] of bundles) {
    if (write) fs.writeFileSync(name, expected);
    const actual = fs.existsSync(name) ? fs.readFileSync(name, "utf8") : "";
    if (actual !== expected) errors.push(path.basename(name) + " is out of date; run node .github/scripts/build-home-main.mjs");
  }
  for (const page of ["index.html", "en/index.html"]) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    if (!/<header\b[^>]*id="site-header"[^>]*>[\s\S]*?<nav\b/.test(html) ||
        !/<footer\b[^>]*id="site-footer"[^>]*>[\s\S]*?<div class="footer-body"/.test(html) ||
        !/<ul\b[^>]*id="stats"[^>]*>\s*<li/.test(html) ||
        !/<div\b[^>]*id="services-grid"[^>]*>\s*<article/.test(html)) {
      errors.push(page + ": the lean homepage bundles require prerendered header, footer, stats and services");
    }
    if (/\bid="(?:projects-featured|projects-related|projects-all|project-filters|services-full|city-links|quote-form|calc-form|contract-form|visit-form|before-after)"/.test(html.split("<body")[1] || "")) {
      errors.push(page + ": new runtime-rendered feature requires updating the homepage bundle");
    }
    if (!/src="(?:\.\.\/)?assets\/js\/home-main\.js\?v=/.test(html) ||
        !/src="(?:\.\.\/)?assets\/js\/features\.js\?v=/.test(html) ||
        /src="(?:\.\.\/)?assets\/js\/(?:main|city-pages)\.js\?v=/.test(html)) {
      errors.push(page + ": incorrect homepage bundle references");
    }
  }
  return errors;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = checkHomeMain({write: !process.argv.includes("--check")});
  if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
  else console.log("✓ generated homepage main script in sync");
}
