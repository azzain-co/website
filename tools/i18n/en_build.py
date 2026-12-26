#!/usr/bin/env python3
"""Build English pages from the Arabic source pages.

The Arabic page is the source of truth for layout, images and links. Every
translatable unit (block-level text, attribute text, <title>, JSON-LD strings)
is looked up in tools/i18n/en.json (Arabic -> English). Missing units are
reported so they can be translated, and the page is not written until all
units have an English value.

Usage:
  python3 tools/i18n/en_build.py --missing <ar files...>   # list untranslated units
  python3 tools/i18n/en_build.py --build   <ar files...>   # write en/ pages
  python3 tools/i18n/en_build.py --check                   # CI: fail if an en/ page is out of date
  python3 tools/i18n/en_build.py --freeze  <ar files...>   # keep the English page as it is before rewriting the Arabic one
  python3 tools/i18n/en_build.py --link                    # Arabic switchers/hreflang + sitemap.xml
With no files, the pages listed in tools/i18n/pages.txt are used.
After changing an Arabic page (or running build-articles.mjs), add any new
Arabic text to en.json, then run --build and --link.
Arabic-only changes: mark a new element with data-ar-only, or run --freeze before rewriting a whole page.
"""
import json, re, sys, os, html, hashlib, subprocess
from urllib.parse import quote, unquote
from html.parser import HTMLParser

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
DICT = os.path.join(ROOT, 'tools', 'i18n', 'en.json')
AR = re.compile('[\u0600-\u06ff]')
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'param'}
INLINE = {'a', 'b', 'strong', 'em', 'i', 'span', 'small', 'br', 'abbr', 'bdi', 'mark', 'code', 'sup', 'sub', 'time', 'u', 'img', 'wbr', 'q', 's', 'kbd', 'svg', 'cite', 'data'}
SKIP = {'script', 'style', 'svg', 'template', 'noscript'}
TEXT_ATTRS = ('alt', 'title', 'aria-label', 'placeholder', 'data-label', 'data-title', 'data-text', 'label', 'value')
META_TEXT = ('description', 'og:title', 'og:description', 'twitter:title', 'twitter:description', 'og:image:alt', 'twitter:image:alt', 'keywords')
EN_PAGES = {'about.html', 'contact.html', 'projects.html', 'track.html', 'privacy.html', 'work-warranty.html'}
UP_PAGES = {'admin.html'}  # Arabic-only page (owner's dashboard)


SVG = re.compile(r'<svg\b.*?</svg>', re.S)


def norm(s):
    return re.sub(r'\s+', ' ', SVG.sub('<svg/>', s)).strip()


def put_svgs(original, value):
    svgs = SVG.findall(original)
    parts = value.split('<svg/>')
    if len(parts) - 1 != len(svgs):
        raise ValueError('svg count mismatch: ' + value[:80])
    out = parts[0]
    for sv, p in zip(svgs, parts[1:]):
        out += sv + p
    return out


class Node:
    __slots__ = ('tag', 'a', 'b', 'c', 'd', 'children', 'parent', 'attrs')

    def __init__(self, tag, a, b, attrs, parent):
        self.tag, self.a, self.b, self.attrs, self.parent = tag, a, b, attrs, parent
        self.c = self.d = None
        self.children = []  # Node or (start, end) text spans


class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0]
        for m in re.finditer('\n', src):
            self.lines.append(m.end())
        self.root = Node('#root', 0, 0, [], None)
        self.cur = self.root
        self.feed(src)
        self.close()

    def off(self):
        l, c = self.getpos()
        return self.lines[l - 1] + c

    def handle_starttag(self, tag, attrs):
        a = self.off()
        raw = self.get_starttag_text()
        n = Node(tag, a, a + len(raw), attrs, self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        a = self.off()
        raw = self.get_starttag_text()
        n = Node(tag, a, a + len(raw), attrs, self.cur)
        n.c = n.d = a + len(raw)
        self.cur.children.append(n)

    def handle_endtag(self, tag):
        c = self.off()
        d = self.src.index('>', c) + 1
        x = self.cur
        while x is not self.root and x.tag != tag:
            x = x.parent
        if x is self.root:
            return
        # close everything up to x
        y = self.cur
        while y is not x:
            y.c = y.d = c
            y = y.parent
        x.c, x.d = c, d
        self.cur = x.parent

    def handle_data(self, data):
        a = self.off()
        self.cur.children.append((a, a + len(data)))

    def handle_entityref(self, name):
        a = self.off()
        m = re.match(r'&#?[A-Za-z0-9]+;?', self.src[a:])
        self.cur.children.append((a, a + len(m.group(0))))

    handle_charref = handle_entityref

    def unknown_decl(self, data):
        pass


def inline_only(n):
    for ch in n.children:
        if isinstance(ch, tuple):
            continue
        if ch.tag not in INLINE:
            return False
        if ch.tag != 'svg' and not inline_only(ch):
            return False
    return True


def collect_units(src, tree):
    """Return list of (start, end) spans of inner HTML to translate."""
    out = []

    def has_ar(a, b):
        return bool(AR.search(re.sub(r'<svg.*?</svg>', '', src[a:b], flags=re.S)))

    def direct_ar(n):
        return any(isinstance(ch, tuple) and AR.search(src[ch[0]:ch[1]]) for ch in n.children)

    def add_text(ch):
        a, b = ch
        t = src[a:b]
        lead = len(t) - len(t.lstrip())
        trail = len(t) - len(t.rstrip())
        out.append((a + lead, b - trail))

    def unit(n):
        # n is inline-only with Arabic inside
        if direct_ar(n):
            out.append((n.b, n.c))
            return
        for ch in n.children:
            if isinstance(ch, tuple) or ch.tag in SKIP or ch.c is None:
                continue
            if has_ar(ch.b, ch.c):
                unit(ch)

    def walk(n):
        if n.tag in SKIP or n.tag == 'head':
            return
        for ch in n.children:
            if isinstance(ch, tuple):
                if n is not tree.root and AR.search(src[ch[0]:ch[1]]):
                    add_text(ch)
                continue
            if ch.tag in SKIP or ch.c is None:
                continue
            if not has_ar(ch.b, ch.c):
                continue
            if inline_only(ch):
                unit(ch)
            else:
                walk(ch)
    walk(tree.root)
    return out


def load_dict():
    if os.path.exists(DICT):
        return json.load(open(DICT, encoding='utf8'))
    return {}


def save_dict(d):
    json.dump(d, open(DICT, 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True)


# ---------------------------------------------------------------- URL mapping

def ar_url_of(path):
    """repo path of an Arabic page -> its public URL path"""
    p = path.replace(os.sep, '/')
    if p == 'index.html':
        return '/'
    m = re.match(r'pages/articles/(index|[a-z0-9-]+)\.html$', p)
    if m:
        return '/articles' if m.group(1) == 'index' else '/articles/' + m.group(1)
    m = re.match(r'pages/([a-z-]+)/(index|[a-z0-9-]+)\.html$', p)
    if m:
        return '/services/' + m.group(1) + ('' if m.group(2) == 'index' else '/' + m.group(2))
    return '/' + re.sub(r'\.html$', '', p)


def en_path_of(path):
    return 'en/' + path.replace(os.sep, '/')


def to_en_url(u):
    """map an absolute Arabic site path to its English equivalent"""
    if u.startswith('https://azzain.co/') and not u.startswith('https://azzain.co/en/') and not u.startswith('https://azzain.co/assets/'):
        return 'https://azzain.co' + to_en_url(u[len('https://azzain.co'):])
    if not u.startswith('/') or u.startswith('//') or u.startswith('/en/') or u.startswith('/assets/') or u.startswith('/api/'):
        return u
    base = re.split(r'[?#]', u)[0]
    if base.rstrip('/') in ('/admin', '/admin.html'):
        return u
    return '/en' + u


def map_link(v):
    if not v or v.startswith(('http:', 'https:', 'mailto:', 'tel:', '#', 'data:', 'javascript:', '../', 'whatsapp:')):
        return to_en_url(v) if v.startswith('https://azzain.co/') else v
    if v.startswith('/'):
        return to_en_url(v)
    if v.startswith(('assets/', 'manifest.webmanifest', 'brand/', 'data/', 'sw.js', 'api/')):
        return '../' + v
    base = re.split(r'[?#]', v)[0]
    if base in UP_PAGES:
        return '../' + v
    if base == 'index.html':
        return '/en/' + v[len('index.html'):]
    return v  # relative to <base href="/en/">


def map_srcset(v):
    parts = []
    for p in v.split(','):
        p = p.strip()
        if not p:
            continue
        bits = p.split(None, 1)
        bits[0] = map_link(bits[0])
        parts.append(' '.join(bits))
    return ', '.join(parts)


# ---------------------------------------------------------------- translation

class Missing(Exception):
    pass


def tr(d, s, missing, kind='html'):
    k = norm(s)
    if not AR.search(k):
        return s
    if k in d:
        return d[k]
    missing.append(k)
    return s


def tr_attr_text(d, v, missing):
    return tr(d, html.unescape(v), missing)


def jsonld_tr(obj, d, missing):
    if isinstance(obj, dict):
        return {k: jsonld_tr(v, d, missing) for k, v in obj.items()}
    if isinstance(obj, list):
        return [jsonld_tr(v, d, missing) for v in obj]
    if isinstance(obj, str):
        if AR.search(obj):
            return html.unescape(re.sub(r'<[^>]+>', '', tr(d, obj, missing)))
        if obj.startswith('https://azzain.co/'):
            return to_en_url(obj)
        if obj.startswith('assets/'):
            return 'https://azzain.co/' + obj
        return obj
    return obj


WA_CARD = re.compile(r'السلام عليكم، أرغب في الاستفسار عن خدمة (.+?)( بالرياض)?، قرأت مقالكم بعنوان: (.+?)\.?$')
ARTICLE_CTA_EN = True  # owner 2026-12-24: every change is Arabic and English together; False = article contact box in Arabic only
ARTICLE_CTA = re.compile(r'[ \t]*<!-- article-cta:start[^>]*-->.*?<!-- article-cta:end -->\n?|<div class="zc">.*?</a></div></div>', re.S)


def wa_en(v, d, missing):
    """English WhatsApp message for an article card (Arabic text: waText in build-articles.mjs)."""
    if not v.startswith('https://wa.me/') or '?text=' not in v:
        return v
    base, text = v.split('?text=', 1)
    m = WA_CARD.match(unquote(text))
    if not m:
        return v
    service, title = (html.unescape(tr(d, m.group(i), missing)) for i in (1, 3))
    if title[-1:] not in '?!.':
        title += '.'
    msg = 'Hello, I would like to ask about %s%s. I read your article: %s' % (
        service[:1].lower() + service[1:], ' in Riyadh' if m.group(2) else '', title)
    return base + '?text=' + quote(msg, safe="!~*'()")


def box_wa_en(s):
    """English WhatsApp message of the contact box on service and city pages (Arabic: pageText in
    build-articles.mjs): it names the page by its H1, without the emoji, the word company, the city list and the subtitle."""
    m = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    name = html.unescape(re.sub(r'<[^>]*>', '', m.group(1))).strip() if m else ''
    name = re.sub(r'^\W+', '', name)
    name = re.sub(r'\s+(?:company|contractor)\b', '', name, flags=re.I)
    name = re.sub(r'\s+in Riyadh(?:,| and ).*$', '', name)
    name = re.sub(r'\s*:(?!.* in ).*$', '', name)

    def sub(m):
        text = unquote(m.group(2))
        if not AR.search(text):
            return m.group(0)
        about = 'Zainova services' if 'خدمات زينوفا' in text or not name else name
        return m.group(1) + quote('Hello, I would like to ask about: %s.' % about, safe="!~*'()") + '"'
    return re.sub(r'(<a class="zc-wa" href="https://wa\.me/\d+\?text=)([^"]*)"', sub, s)


def esc_attr(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


def rewrite_starttag(raw, tag, d, missing, ctx):
    def attr_sub(m):
        name, q, val = m.group(1), m.group(2), m.group(3)
        lname = name.lower()
        if lname in ('href', 'src', 'poster', 'data-fallback', 'data-src', 'action', 'data-href', 'data-img'):
            return '%s=%s%s%s' % (name, q, esc_attr(map_link(wa_en(html.unescape(val), d, missing))), q)
        if lname in ('srcset', 'data-srcset'):
            return '%s=%s%s%s' % (name, q, esc_attr(map_srcset(html.unescape(val))), q)
        if lname == 'content' and tag == 'meta':
            return m.group(0)  # handled separately
        if lname in TEXT_ATTRS or (lname.startswith('data-') and AR.search(val)):
            if AR.search(val):
                return '%s=%s%s%s' % (name, q, esc_attr(tr_attr_text(d, val, missing)), q)
        return m.group(0)
    return re.sub(r'([a-zA-Z_:][-a-zA-Z0-9_:.]*)=(["\'])(.*?)\2', attr_sub, raw, flags=re.S)


_EN_VIEW = None


def en_view():
    """{file: html} of Arabic pages whose article cards include Arabic-only articles ("langs": ["ar"] in
    data/articles.json), rendered without them, so English pages never link to an article with no English version."""
    global _EN_VIEW
    if _EN_VIEW is None:
        reg = json.load(open(os.path.join(ROOT, 'data', 'articles.json'), encoding='utf8'))
        _EN_VIEW = {}
        if any('en' not in a.get('langs', ['ar', 'en']) for a in reg['articles']):
            r = subprocess.run(['node', os.path.join('.github', 'scripts', 'build-articles.mjs'), '--en-view'],
                               cwd=ROOT, capture_output=True, encoding='utf8')
            if r.returncode:
                sys.exit(r.stderr)
            _EN_VIEW = json.loads(r.stdout)
    return _EN_VIEW


def drop_ar_only_cards(src):
    """remove "read also" cards of articles that have no English version ("langs": ["ar"])"""
    reg = json.load(open(os.path.join(ROOT, 'data', 'articles.json'), encoding='utf8'))
    for a in reg['articles']:
        if 'en' not in a.get('langs', ['ar', 'en']):
            src = re.sub(r'<a class="card symptom" href="articles/%s">.*?</a>' % re.escape(a['slug']), '', src, flags=re.S)
    return src


FROZEN = os.path.join(HERE, 'frozen')
LIVE_BLOCK = re.compile(r'[ \t]*<!-- related-articles:start.*?<!-- related-articles:end -->', re.S)
SECTION = re.compile(r'<section class="[^"]*"')
FROZEN_PARTS = (re.compile(r'<title>.*?</title>', re.S),
                re.compile(r'<meta (?:name|property)="(?:%s)" content="[^"]*">' % '|'.join(META_TEXT)),
                re.compile(r'<script type="application/ld\+json">.*?</script>', re.S))


def freeze(ar_rel):
    """Keep the present Arabic text of a page as the source of its English page (owner 2026-12-25: new text is
    Arabic only, English pages stay as they are). Header, footer, styles and article cards keep following the live page."""
    src = full_cities(en_view().get(ar_rel) or open(os.path.join(ROOT, ar_rel), encoding='utf8').read(), ar_rel)
    main = src[src.index('<main'):src.index('</main>')]
    live = LIVE_BLOCK.search(main)
    data = {'head': [p.findall(src) for p in FROZEN_PARTS], 'main': LIVE_BLOCK.sub('<!-- live-articles -->', main),
            'articles_section': SECTION.search(live.group(0)).group(0) if live else ''}  # its background follows the frozen page
    f = os.path.join(FROZEN, ar_rel[:-5] + '.json')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, 'w', encoding='utf8') as fh:
        fh.write(json.dumps(data, ensure_ascii=False, indent=1) + '\n')


def thaw(src, ar_rel):
    """put the frozen text of a page (tools/i18n/frozen) back before it is translated"""
    f = os.path.join(FROZEN, ar_rel[:-5] + '.json')
    if not os.path.exists(f):
        return src
    data = json.load(open(f, encoding='utf8'))
    live = LIVE_BLOCK.search(src)
    block = SECTION.sub(data['articles_section'], live.group(0), count=1) if live else ''
    main = data['main'].replace('<!-- live-articles -->', block)
    for p, old in zip(FROZEN_PARTS, data['head']):
        if len(p.findall(src)) != len(old):
            sys.exit('%s: number of title, meta or JSON-LD tags differs from its frozen English source' % ar_rel)
        it = iter(old)
        src = p.sub(lambda m: next(it), src)
    return src[:src.index('<main')] + main + src[src.index('</main>'):]


def full_cities(src, ar_rel):
    """service pages that name Riyadh only for now: read the lines they had before (tools/i18n/city-focus.json,
    [present line, earlier line]), so their English pages stay as they are"""
    f = os.path.join(HERE, 'city-focus.json')
    for new, old in (json.load(open(f, encoding='utf8')).get(ar_rel, []) if os.path.exists(f) else []):
        if src.count(new) != 1:
            sys.exit('%s: this line changed, update tools/i18n/city-focus.json too: %s' % (ar_rel, new[:160]))
        src = src.replace(new, old)
    return src


def drop_ar_only_blocks(src):
    """remove elements marked data-ar-only (text with no English version)"""
    if 'data-ar-only' not in src:
        return src
    cuts = []

    def walk(n):
        for ch in n.children:
            if isinstance(ch, tuple):
                continue
            if any(k == 'data-ar-only' for k, _ in ch.attrs):
                cuts.append((ch.a, ch.d or ch.b))
            else:
                walk(ch)
    walk(Tree(src).root)
    for a, b in reversed(cuts):
        src = src[:a].rstrip() + src[b:]
    return src


def build_page(ar_rel, d, ctx=None):
    """Return (english_html, missing_keys)."""
    src = full_cities(en_view().get(ar_rel) or open(os.path.join(ROOT, ar_rel), encoding='utf8').read(), ar_rel)
    if not ARTICLE_CTA_EN:
        src = ARTICLE_CTA.sub('', src)
    src = drop_ar_only_blocks(thaw(drop_ar_only_cards(src), ar_rel))
    missing = []
    tree = Tree(src)
    out = src
    for a, b in sorted(collect_units(src, tree), reverse=True):
        k = norm(src[a:b])
        if k in d:
            out = out[:a] + put_svgs(src[a:b], d[k]) + out[b:]
        else:
            missing.append(k)
    out = attr_pass(out, d, missing)
    out = head_fixups(out, ar_rel, d, missing)
    return box_wa_en(out), missing


def attr_pass(src, d, missing):
    tree = Tree(src)
    edits = []

    def walk(n):
        for ch in n.children:
            if isinstance(ch, tuple):
                continue
            raw = src[ch.a:ch.b]
            new = rewrite_starttag(raw, ch.tag, d, missing, None)
            if new != raw:
                edits.append((ch.a, ch.b, new))
            if ch.tag not in ('script', 'style'):
                walk(ch)
    walk(tree.root)
    for a, b, r in sorted(edits, reverse=True):
        src = src[:a] + r + src[b:]
    return src


SVG_TEXT = {'البحر الأحمر': 'Red Sea', 'الخليج العربي': 'Arabian Gulf', 'الرياض': 'Riyadh', 'الدمام': 'Dammam',
            'الخبر': 'Al Khobar', 'بريدة': 'Buraidah', 'المدينة المنورة': 'Madinah', 'جدة': 'Jeddah',
            'مكة المكرمة': 'Makkah', 'الطائف': 'Taif'}
DATAENV = '20261225z'  # ?v= of assets/js/data.en.js


def head_fixups(s, ar_rel, d, missing):
    ar_url = ar_url_of(ar_rel)
    en_url = to_en_url(ar_url)
    s = s.replace('<html lang="ar" dir="rtl"', '<html lang="en" dir="ltr"', 1)
    s = s.replace('<base href="/">', '<base href="/en/">', 1)

    # title
    def t_sub(m):
        return '<title>' + esc_attr(tr(d, html.unescape(m.group(1)), missing)).replace('&quot;', '"') + '</title>'
    s = re.sub(r'<title>(.*?)</title>', t_sub, s, count=1, flags=re.S)

    # meta text
    def m_sub(m):
        tag = m.group(0)
        nm = re.search(r'(?:name|property)="([^"]+)"', tag)
        cm = re.search(r'content="([^"]*)"', tag)
        if not nm or not cm:
            return tag
        key, val = nm.group(1), cm.group(1)
        if key == 'og:locale':
            return tag.replace(val, 'en_US')
        if key == 'og:site_name':
            return tag.replace('content="%s"' % val, 'content="Zainova"')
        if key == 'og:url':
            return tag.replace(val, 'https://azzain.co' + en_url)
        if key in META_TEXT and AR.search(val):
            return tag.replace('content="%s"' % val, 'content="%s"' % esc_attr(tr(d, html.unescape(val), missing)))
        return tag
    s = re.sub(r'<meta\b[^>]*>', m_sub, s)

    # canonical + hreflang
    canon = 'https://azzain.co' + en_url
    ar_abs = 'https://azzain.co' + ar_url
    s = re.sub(r'\s*<link rel="alternate" hreflang="[^"]+" href="[^"]*">', '', s)
    s = re.sub(r'<link rel="canonical" href="[^"]*">',
               '<link rel="canonical" href="%s">\n  <link rel="alternate" hreflang="ar" href="%s">\n  <link rel="alternate" hreflang="en" href="%s">\n  <link rel="alternate" hreflang="x-default" href="%s">' % (canon, ar_abs, canon, ar_abs), s, count=1)
    # arabic font preload is not needed on English pages
    s = re.sub(r'\s*<link rel="preload" href="\.\./assets/fonts/cairo-arabic[^>]*>', '', s)

    # JSON-LD
    def j_sub(m):
        try:
            obj = json.loads(m.group(1))
        except Exception:
            return m.group(0)
        obj = jsonld_tr(obj, d, missing)
        if isinstance(obj, dict) and obj.get('inLanguage') in ('ar', 'ar-SA'):
            obj['inLanguage'] = 'en'
        return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '</script>'
    s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', j_sub, s, flags=re.S)

    # language switchers -> Arabic page
    s = re.sub(r'<a href="[^"]*" class="lang-m" hreflang="en" lang="en" aria-label="Switch to English">',
               '<a href="%s" class="lang-m" hreflang="ar" lang="ar" aria-label="AR العربية">' % ar_url, s)
    s = re.sub(r'<a href="[^"]*" class="lang-switch" hreflang="en" lang="en">English</a>',
               '<a href="%s" class="lang-switch" hreflang="ar" lang="ar">العربية</a>' % ar_url, s)

    # English data overrides after data.js
    if 'data.en.js' not in s:
        s = re.sub(r'(<script src="\.\./assets/js/api\.js\?v=[^"]*" defer></script>)',
                   r'\1\n  <script src="../assets/js/data.en.js?v=%s" defer></script>' % DATAENV, s, count=1)
    s = re.sub(r'(data\.en\.js\?v=)[^"]*', r'\g<1>' + DATAENV, s)
    # inline SVG map labels (SVG text is not translated by the unit pass)
    def svg_text(m):
        en = SVG_TEXT.get(m.group(2))
        if not en:
            return m.group(0)
        a = m.group(1)
        if en == 'Arabian Gulf':  # longer than the Arabic label: keep it inside the map frame
            a = a.replace('x="535" y="150"', 'x="518" y="168"').replace('rotate(-42 535 150)', 'rotate(-42 518 168)')
        return '<text%s>%s</text>' % (a, en)
    s = re.sub(r'<text([^>]*)>([^<]*)</text>', svg_text, s)
    s = re.sub(r'<title id="ksa-map-t">[^<]*</title>', '<title id="ksa-map-t">Map of Saudi Arabia showing the cities Zainova serves</title>', s)
    s = s.replace('<!-- TODO: راجع هذه الصفحة مع مستشار قانوني قبل الإطلاق -->', '<!-- TODO: review this page with a legal adviser -->')
    s = re.sub(r'(class="lang-m" hreflang="ar"[^>]*>.*?)<span>EN</span>', r'\1<span>AR</span>', s, flags=re.S)
    # UI text inside the homepage inline script (its CSP hash is in .htaccess)
    s = s.replace('msg.textContent="التطبيق قريبًا"', 'msg.textContent="App coming soon"')
    # keep the English logo wordmark as it was designed
    s = s.replace('<span class="logo-text"><b>Zainova</b><small>ZAINOVA</small></span>',
                  '<span class="logo-text"><b>ZAINOVA</b><small>زينوفا</small></span>')
    return s


def link_arabic(rel, en_url):
    """Arabic page: language switchers and hreflang point to its English page."""
    f = os.path.join(ROOT, rel)
    s = open(f, encoding='utf8').read()
    o = s
    ar_url = ar_url_of(rel)
    s = re.sub(r'<a href="[^"]*" class="lang-m" hreflang="en"', '<a href="%s" class="lang-m" hreflang="en"' % en_url, s)
    s = re.sub(r'<a href="[^"]*" class="lang-switch" hreflang="en"', '<a href="%s" class="lang-switch" hreflang="en"' % en_url, s)
    ar_abs, en_abs = 'https://azzain.co' + ar_url, 'https://azzain.co' + en_url
    s = re.sub(r'\s*<link rel="alternate" hreflang="[^"]+" href="[^"]*">', '', s)
    s = re.sub(r'(<link rel="canonical" href="[^"]*">)',
               r'\1\n  <link rel="alternate" hreflang="ar" href="%s">\n  <link rel="alternate" hreflang="en" href="%s">\n  <link rel="alternate" hreflang="x-default" href="%s">' % (ar_abs, en_abs, ar_abs), s, count=1)
    if s != o:
        open(f, 'w', encoding='utf8').write(s)
        return True
    return False


def link_sitemap(pairs):
    """add every English URL to sitemap.xml right after its Arabic URL"""
    f = os.path.join(ROOT, 'sitemap.xml')
    s = open(f, encoding='utf8').read()
    added = 0
    for ar_url, en_url in pairs:
        en_loc = '<loc>https://azzain.co%s</loc>' % en_url
        if en_loc in s:
            continue
        m = re.search(r'  <url><loc>https://azzain\.co%s</loc>(<lastmod>[^<]*</lastmod>)?(<priority>([0-9.]+)</priority>)?</url>\n' % re.escape(ar_url), s)
        if not m:
            print('sitemap: no Arabic entry for', ar_url)
            continue
        lm = m.group(1) or ''
        pr = m.group(3)
        pr = '<priority>%.1f</priority>' % max(0.1, float(pr) - 0.1) if pr else ''
        line = '  <url>%s%s%s</url>\n' % (en_loc, lm, pr)
        s = s[:m.end()] + line + s[m.end():]
        added += 1
    open(f, 'w', encoding='utf8').write(s)
    print('sitemap: added', added)


def main():
    mode = sys.argv[1]
    files = sys.argv[2:] or [l.strip() for l in open(os.path.join(HERE, 'pages.txt'), encoding='utf8') if l.strip()]
    d = load_dict()
    allmiss = []
    stale = []
    pairs = []
    for f in files:
        rel = os.path.relpath(os.path.abspath(os.path.join(ROOT, f)), ROOT)
        if mode == '--freeze':
            freeze(rel)
            print('frozen', rel)
            continue
        if mode == '--link':
            en_url = to_en_url(ar_url_of(rel))
            pairs.append((ar_url_of(rel), en_url))
            if link_arabic(rel, en_url):
                print('linked', rel)
            continue
        out, miss = build_page(rel, d)
        dst = os.path.join(ROOT, en_path_of(rel))
        if mode == '--missing':
            for k in miss:
                if k not in allmiss:
                    allmiss.append(k)
        elif mode == '--check':
            if miss:
                stale.append('%s: %d Arabic texts have no English in tools/i18n/en.json' % (rel, len(miss)))
            elif not os.path.exists(dst) or open(dst, encoding='utf8').read() != out:
                stale.append('%s is out of date (run: python3 tools/i18n/en_build.py --build %s)' % (en_path_of(rel), rel))
        elif mode == '--build':
            if miss:
                print('MISSING %d in %s' % (len(miss), rel))
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst, 'w', encoding='utf8').write(out)
            print('wrote', en_path_of(rel))
    if mode == '--missing':
        json.dump(allmiss, sys.stdout, ensure_ascii=False, indent=0)
    if mode == '--link':
        link_sitemap(pairs)
    if mode == '--check':
        for m in stale:
            print('::error::' + m)
        print('English pages: %d checked, %d problems' % (len(files), len(stale)))
        sys.exit(1 if stale else 0)


if __name__ == '__main__':
    main()
