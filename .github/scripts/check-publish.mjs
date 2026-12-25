// Pre-publish policy check: the part of docs/PUBLISH-CHECKLIST.md that a machine can judge
// (CLAUDE.md, permanent policy: Riyadh first and author identity). Runs on every pull request.
//   node .github/scripts/check-publish.mjs             check
//   node .github/scripts/check-publish.mjs --baseline  drop solved entries from the baseline
// Pages published before the policy that do not meet it yet are listed in publish-baseline.json.
// That list may only get shorter: never add a page to it to make a new page pass.
// There is no keyword-ratio rule on purpose, and pages of other cities are never asked for Riyadh.
// No dependencies, Node 20+.
import fs from "fs";
import path from "path";

const root = process.cwd();
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f));
const BASE = ".github/scripts/publish-baseline.json";
const baseline = new Set(JSON.parse(read(BASE)).known);
const found = new Set(), errors = [], warnings = [];
// "rule" + page is the key; the message explains it
const fail = (page, rule, msg) => { const k = `${page} | ${rule}`; found.add(k); if (!baseline.has(k)) errors.push(`${page}: ${msg}`); };
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

const text = (s) => s.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const first = (re, s) => text((s.match(re) || [])[1] || "");
const RIYADH = /(?:ال|لل)رياض(?!ة|ي)/;
const { articles, author } = JSON.parse(read("data/articles.json"));

const list = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
  const rel = dir ? `${dir}/${e.name}` : e.name;
  if (e.isDirectory()) return dir === "" && !["pages", "en"].includes(e.name) ? [] : list(rel);
  return rel.endsWith(".html") ? [rel] : [];
});
const pages = list("").filter((f) => !/(^|\/)leak-detection-[a-z]+\.html$/.test(f)) // redirected addresses
  .map((f) => ({ f, html: read(f) })).filter((p) => !/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(p.html));
for (const p of pages) {
  p.title = first(/<title>([\s\S]*?)<\/title>/, p.html);
  p.desc = text((p.html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  p.h1s = [...p.html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1]));
  p.main = (p.html.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  p.url = (p.html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || "";
  p.en = p.f.startsWith("en/");
}
const byUrl = new Map(pages.map((p) => [p.url, p]));

// ---- 1) no repeated title, H1 or description within a language
for (const [what, get] of [["title", (p) => p.title], ["h1", (p) => p.h1s[0]], ["description", (p) => p.desc]]) {
  const seen = new Map();
  for (const p of pages) {
    const v = get(p);
    if (!v) { fail(p.f, `${what} missing`, `has no ${what}`); continue; }
    const k = `${p.en}|${v}`;
    if (seen.has(k)) fail(p.f, `${what} repeated`, `same ${what} as ${seen.get(k)}: «${v}»`);
    else seen.set(k, p.f);
  }
}
for (const p of pages) if (p.h1s.length > 1) fail(p.f, "h1 count", `has ${p.h1s.length} H1 headings, needs one`);

// ---- 2) hreflang only to pages that exist and that point back
for (const p of pages) for (const m of p.html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
  const t = byUrl.get(m[2]);
  if (!t) fail(p.f, `hreflang ${m[1]}`, `hreflang ${m[1]} points to a page that does not exist: ${m[2]}`);
  else if (t !== p && !t.html.includes(`href="${p.url}"`)) fail(p.f, `hreflang ${m[1]} back`, `hreflang ${m[1]}: ${t.f} does not point back`);
}

// ---- 3) other cities keep their own target; Riyadh pages name Riyadh
const CITY = { dammam: /دمام/, jeddah: /جدة/, makkah: /مكة/, qassim: /قصيم/, taif: /طائف/, madinah: /المدينة المنورة/, riyadh: RIYADH };
const service = pages.filter((p) => !p.en && !p.f.startsWith("pages/articles/") && (p.f.startsWith("pages/") || /^[a-z-]+-(riyadh|dammam|jeddah|makkah|qassim|taif|madinah)\.html$/.test(p.f)));
const intro = (p) => text(p.main.replace(/<nav\b[\s\S]*?<\/nav>/g, "").replace(/<p class="(?:crumbs|art-meta)">[\s\S]*?<\/p>/g, "").replace(/<!-- article-cta:start[\s\S]*?article-cta:end -->/g, "").replace(/<h1[\s\S]*?<\/h1>/, "")).slice(0, 900);
for (const p of service) {
  const city = (p.f.match(/(?:^|[-/])(riyadh|dammam|jeddah|makkah|qassim|taif|madinah)\.html$/) || [])[1];
  if (city) {
    for (const [what, v] of [["title", p.title], ["H1", p.h1s[0] || ""], ["description", p.desc]]) if (!CITY[city].test(v)) fail(p.f, `city ${what}`, `the page of ${city} does not name its city in the ${what}`);
    if (city !== "riyadh") { if (RIYADH.test(p.title + p.h1s[0])) fail(p.f, "other city", "a page of another city must not target Riyadh in its title or H1"); continue; }
  }
  if (!RIYADH.test(p.desc)) fail(p.f, "riyadh description", "«الرياض» is missing in the description");
  if (!RIYADH.test(intro(p))) fail(p.f, "riyadh intro", "«الرياض» is missing in the introduction");
}

// ---- 4) articles
const STRUCTURAL = /شروخ|تشقق|حديد التسليح|صدأ الحديد|هبوط|أساسات|أعمدة|تدعيم|هدم جدار|إزالة جدار/;
const keywords = new Map();
const byline = `بواسطة ${[author.prefix, author.name].filter(Boolean).join(" ")} — ${author.role} ل${author.org}`;
for (const a of articles) {
  const f = `pages/articles/${a.slug}.html`, p = pages.find((x) => x.f === f);
  if (!p) { fail(f, "indexable", "is missing or noindex"); continue; }
  const cities = a.cities || [], only = cities.join() === "riyadh";
  // Riyadh: articles that target Riyadh alone name it in every main place; shared ones keep a general title
  if (only) for (const [what, v] of [["title", p.title], ["H1", p.h1s[0] || ""], ["description", p.desc]]) if (!RIYADH.test(v)) fail(f, `riyadh ${what}`, `«الرياض» is missing in the ${what}`);
  if (cities.includes("riyadh")) {
    if (!RIYADH.test(intro(p))) fail(f, "riyadh intro", "«الرياض» is missing in the introduction");
    const body = p.main.replace(/<!-- article-(?:cta|author):start[\s\S]*?article-(?:cta|author):end -->/g, "");
    if (only && ![...body.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/g)].some((m) => RIYADH.test(text(m[1])))) fail(f, "riyadh headings", "no subheading names «الرياض»");
    if (only && !/href="\/?(?:services\/[a-z-]+\/riyadh|services\/renovation(?:\/[a-z-]+)?|[a-z-]+-riyadh)["#?]/.test(body)) fail(f, "riyadh link", "no link in the text to a Riyadh service page");
  }
  // one keyword for each article (required for articles published from 2026-12-27)
  if (a.keyword) {
    const k = a.keyword.replace(/\s+/g, " ").trim();
    if (keywords.has(k)) fail(f, "keyword", `same main keyword as ${keywords.get(k)}: «${k}»`); else keywords.set(k, a.slug);
  } else if (a.published >= "2026-12-27") fail(f, "keyword", 'data/articles.json: "keyword" (the main keyword, used by no other article) is required');
  // sensitive structural topics wait for a qualified specialist; approval by the CEO does not replace it
  if (STRUCTURAL.test(`${a.title} ${p.h1s[0]}`) && a.structural !== false && !/^\d{4}-\d{2}-\d{2}$/.test((a.specialist_review || {}).date || "")) fail(f, "specialist", 'structural topic: needs "specialist_review": {"date", "qualification"} in data/articles.json, or "structural": false when the topic is not structural');
  if (a.specialist_review && !a.specialist_review.qualification) fail(f, "specialist qualification", '"specialist_review" needs the "qualification" of the reviewer');
  // author identity and structured data agree with the visible text
  if (!text(p.main).includes(byline)) fail(f, "byline", `the line «${byline}» is not visible`);
  if (!p.main.includes('class="art-author-card"')) fail(f, "author card", "the author card is missing");
  const lds = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { fail(f, "json-ld", "structured data is not valid JSON"); return {}; } });
  const art = lds.filter((d) => d["@type"] === "Article");
  if (art.length !== 1) fail(f, "article data", "needs one Article structured data block");
  else {
    const d = art[0], w = d.author || {};
    if (w["@type"] !== "Person" || w.name !== author.name || (w.honorificPrefix || "") !== (author.prefix || "") || w.jobTitle !== author.role || w.url !== `https://azzain.co/${author.page}`) fail(f, "author data", "Article.author does not match the author in data/articles.json");
    if ((d.publisher || {})["@id"] !== "https://azzain.co/#business") fail(f, "publisher data", "Article.publisher must be the company (https://azzain.co/#business)");
    if (d.datePublished !== a.published || d.dateModified !== a.updated) fail(f, "dates", "dates in the structured data differ from data/articles.json");
  }
  if (!lds.some((d) => d["@type"] === "BreadcrumbList")) fail(f, "breadcrumb data", "BreadcrumbList is missing");
  const seen = text(p.main);
  for (const d of lds.filter((x) => x["@type"] === "FAQPage")) for (const q of d.mainEntity || []) if (!seen.includes(text(q.name || ""))) fail(f, "faq data", `a FAQ question in the structured data is not visible on the page: «${q.name}»`);
  // words that need a person to look at them
  const contract = seen.match(/[^.؟!]{0,40}(?:تعاقد|عقد(?:ًا)?\s|عقود)[^.؟!]{0,30}/);
  if (contract && !/مكتب|هندسي|إيجار|نظام/.test(contract[0])) warn(f, `contract wording, allowed only for pest control or a legal requirement: «${contract[0].trim()}»`);
  if (/الأفضل في|أفضل شركة|أرخص|رقم واحد/.test(seen)) warn(f, "unproven claim («أفضل/أرخص»)");
}
for (const p of pages) if (!p.en && !p.f.startsWith("pages/articles/")) for (const d of p.html.matchAll(/"@type":\s*"(AggregateRating|Review)"/g)) fail(p.f, "review data", `${d[1]} structured data without real reviews`);

// ---- renovation and maintenance only: no page offers demolition or building from scratch.
// Allowed: saying we do not build, official permit information, «كود البناء», «بدون تكسير».
const OFFERS = [
  /(?:مقاول|مقاولو|شركة|خدمة|خدمات|نقدم|ننفذ|ننفّذ|نتولى|نوفر|متخصصون في)\s+(?:أعمال\s+|خدمات\s+|خدمة\s+)?(?:ال)?(?:هدم|بناء)(?![ء-يً]|\s+المستدام)/g,
  /(?:^|[^ء-ي])[وف]?(?:نبني|نهدم|سنبني)(?![ء-ي])/g,
  /(?:^|[^ء-ي])[وبل]?(?:بناء|تشييد|هدم)\s+(?:ال)?(?:فلل|فيلا|فيلتك|منازل|منزلك|بيوت|بيتك|عمائر|مبان|مباني|مبانٍ)(?![ء-ي])/g,
  /(?:بناء|البناء)\s+من\s+الصفر/g,
];
for (const p of pages.filter((x) => !x.en)) {
  const s = `${p.title} . ${p.desc} . ${text(p.main)}`;
  for (const re of OFFERS) for (const m of s.matchAll(re)) {
    const before = s.slice(Math.max(0, m.index - 45), m.index + 1);
    if (/(?:^|[^ء-ي])[وف]?(?:لا|ليس|ليست|دون|بدون|لسنا|رخصة|رخص|تصريح)(?![ء-ي])[^.؟!]*$/.test(before)) continue;
    if (/^[^.؟!]*؟\s*لا[\s.،]/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 80))) continue; // a question answered with «لا»
    fail(p.f, "builds", `text that offers demolition or new building: «${s.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25).trim()}»`);
  }
}

// Technical work in new buildings is confirmed (2026-12-25) for five kinds only: electrical, plumbing first
// fix, marble and ceramic, insulation, termite soil spraying. Other service pages must not offer it.
const NEW_OK = /^(?:pages\/(?:electrical|plumbing|marble-ceramic|insulation|pest-control)\/|electrical-)/;
for (const p of service.filter((x) => !NEW_OK.test(x.f))) {
  const own = text(p.main.replace(/<!-- related-articles:start[\s\S]*?related-articles:end -->/g, ""));
  const m = `${p.title} . ${p.desc} . ${own}`.match(/.{0,25}(?:مبان[يٍ]? جديدة|المباني الجديدة|مبنى جديد|بناء جديد|تحت الإنشاء).{0,25}/);
  if (m) fail(p.f, "new building", `work in new buildings is not confirmed for this service: «${m[0].trim()}»`);
}

// ---- safe content: the company never claims a licence, accreditation, engineering role or absolute guarantee
const CLAIMS = [
  /(?:شركة|زينوفا|شركتنا|نحن|فريقنا|فنيون|فنيين|مهندسونا|مهندسينا|كوادرنا)\s+(?:[ء-ي]+\s+)?(?:مرخص|معتمد|موثّق|موثق)(?:ة|ون|ين)?(?![ء-ي])/g,
  /(?:إشراف|بإشراف|استشارات|استشاراتنا)\s+(?:هندسي|هندسية|مهندس|مهندسين)(?![ء-ي])/g,
  /(?:حاصل|حاصلة|حاصلون|حائزون)\s+على\s+(?:شهاد|اعتماد|ترخيص|تراخيص)[ء-ي]*/g,
  /(?:^|[^ء-ي])(?:نضمن|نتعهد|نكفل)(?![ء-ي])|ضمان\s+(?:مدى الحياة|كامل|شامل)|مضمون(?:ة)?\s+(?:100|تمامًا)/g,
  /\b(?:our|we are|we're|fully|Zainova is(?: an?)?)\s+(?:licensed|certified|accredited)\b|\b(?:licensed|certified|accredited)\s+(?:company|team|technicians|contractor)\b|\bengineering supervision\b|\bwe guarantee\b|\blifetime (?:warranty|guarantee)\b/gi,
];
for (const p of pages) {
  const s = `${p.title} . ${p.desc} . ${text(p.main)}`;
  for (const re of CLAIMS) for (const m of s.matchAll(re)) {
    const before = s.slice(Math.max(0, m.index - 45), m.index + 1);
    if (/(?:^|[^ء-ي])[وف]?(?:لا|ليس|ليست|دون|بدون|لسنا|هل|من|اسأل|تأكد)(?![ء-ي])[^.؟!]*$/.test(before) || /\b(?:not|no|never|ask|is the|whether|a|an)\b[^.?!]*$/i.test(p.en ? before : "")) continue;
    fail(p.f, "claim", `claims a licence, accreditation, engineering role or guarantee: «${s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).trim()}»`);
  }
}

// a professional title appears with the author's name only when data/articles.json sets it as "prefix"
if (!author.prefix) for (const p of pages) if (/(?:المهندس|م\.|المستشار|الدكتور)\s*محمد|\b(?:Eng|Engineer|Dr)\.?\s+Moh/.test(text(p.html))) fail(p.f, "author title", "names the author with a professional title");

// ---- 5) speed basics (Lighthouse itself stays in the written checklist)
for (const p of pages.filter((x) => x.f.includes("pages/articles/") && !x.f.endsWith("index.html"))) {
  const hero = (p.main.match(/<img\b[^>]*>/) || [""])[0];
  if (/loading="lazy"/.test(hero)) fail(p.f, "hero lazy", 'the first image must not have loading="lazy"');
  if (!/fetchpriority="high"/.test(hero)) fail(p.f, "hero priority", 'the first image needs fetchpriority="high"');
}
for (const p of pages) for (const m of p.main.matchAll(/<img\b[^>]*>/g)) {
  if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) fail(p.f, "image size", `image without width and height: ${(m[0].match(/src="([^"]+)"/) || [])[1]}`);
  if (!/\salt="/.test(m[0])) fail(p.f, "image alt", `image without alt: ${(m[0].match(/src="([^"]+)"/) || [])[1]}`);
}

// ---- 6) fixed facts
if (!/^\s*phone: "\+966501379697"/m.test(read("assets/js/data.js"))) fail("assets/js/data.js", "phone", "the contact number must stay +966501379697");
if (!exists(`${author.page}.html`)) fail(`${author.page}.html`, "author page", "the author page is missing");

const solved = [...baseline].filter((k) => !found.has(k));
if (process.argv.includes("--baseline")) {
  const b = JSON.parse(read(BASE)); b.known = b.known.filter((k) => found.has(k));
  fs.writeFileSync(path.join(root, BASE), JSON.stringify(b, null, 1) + "\n");
  console.log(`baseline: ${solved.length} solved entries removed, ${b.known.length} left`);
} else if (solved.length) console.log(`${solved.length} baseline entries are solved: run node .github/scripts/check-publish.mjs --baseline`);
for (const w of warnings) console.log(`${process.env.GITHUB_ACTIONS ? "::warning::" : "! "}${w}`);
if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n- ` + errors.join("\n- ")); process.exit(1); }
console.log(`✓ publish policy: ${pages.length} pages, ${articles.length} articles checked; ${[...baseline].filter((k) => found.has(k)).length} known older points still open, ${warnings.length} to look at by eye`);
