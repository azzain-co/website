// Central article system for azzain.co (policy: docs/ARTICLE-SEO-STANDARD.md, sections 7 and 19).
// Reads data/articles.json and writes static HTML cards (no browser JavaScript). Each article shows on:
//   1) the main service hub, its most relevant sub-service (mandatory), related sub-services
//      and the matching city pages: «مقالات ذات صلة بـ…» section after the service content and
//      before the FAQ (or before the final CTA);
//   2) the homepage (featured first, then newest);
//   3) the /articles archive, grouped by category.
// It also checks each article: one self-referencing canonical, and contextual links in the
// article body back to its hub and its primary sub-service.
// Usage:
//   node .github/scripts/build-articles.mjs          write the pages
//   node .github/scripts/build-articles.mjs --check  fail if any page is out of date (CI)
//   node .github/scripts/build-articles.mjs --en-view  print {file: html}: the Arabic pages as the
//     English builder must see them, without Arabic-only articles ("langs": ["ar"]). Writes nothing.
// No dependencies, Node 20+.
import fs from "fs";
import path from "path";

const root = process.cwd();
const CHECK = process.argv.includes("--check");
const EN_VIEW = process.argv.includes("--en-view");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f));
const errors = [];
const fail = (m) => errors.push(m);

const reg = JSON.parse(read("data/articles.json"));
const { categories = {}, pages: services = {}, cityPages = {}, home = null, articles = [], author = null } = reg;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const arDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// ---- validate the registry
const slugs = new Set();
for (const a of articles) {
  const id = a.slug || "(no slug)";
  if (!/^[a-z0-9-]+$/.test(a.slug || "")) fail(`article ${id}: slug must be lowercase latin letters, digits and dashes`);
  if (slugs.has(a.slug)) fail(`article ${id}: duplicate slug`);
  slugs.add(a.slug);
  for (const k of ["title", "excerpt", "category", "published", "updated"]) if (!a[k]) fail(`article ${id}: missing "${k}"`);
  if (a.published && !DATE.test(a.published)) fail(`article ${id}: published must be YYYY-MM-DD`);
  if (a.updated && !DATE.test(a.updated)) fail(`article ${id}: updated must be YYYY-MM-DD`);
  if (a.category && !categories[a.category]) fail(`article ${id}: unknown category "${a.category}"`);
  if (!exists(`pages/articles/${a.slug}.html`)) fail(`article ${id}: pages/articles/${a.slug}.html does not exist`);
  if (!a.hub || !services[a.hub]) fail(`article ${id}: "hub" must be a main service in "pages"`);
  if (!a.primary || !services[a.primary]) fail(`article ${id}: "primary" (most relevant sub-service) is required and must be in "pages"`);
  else if (a.hub && !a.primary.startsWith(a.hub + "/")) fail(`article ${id}: primary "${a.primary}" is not a sub-service of hub "${a.hub}"`);
  for (const s of a.related || []) if (!services[s]) fail(`article ${id}: unknown related page "${s}" (add it to "pages")`);
  for (const c of a.cities || []) {
    const cp = (cityPages[a.hub] || {})[c];
    if (cp && !services[cp]) fail(`article ${id}: city page "${cp}" is not in "pages"`);
  }
  // pages the card must appear on (hierarchy: hub > primary sub-service > related > city)
  a.services = [...new Set([a.hub, a.primary, ...(a.related || []), ...(a.cities || []).map((c) => (cityPages[a.hub] || {})[c]).filter(Boolean)])].filter((k) => services[k]);
  // article page: one self-referencing canonical + contextual links back to hub and primary
  if (a.slug && exists(`pages/articles/${a.slug}.html`)) {
    const page = read(`pages/articles/${a.slug}.html`);
    const canon = [...page.matchAll(/<link[^>]+rel=["']canonical["'][^>]*>/gi)];
    if (canon.length !== 1 || !canon[0][0].includes(`href="https://azzain.co/articles/${a.slug}"`)) fail(`article ${id}: needs exactly one canonical https://azzain.co/articles/${a.slug}`);
    const body = (page.match(/<main[\s\S]*?<\/main>/) || [""])[0];
    for (const k of [a.hub, a.primary]) if (k && !new RegExp(`href="/?services/${k}["#?]`).test(body)) fail(`article ${id}: the article body has no contextual link to services/${k}`);
  }
  // "langs": ["ar"] = no English version: the page must not announce one, and English pages never list it
  a.arOnly = Array.isArray(a.langs) && !a.langs.includes("en");
  if (a.langs !== undefined && !(Array.isArray(a.langs) && a.langs.includes("ar") && a.langs.every((l) => l === "ar" || l === "en"))) fail(`article ${id}: "langs" must be ["ar"] or ["ar", "en"]`);
  if (a.slug && exists(`pages/articles/${a.slug}.html`)) {
    const enPage = exists(`en/pages/articles/${a.slug}.html`);
    if (a.arOnly && enPage) fail(`article ${id}: marked Arabic only but en/pages/articles/${a.slug}.html exists`);
    if (!a.arOnly && !enPage) fail(`article ${id}: English page is missing (or set "langs": ["ar"])`);
    if (a.arOnly && /<link[^>]+hreflang=|\/en\/articles\/[a-z0-9]/.test(read(`pages/articles/${a.slug}.html`))) fail(`article ${id}: Arabic only, so its page must not carry hreflang or link to an English copy`);
  }
  if (a.author_role !== undefined && !["author", "editor"].includes(a.author_role)) fail(`article ${id}: "author_role" must be "author" (wrote it) or "editor" (approved it)`);
  const im = a.image || {};
  if (!im.src || !im.width || !im.height || !im.alt || !Array.isArray(im.widths) || !im.widths.length) fail(`article ${id}: image needs src, widths, width, height, alt`);
  else for (const w of im.widths) if (!exists(`${im.src}-${w}.webp`)) fail(`article ${id}: missing image ${im.src}-${w}.webp`);
}
// every article page must be in the registry (no orphan articles)
for (const f of fs.readdirSync(path.join(root, "pages/articles"))) {
  if (f.endsWith(".html") && f !== "index.html" && !slugs.has(f.slice(0, -5))) fail(`pages/articles/${f} is not in data/articles.json (orphan article)`);
}
for (const [key, s] of Object.entries(services)) {
  if (!s.file || !exists(s.file)) fail(`service ${key}: file not found (${s.file})`);
  if (!s.name) fail(`service ${key}: missing "name"`);
  if (s.limit !== undefined && !(Number.isInteger(s.limit) && s.limit > 0)) fail(`service ${key}: "limit" must be a positive integer`);
  for (const f of s.focus || []) if (!services[f]) fail(`service ${key}: unknown focus page "${f}"`);
  if (s.all && (!s.all.href || !s.all.label)) fail(`service ${key}: "all" needs href and label`);
  if (s.limit && !s.all) fail(`service ${key}: a page with "limit" needs an "all" link so every article stays reachable`);
}
if (!author || ["name", "role", "org", "page"].some((k) => !author[k])) fail('data/articles.json: "author" needs name, role, org and page');
else if (!exists(`${author.page}.html`)) fail(`author page ${author.page}.html does not exist`);
if (errors.length) done();

// newest first; same date keeps the registry order
const sorted = articles.filter((a) => !(EN_VIEW && a.arOnly)).sort((a, b) => b.published.localeCompare(a.published));

const img = (a) => {
  const im = a.image;
  const v = im.version ? `?v=${im.version}` : "";
  const first = `${im.src}-${im.widths[0]}.webp${v}`;
  const srcset = im.widths.map((w) => `${im.src}-${w}.webp${v} ${w}w`).join(", ");
  return `<img src="${esc(first)}" srcset="${esc(srcset)}" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 360px" width="${im.width}" height="${im.height}" alt="${esc(im.alt)}" loading="lazy" decoding="async">`;
};

// ---- contact box (docs/ARTICLE-SEO-STANDARD.md, section 20): one component for article cards
// (compact), article pages and service pages (zc-lg). Two direct links, no menu and no JavaScript.
// The phone number and links come from the site's own data file, so there is one source for them.
const site = (k) => (read("assets/js/data.js").match(new RegExp(`^\\s*${k}: "([^"]+)"`, "m")) || [])[1] || (fail(`assets/js/data.js: "${k}" not found`), "");
const PHONE = site("phone"), PHONE_TEXT = site("phoneDisplay"), WA = site("whatsapp");
const contactBox = (large, text) =>
  `<div class="zc${large ? " zc-lg" : ""}"><p class="zc-n" dir="ltr">${PHONE_TEXT}</p>` +
  `<div class="zc-b"><a class="zc-wa" href="https://wa.me/${WA}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">واتساب الآن</a>` +
  `<a class="zc-tel" href="tel:${PHONE}">اتصال مباشر</a></div></div>`;
// articles that also target another city leave the city out, so the sentence is never wrong
const service = (a) => services[a.primary].name + ((a.cities || []).join() === "riyadh" ? " بالرياض" : "");
// WhatsApp opens with a ready message, so the first message says what the customer wants. On cards and
// article pages it names the article's service and title (tools/i18n/en_build.py, wa_en, reads this exact
// sentence); on service and city pages it names the page (its H1; box_wa_en does the same in English).
const waText = (a) => `السلام عليكم، أرغب في الاستفسار عن خدمة ${service(a)}، قرأت مقالكم بعنوان: ${a.title}${/[؟!.]$/.test(a.title) ? "" : "."}`;
const pageText = (file, html) => {
  const a = articles.find((x) => file === `pages/articles/${x.slug}.html`);
  if (a) return waText(a);
  const h1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&");
  // without the emoji, the word company, the list of cities («في الرياض والدمام والخبر») and a subtitle after the colon
  const name = h1.replace(/^[^\p{L}\d]+/u, "").replace(/^(?:شركة|مقاول)\s+/, "خدمة ").replace(/\s+(?:في الرياض|بالرياض)\s+و.*$/, "").replace(/\s*:(?!.* في ).*$/, "").trim();
  return file === "pages/articles/index.html" || !name ? "السلام عليكم، أرغب في الاستفسار عن خدمات زينوفا." : `السلام عليكم، أرغب في الاستفسار عن ${name}.`;
};
// The call / WhatsApp buttons of a closing cta-band become the box (the request button stays as it is),
// and boxes already in the page are rewritten, so new pages and a changed number need no manual work.
const BOX = /<div class="zc zc-lg">[\s\S]*?<\/a><\/div><\/div>/g;
const unifyContact = (html, box) => html
  .replace(/(<section class="cta-band"[\s\S]*?)<div class="cta-actions">([\s\S]*?)<\/div>/g, (all, before, inner) => {
    if (before.includes("</section>") || inner.includes('class="zc')) return all;
    const rest = inner.replace(/<a\b[^>]*(?:href="tel:|href="https:\/\/wa\.me\/|data-site="whatsapp")[^>]*>[\s\S]*?<\/a>/g, "");
    return rest === inner ? all : `${before}<div class="cta-actions has-zc">${rest}${box}</div>`;
  })
  .replace(BOX, () => box);

const card = (a, showCat) => {
  const href = `articles/${a.slug}`;
  const cat = showCat && categories[a.category] ? `<span class="art-cat">${esc(categories[a.category].name)}</span>` : "";
  return `<article class="art-card" data-cat="${esc(a.category)}">` +
    `<a class="art-media" href="${href}" tabindex="-1" aria-hidden="true">${img(a)}</a>` +
    `<div class="art-body">${cat}<h3><a href="${href}">${esc(a.title)}</a></h3>` +
    `<p>${esc(a.excerpt)}</p>${contactBox(false, waText(a))}` +
    `<div class="art-foot"><time datetime="${a.published}">${arDate(a.published)}</time>` +
    `<a class="art-more" href="${href}" aria-label="اقرأ المزيد: ${esc(a.title)}">اقرأ المزيد <span aria-hidden="true">←</span></a></div>` +
    `</div></article>`;
};

// the homepage closing band has no call button, so it keeps its own buttons
const writes = new Map();
const put = (file, html) => { const out = home && file === home.file ? html : unifyContact(html, contactBox(true, pageText(file, html))); if (read(file) !== out) writes.set(file, out); else writes.delete(file); };

// ---- 0) article pages: one contact element after the introduction (before the table of contents,
// else at the end of the first section). The closing call to action is the page's own cta-band.
const ASK = /[ \t]*<!-- article-cta:start[^>]*-->[\s\S]*?<!-- article-cta:end -->\n?/;
for (const a of EN_VIEW ? [] : articles) {
  const file = `pages/articles/${a.slug}.html`;
  let html = read(file);
  const block = `      <!-- article-cta:start (generated by .github/scripts/build-articles.mjs; do not edit by hand) -->
      <aside class="art-ask" data-cat="${esc(a.category)}" data-title="${esc(a.title)}" aria-label="تواصل معنا"><p><strong>تحتاج خدمة ${esc(service(a))}؟</strong> كلّمنا ونرتّب لك معاينة.</p>${contactBox(true, waText(a))}</aside>
      <!-- article-cta:end -->
`;
  if (ASK.test(html)) html = html.replace(ASK, () => block);
  else if (CHECK) { fail(`${file}: contact element after the introduction is missing (run node .github/scripts/build-articles.mjs)`); continue; }
  else {
    const main = html.indexOf("<main"), top = html.indexOf('<section class="section', main);
    const toc = html.slice(top).search(/[ \t]*<nav class="art-toc"/);
    const at = toc >= 0 ? top + toc : top + html.slice(top).search(/[ \t]*<\/div>\s*<\/section>/);
    html = html.slice(0, at) + block + html.slice(at);
  }
  const end = (html.match(/<section class="cta-band"[\s\S]*?<\/section>/) || [""])[0];
  if (!end.includes('href="tel:') || !end.includes('href="https://wa.me/')) fail(`${file}: needs a closing cta-band with call and WhatsApp links`);
  put(file, withAuthor(html, a, file));
}

// ---- author identity (CLAUDE.md, permanent policy, section 3). Name, role and page come from "author" in
// data/articles.json, so the line under the title, the card and the structured data always agree.
// "author_role" of an article: "author" = wrote it, "editor" (default) = approved its publication.
function withAuthor(html, a, file) {
  const full = [author.prefix, author.name].filter(Boolean).join(" "), url = `https://azzain.co/${author.page}`;
  const link = `<a href="/${author.page}" rel="author">${esc(full)}</a>`;
  const line = `<span class="art-by">بواسطة ${link} — ${esc(author.role)} ل${esc(author.org)}</span>`;
  // 1) the line under the title replaces the older forms; two older articles had no such line at all
  const OLD = /<span(?: class="art-by")?>(?:إعداد: <b>زينوفا<\/b>|كتبه: <b>|بواسطة <)(?:(?!<\/span>)[\s\S])*<\/span>/;
  if (OLD.test(html)) html = html.replace(OLD, () => line);
  else html = html.replace(/(<section class="page-banner">[\s\S]*?<\/h1>(?:<p>[\s\S]*?<\/p>)?)(<\/div>)/, (m, before, end) =>
    `${before}<p class="art-meta"><span>نُشر في <time datetime="${a.published}">${arDate(a.published)}</time></span><span>آخر تحديث <time datetime="${a.updated}">${arDate(a.updated)}</time></span>${line}</p>${end}`);
  if (html.split(line).length !== 2) fail(`${file}: the author line must appear exactly once under the title`);
  // 2) the card before the closing call to action
  const role = a.author_role === "author" ? "كاتب هذا المقال." : "اعتمد نشر هذا المقال بصفته المحرر المسؤول.";
  const block = `  <!-- article-author:start (generated by .github/scripts/build-articles.mjs; do not edit by hand) -->
  <section class="art-author" aria-label="كاتب المقال"><div class="container narrow"><div class="art-author-card">
    <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><rect x="9" y="9" width="30" height="30" rx="3" transform="rotate(45 24 24)" fill="none" stroke="#cda557" stroke-width="2.5"/><path d="M18 31V23A6 6 0 0 1 30 23V31M15.5 31H32.5M24 17V14" fill="none" stroke="#cda557" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <div><p class="art-author-name">بواسطة ${link} — ${esc(author.role)} ل${esc(author.org)}</p><p>${role}</p><p class="art-author-note">المقال للتثقيف العام، ولا يُعد استشارة هندسية، ولا يغني عن فحص الحالة في موقعها.</p></div>
  </div></div></section>
  <!-- article-author:end -->
`;
  const CARD = /[ \t]*<!-- article-author:start[^>]*-->[\s\S]*?<!-- article-author:end -->\n?/;
  html = html.replace(CARD, "");
  const cta = html.search(/[ \t]*<section class="cta-band"/);
  if (cta < 0) fail(`${file}: no closing cta-band to place the author card before`);
  else html = html.slice(0, cta) + block + html.slice(cta);
  // 3) styles, in the head so that site.css (cached for a year) does not change
  const css = `  <style id="author-css">.art-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;margin-top:14px;font-size:.9rem;opacity:.85}.art-by a{color:var(--accent);font-weight:700;text-decoration:underline;text-underline-offset:4px}.art-author{padding:36px 0;background:var(--alt)}.section.alt+.art-author{background:none}.art-author-card{display:flex;align-items:center;gap:18px;background:#fff;border:1px solid #cda557;border-radius:14px;padding:18px 22px}.art-author-card svg{flex:none;background:#0b382f;border-radius:12px}.art-author-card p{margin:0}.art-author-name{color:var(--dark);font-weight:700}.art-author-name a{color:inherit;text-decoration:underline;text-decoration-color:#cda557;text-decoration-thickness:2px;text-underline-offset:4px}.art-author-card .art-author-note{font-size:.88rem;opacity:.8}@media (max-width:560px){.art-author-card{align-items:flex-start;padding:16px;gap:14px}.art-author-card svg{width:44px;height:44px}}</style>\n`;
  html = html.replace(/[ \t]*<style id="author-css">[\s\S]*?<\/style>\n?/, "").replace(/<\/head>/, () => `${css}</head>`);
  // 4) structured data: Person as author, the company as publisher (same @id as on the homepage).
  // Google: the name alone goes in "name", the title in honorificPrefix, the job in jobTitle.
  let n = 0;
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (all, src) => {
    let d; try { d = JSON.parse(src); } catch { return all; }
    if (d["@type"] !== "Article") return all;
    n++;
    d.author = { "@type": "Person", "@id": `${url}#person`, name: author.name, ...(author.prefix ? { honorificPrefix: author.prefix } : {}), jobTitle: author.role, url, worksFor: { "@id": "https://azzain.co/#business" } };
    d.publisher = { "@type": "Organization", "@id": "https://azzain.co/#business", name: "زينوفا", url: "https://azzain.co/", logo: { "@type": "ImageObject", url: "https://azzain.co/assets/icons/icon-512.png" } };
    return `<script type="application/ld+json">${JSON.stringify(d)}</script>`;
  });
  if (n !== 1) fail(`${file}: needs exactly one Article structured data block (found ${n})`);
  return html;
}

// ---- 1) related-articles section in hub, sub-service and city pages
const START = "<!-- related-articles:start (generated by .github/scripts/build-articles.mjs from data/articles.json; do not edit by hand) -->";
const END = "<!-- related-articles:end -->";
const BLOCK = /[ \t]*<!-- related-articles:start[^>]*-->[\s\S]*?<!-- related-articles:end -->\n?/;

// make .section / .section alt alternate inside <main> (used only when a new block is inserted)
const realternate = (html) => {
  const m = html.match(/<main[\s\S]*?<\/main>/);
  if (!m) return html;
  let i = 0, startAlt = null;
  const main = m[0].replace(/<section class="section( alt)?((?: [^"]*)?)"/g, (all, alt, rest) => {
    if (startAlt === null) startAlt = !!alt;
    const want = (i++ % 2 === 0) === startAlt;
    return `<section class="section${want ? " alt" : ""}${rest}"`;
  });
  return html.replace(m[0], main);
};

// pages with "limit" (main hub and city pages: 6) show only the most relevant articles:
// featured first, then a primary/related match with the page's "focus" pages, then a
// sub-service not shown yet, then newest. With "variety" (main hub) a sub-service not shown
// yet comes before the focus match, so the hub covers more of its services. The rest stay reachable through the
// "all" link (archive category), the sub-service pages and the homepage archive link.
const pick = (list, svc) => {
  if (!svc.limit || list.length <= svc.limit) return list;
  const focus = new Set(svc.focus || []);
  const score = (a) => (a.featured ? 100 : 0) + (focus.has(a.primary) ? 10 : (a.related || []).some((r) => focus.has(r)) ? 5 : 0);
  const pool = list.map((a, i) => ({ a, i, s: score(a) }));
  const out = [], seen = new Set();
  while (out.length < svc.limit && pool.length) {
    let best = 0;
    for (let j = 1; j < pool.length; j++) {
      const x = pool[j], y = pool[best];
      const key = (z) => {
        const fresh = seen.has(z.a.primary) ? 0 : 1, feat = z.a.featured ? 1 : 0;
        // "variety" (main hub): a new sub-service beats a focus match; otherwise focus comes first
        return svc.variety ? [feat, fresh, z.s, -z.i] : [z.s, fresh, -z.i];
      };
      const kx = key(x), ky = key(y);
      const k = kx.findIndex((v, n) => v !== ky[n]);
      if (k >= 0 && kx[k] > ky[k]) best = j;
    }
    const [{ a }] = pool.splice(best, 1);
    out.push(a); seen.add(a.primary);
  }
  return out;
};

for (const [key, svc] of Object.entries(services)) {
  const full = sorted.filter((a) => a.services.includes(key));
  const list = pick(full, svc);
  let html = read(svc.file);
  const had = BLOCK.test(html);
  if (!list.length) { if (had) put(svc.file, realternate(html.replace(new RegExp(BLOCK.source + "\\n?"), ""))); continue; }
  const prevAlt = (() => {
    // background of the block = opposite of the section before it
    const before = had ? html.slice(0, html.search(BLOCK)) : null;
    const src = before ?? html;
    const all = [...src.matchAll(/<section class="section( alt)?[ "]/g)];
    return all.length ? !!all[all.length - 1][1] : false;
  })();
  const intro = svc.intro ? `\n      <p class="art-lead">${esc(svc.intro)}</p>` : "";
  const title = `<h2 id="related-articles-title">مقالات ذات صلة ب${esc(svc.name)}</h2>`;
  // a clear link to every article of the section whenever some cards are left out
  const head = title;
  // the button count is what the visitor finds behind the link: the whole archive category
  const cat = svc.all && (svc.all.href.match(/#cat-(.+)$/) || [])[1];
  const total = cat ? sorted.filter((a) => a.category === cat).length : full.length;
  const more = svc.all && full.length > list.length
    ? `\n      <div class="cta-actions" style="margin-top:28px"><a class="btn" href="${esc(svc.all.href)}">${esc(svc.all.label)} (${total}) ←</a></div>`
    : "";
  const block =
`  ${START}
  <section class="section${prevAlt ? "" : " alt"} art-related" id="related-articles" aria-labelledby="related-articles-title">
    <div class="container">
      ${head}${intro}
      <div class="art-cards">${list.map((a) => card(a, false)).join("")}</div>${more}
    </div>
  </section>
  ${END}
`;
  if (had) {
    html = html.replace(BLOCK, block);
  } else {
    // insert before the FAQ section, else before the final CTA band
    const faq = html.search(/[ \t]*<section[^>]*>\s*<div[^>]*>\s*<h2>أسئلة شائعة<\/h2>/);
    const cta = html.search(/[ \t]*<section class="cta-band"/);
    const at = faq >= 0 ? faq : cta;
    if (at < 0) { fail(`${svc.file}: no FAQ or cta-band section to insert the related articles before`); continue; }
    if (CHECK) { fail(`${svc.file}: related articles section missing (run node .github/scripts/build-articles.mjs)`); continue; }
    html = realternate(html.slice(0, at) + block + "\n" + html.slice(at));
  }
  put(svc.file, html);
}

// ---- 2) homepage: featured first, then newest
const H_START = "<!-- home-articles:start (generated by .github/scripts/build-articles.mjs from data/articles.json; do not edit by hand) -->";
const H_END = "<!-- home-articles:end -->";
const H_BLOCK = /[ \t]*<!-- home-articles:start[^>]*-->[\s\S]*?<!-- home-articles:end -->\n?/;
if (home) {
  let html = read(home.file);
  const list = [...sorted].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, home.limit || 3);
  const block = `  ${H_START}
  <section class="section art-home" id="latest-articles" aria-labelledby="latest-articles-title" data-perf-section="articles">
    <div class="container">
      <div class="section-head"><h2 id="latest-articles-title">${esc(home.title)}</h2><a href="articles" class="more">كل المقالات ←</a></div>
      <div class="art-cards">${list.map((a) => card(a, true)).join("")}</div>
    </div>
  </section>
  ${H_END}
`;
  if (H_BLOCK.test(html)) put(home.file, html.replace(H_BLOCK, block));
  else fail(`${home.file}: home-articles markers missing`);
}

// ---- 3) /articles archive
const ARCH = "pages/articles/index.html";
const A_START = "<!-- articles-archive:start (generated by .github/scripts/build-articles.mjs from data/articles.json; do not edit by hand) -->";
const A_END = "<!-- articles-archive:end -->";
const A_BLOCK = /[ \t]*<!-- articles-archive:start[^>]*-->[\s\S]*?<!-- articles-archive:end -->\n?/;
{
  let html = read(ARCH);
  const used = Object.keys(categories).filter((c) => sorted.some((a) => a.category === c));
  const nav = used.length > 1
    ? `\n  <nav class="art-filter container" aria-label="تصنيفات المقالات">${used.map((c) => `<a class="chip" href="articles#cat-${c}">${esc(categories[c].name)}</a>`).join("")}</nav>`
    : "";
  const sections = used.map((c, i) => {
    const cat = categories[c];
    const list = sorted.filter((a) => a.category === c);
    const hubs = (cat.hubs || []).map(([label, href]) => `صفحة <a href="${esc(href)}">${esc(label)}</a>`);
    const hub = hubs.length ? `\n      <p class="art-hub">ولمعرفة خدماتنا، راجع ${hubs.join(" و")}.</p>` : "";
    return `
  <section class="section${i % 2 ? " alt" : ""}" id="cat-${c}">
    <div class="container">
      <h2>${esc(cat.name)}</h2>
      <div class="art-cards">${list.map((a) => card(a, false)).join("")}</div>${hub}
    </div>
  </section>`;
  }).join("\n");
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "مقالات زينوفا",
    "itemListElement": sorted.map((a, i) => ({ "@type": "ListItem", "position": i + 1, "url": `https://azzain.co/articles/${a.slug}`, "name": a.title })),
  };
  const block = `  ${A_START}${nav}${sections}
  <script type="application/ld+json">${JSON.stringify(itemList)}</script>
  ${A_END}
`;
  if (A_BLOCK.test(html)) html = html.replace(A_BLOCK, block);
  else fail(`${ARCH}: archive markers missing`);
  put(ARCH, html);
}

// ---- 4) contact box on every service and city page, linked to articles or not
const htmlIn = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? htmlIn(`${dir}/${e.name}`) : e.name.endsWith(".html") ? [`${dir}/${e.name}`] : []);
// (leak-detection-*.html are old addresses that .htaccess redirects, so they are never shown)
const cityFiles = fs.readdirSync(root).filter((f) => /^(electrical|painting|maintenance-contracts)-[a-z]+\.html$/.test(f));
for (const f of [...htmlIn("pages"), ...cityFiles]) put(f, writes.get(f) ?? read(f));

if (EN_VIEW) {
  if (errors.length) done();
  fs.writeSync(1, JSON.stringify(Object.fromEntries(writes)));
  process.exit(0);
}
if (CHECK) {
  for (const [f] of writes) fail(`${f} is out of date with data/articles.json or the contact box (run node .github/scripts/build-articles.mjs)`);
} else {
  for (const [f, h] of writes) { fs.writeFileSync(path.join(root, f), h); console.log(`updated ${f}`); }
}
done();

function done() {
  if (errors.length) {
    console.error(`✗ ${errors.length} problem(s):\n- ` + errors.join("\n- "));
    process.exit(1);
  }
  console.log(`✓ articles: ${articles.length} in registry, ${Object.keys(services).length} linked service pages${CHECK ? " (up to date)" : ""}`);
  process.exit(0);
}
