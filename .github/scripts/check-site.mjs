// Checks run on every pull request into main (no dependencies, Node 20+).
// 1) Staging-only settings (password protection, noindex header) never reach the live site.
// 2) robots.txt and sitemap.xml stay valid, and noindex is only on the private pages.
// 3) Every internal link, image and file referenced by a page exists.
import fs from "fs";
import path from "path";
import { checkHomeStyles } from "./build-home-css.mjs";
import { checkHomeMain } from "./build-home-main.mjs";

const root = process.cwd();
const errors = [];
const fail = (msg) => errors.push(msg);
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f)) && fs.statSync(path.join(root, f)).isFile();

// ---- 1) staging settings must not be in the production .htaccess
const htaccess = read(".htaccess");
for (const bad of [/AuthType/i, /AuthUserFile/i, /AuthName/i, /Require\s+valid-user/i, /X-Robots-Tag/i]) {
  if (bad.test(htaccess)) fail(`.htaccess contains a staging-only setting (${bad.source}). Remove it before merging into main.`);
}

// ---- 2) robots.txt / noindex / sitemap
const robots = read("robots.txt");
if (/^\s*Disallow:\s*\/\s*$/im.test(robots)) fail("robots.txt blocks the whole site (Disallow: /).");
if (!/^Sitemap:\s*https:\/\/azzain\.co\/sitemap\.xml\s*$/im.test(robots)) fail("robots.txt lost its Sitemap line.");

const PRIVATE_NOINDEX = new Set(["account.html", "admin.html", "login.html", "offline.html", "reset.html", "en/account.html", "en/login.html", "en/offline.html", "en/reset.html"]);
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
  const rel = dir ? `${dir}/${e.name}` : e.name;
  if (e.isDirectory()) return [".git", ".github", "node_modules", "api", "_private"].includes(e.name) ? [] : walk(rel);
  return rel.endsWith(".html") ? [rel] : [];
});
const pages = walk("");
for (const p of pages) {
  const html = read(p);
  if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html) && !PRIVATE_NOINDEX.has(p)) fail(`${p} has a noindex meta tag.`);
}

// clean URLs served by .htaccess
const resolve = (u) => {
  u = decodeURIComponent(u.replace(/^\//, ""));
  const art = u.match(/^(en\/)?articles(?:\/([a-z-]+))?\/?$/);
  if (art) return [`${art[1] || ""}pages/articles/${art[2] || "index"}.html`];
  if (u === "" || u.endsWith("/")) return [u + "index.html"];
  const m = u.match(/^(en\/)?services\/(water-leak-detection|insulation|plumbing|marble-ceramic|electrical|pools|pest-control|furniture-moving|painting|renovation)(?:\/([a-z-]+))?\/?$/);
  if (m) return [`${m[1] || ""}pages/${m[2]}/${m[3] || "index"}.html`];
  if (/^(en\/)?services\.html$/.test(u) || /^leak-detection-[a-z]+(\.html)?$/.test(u)) return null; // 301 redirects in .htaccess
  if (/^(en\/)?[a-z0-9-]+$/.test(u)) return [`${u}.html`];
  return [u];
};

const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>https:\/\/azzain\.co\/([^<]*)<\/loc>/g)].map((m) => m[1]);
if (locs.length < 10) fail(`sitemap.xml has only ${locs.length} URLs.`);
for (const l of locs) {
  if (l.endsWith(".html")) fail(`sitemap.xml lists an address with .html: /${l}`);
  const r = resolve(l);
  if (r === null) fail(`sitemap.xml lists a redirect: /${l}`);
  else if (!exists(r[0])) fail(`sitemap.xml lists a missing page: /${l}`);
  else if (PRIVATE_NOINDEX.has(r[0])) fail(`sitemap.xml lists a private page: /${l}`);
}

// ---- 3) internal links and assets
const SKIP = /^(https?:|mailto:|tel:|javascript:|data:|#|\/\/|\{|\$)/i;
for (const p of pages) {
  const html = read(p);
  for (const m of html.matchAll(/https:\/\/azzain\.co\/[^"'<\s]*\.html/g)) fail(`${p} uses an address with .html: ${m[0]}`);
  const base = (html.match(/<base\s+href=["']([^"']+)["']/i) || [])[1];
  const dir = base && base.startsWith("/") ? base.slice(1) : path.posix.dirname(p) === "." ? "" : path.posix.dirname(p) + "/";
  const refs = new Set();
  for (const m of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/gi)) refs.add(m[1]);
  for (const m of html.matchAll(/\ssrcset=["']([^"']+)["']/gi)) m[1].split(",").forEach((s) => refs.add(s.trim().split(/\s+/)[0]));
  for (let ref of refs) {
    if (!ref || SKIP.test(ref)) continue;
    ref = ref.split("#")[0].split("?")[0];
    if (!ref) continue;
    if (ref.endsWith(".html")) fail(`${p} links to an address with .html (use the clean one): ${ref}`);
    const target = ref.startsWith("/") ? ref : path.posix.normalize(dir + ref);
    const r = resolve(target);
    if (r && !exists(r[0])) fail(`${p} links to a missing file: ${ref}`);
  }
}

// ---- every page loads the same ?v= of an asset. Assets are cached for a year, so a page left on
// an old ?v= keeps running the old file for returning visitors after the file changes.
const seen = new Map();
for (const f of fs.readdirSync(root, { recursive: true }).map(String).filter((x) => x.endsWith(".html") && !x.includes("node_modules"))) {
  for (const m of fs.readFileSync(path.join(root, f), "utf8").matchAll(/assets\/((?:js|css)\/[\w.-]+)\?v=(\w+)/g)) {
    if (!seen.has(m[1])) seen.set(m[1], new Map());
    if (!seen.get(m[1]).has(m[2])) seen.get(m[1]).set(m[2], f);
  }
}
for (const [asset, v] of seen) if (v.size > 1) fail(`${asset}: different ?v= between pages (${[...v].map(([n, f]) => `${n} in ${f}`).join(", ")})`);

// ---- the assistant button is on every page except the admin dashboard and the offline page
for (const f of fs.readdirSync(root, { recursive: true }).map((x) => String(x).replaceAll("\\", "/")).filter((x) => x.endsWith(".html") && !x.includes("node_modules"))) {
  if (/^(en\/)?(admin|offline)\.html$/.test(f)) continue;
  if ((fs.readFileSync(path.join(root, f), "utf8").match(/assets\/js\/assistant-open\.js\?v=/g) || []).length !== 1) fail(`${f}: needs the assistant-open.js script once, after extras.js`);
}

// ---- 4) the inline homepage stylesheet must match the shared source
for (const issue of checkHomeStyles()) fail(issue);
for (const issue of checkHomeMain()) fail(issue);

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log(`✓ ${pages.length} pages, ${locs.length} sitemap URLs: no staging settings, no broken links or missing files.`);
