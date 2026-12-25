// Keep the complete, render-critical homepage style in sync with site.css.
// The homepage uses the same rules and source order as all other pages. No async
// stylesheet switch, new JS, or missing styles on slow connections / JS disabled.
// Run after updating assets/css/site.css, then regenerate English pages as usual.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pages = ["index.html", "en/index.html"];
const generated = /<style id="site-css">[\s\S]*?<\/style>/g;

export function inlineHomeStyle() {
  const css = fs.readFileSync(path.join(root, "assets/css/site.css"), "utf8");
  // An import would bring a render-blocking request back. A closing style tag is
  // unsafe to embed as HTML raw text. Fail closed rather than silently changing CSS.
  if (/@import\b|@charset\b|<\/style\b/i.test(css)) {
    throw new Error("site.css contains an import, charset, or closing style tag incompatible with inlining");
  }
  // Resolve relative font/image URLs against the external CSS file, not the page.
  // Preserve data URLs, root-relative URLs, fragments and URLs with a scheme.
  const adjusted = css.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"'\s)]+))\s*\)/gi,
    (raw, dq, sq, bare) => {
      const value = dq ?? sq ?? bare;
      if (!value || /^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(value)) return raw;
      const url = new URL(value, "https://azzain.co/assets/css/site.css");
      return 'url("' + url.pathname + url.search + url.hash + '")';
    }).trim();
  return '<style id="site-css">' + adjusted + '</style>';
}

export function checkHomeStyles({ write = false } = {}) {
  const expected = inlineHomeStyle();
  const errors = [];
  for (const page of pages) {
    const file = path.join(root, page);
    const html = fs.readFileSync(file, "utf8");
    const matches = [...html.matchAll(generated)];
    if (matches.length !== 1) {
      errors.push(page + ": expected exactly one generated site-css style");
      continue;
    }
    if (/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'][^"']*assets\/css\/site\.css(?:\?[^"']*)?["']/i.test(html)) {
      errors.push(page + ": external site.css would reintroduce render blocking");
    }
    if (matches[0][0] !== expected) {
      if (write) fs.writeFileSync(file, html.replace(generated, () => expected));
      else errors.push(page + ": generated CSS out of date; run node .github/scripts/build-home-css.mjs");
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = checkHomeStyles({ write: !process.argv.includes("--check") });
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else console.log("✓ homepage inline CSS matches site.css (Arabic and English)");
}
