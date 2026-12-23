/* Security checks for every PR (docs/SECURITY-STANDARD.md). No dependencies.
   Fails the PR when: a page has an inline script whose hash is not in the CSP, an inline event handler,
   a script from another site, an image/font/style host outside the CSP; a secret-looking value is committed;
   the security headers or blocking rules are missing from .htaccess; or JS blocks right-click / F12 / copy. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);

// ---- 1) .htaccess: required headers and blocking rules
const ht = read(".htaccess");
const need = {
  "Strict-Transport-Security": /Header always set Strict-Transport-Security "max-age=\d+/,
  "X-Content-Type-Options": /Header always set X-Content-Type-Options "nosniff"/,
  "X-Frame-Options": /Header always set X-Frame-Options "(SAMEORIGIN|DENY)"/,
  "Referrer-Policy": /Header always set Referrer-Policy /,
  "Permissions-Policy": /Header always set Permissions-Policy /,
  "CSP (Report-Only or enforced)": /Header always set Content-Security-Policy(-Report-Only)? "/,
  "block _private": /RedirectMatch 404 \^\/_private/,
  "block .git": /RedirectMatch 404 \^\/\\\.\(git\|github\)/,
  "no directory listing": /Options -Indexes/,
};
for (const [name, re] of Object.entries(need)) if (!re.test(ht)) fail(`.htaccess: missing ${name}`);
const csp = (ht.match(/Content-Security-Policy(?:-Report-Only)? "([^"]+)"/) || [])[1] || "";
const directive = (d) => ((csp.match(new RegExp(`(?:^|;)\\s*${d}\\s+([^;]+)`)) || [])[1] || "").trim().split(/\s+/);
const scriptSrc = directive("script-src");
const hostsOf = (d) => directive(d).filter((x) => /^https:\/\//.test(x)).map((x) => new URL(x).host);
const allowed = { img: hostsOf("img-src"), font: hostsOf("font-src"), style: hostsOf("style-src") };

// ---- 2) pages: inline scripts, inline handlers, external scripts and hosts
const pages = tracked.filter((f) => f.endsWith(".html"));
for (const f of pages) {
  const s = read(f);
  for (const m of s.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || "", body = m[2];
    if (/type="application\/ld\+json"/i.test(attrs)) continue;
    const src = (attrs.match(/\ssrc="([^"]+)"/) || [])[1];
    if (src) { if (/^(https?:)?\/\//.test(src) && !/^https:\/\/azzain\.co\//.test(src)) fail(`${f}: script from another site (${src})`); continue; }
    const h = `'sha256-${crypto.createHash("sha256").update(body, "utf8").digest("base64")}'`;
    if (!scriptSrc.includes(h)) fail(`${f}: inline <script> not allowed by the CSP. Add ${h} to script-src in .htaccess, or move it to a .js file.`);
  }
  for (const m of s.matchAll(/<[a-z][^>]*\s(on[a-z]+)\s*=\s*["']/gi)) fail(`${f}: inline event handler ${m[1]}= (use addEventListener in a .js file)`);
  if (/href\s*=\s*["']\s*javascript:/i.test(s)) fail(`${f}: javascript: link`);
  for (const m of s.matchAll(/<(img|source)\b[^>]*\s(?:src|srcset)="https:\/\/([^/"]+)/gi))
    if (m[2] !== "azzain.co" && !allowed.img.includes(m[2])) fail(`${f}: image from ${m[2]} is not in the CSP img-src`);
  for (const m of s.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="https:\/\/([^/"]+)/gi))
    if (!allowed.style.includes(m[1])) fail(`${f}: stylesheet from ${m[1]} is not in the CSP style-src`);
}

// ---- 3) no fake protections that hurt users (policy: no right-click / F12 / copy blocking)
for (const f of tracked.filter((x) => x.endsWith(".js"))) {
  const s = read(f);
  if (/addEventListener\(\s*["'](contextmenu|selectstart|copy|dragstart)["']/.test(s) && /preventDefault/.test(s))
    fail(`${f}: blocks right-click / select / copy. Not a real protection and against the security standard.`);
  if (/key(Code)?\s*===?\s*(123|["']F12["'])/.test(s)) fail(`${f}: blocks F12 / DevTools keys.`);
}

// ---- 4) no secrets or private files in Git
const SKIP_FILE = /\.(webp|avif|png|jpe?g|gif|mp4|woff2|ico|pdf)$/i;
const SECRET = [
  [/-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/, "private key"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/\bgithub_pat_[A-Za-z0-9_]{30,}/, "GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "AWS key"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, "Google API key"],
  [/\bsk-(ant-)?[A-Za-z0-9_-]{30,}/, "API secret key"],
  [/\bxox[abpr]-[A-Za-z0-9-]{10,}/, "Slack token"],
  [/['"]db_pass['"]\s*=>\s*['"](?!root['"])[^'"]+['"]/, "database password"],
];
for (const f of tracked) {
  if (/^_private\//.test(f) || /(^|\/)\.env(\.|$)/.test(f) || /\.(sql|sql\.gz|pem|key|p12)$/i.test(f)) fail(`${f}: private file must not be in Git`);
  if (SKIP_FILE.test(f)) continue;
  const s = read(f);
  for (const [re, what] of SECRET) if (re.test(s)) fail(`${f}: looks like a committed ${what}`);
}

if (errors.length) { console.error(errors.map((e) => "✗ " + e).join("\n")); process.exit(1); }
console.log(`✓ security: ${pages.length} pages checked (CSP hashes, no inline handlers, allowed hosts), headers in .htaccess, no secrets in ${tracked.length} files.`);
