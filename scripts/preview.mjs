/**
 * Packs dist/ into one shareable page plus its files, for showing the site before it has a home.
 * Usage: npm run build, then node scripts/preview.mjs <new folder>
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const out = path.resolve(process.argv[2] ?? 'preview');
if (fs.existsSync(out)) throw new Error(`${out} already exists. Choose a new folder.`);
fs.mkdirSync(out, { recursive: true });

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
const slug = (p) => p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
const html = walk(dist)
  .filter((f) => f.endsWith('index.html'))
  .map((f) => [f.slice(dist.length).replace(/index\.html$/, ''), fs.readFileSync(f, 'utf8')])
  .filter(([u]) => !u.includes('/embed/'));
const known = new Set(html.map(([u]) => u));

/** Some preview hosts keep names that start with an underscore for themselves. */
const plain = (s) => s.replaceAll('_astro/', 'files/');
/** Page links become #names, file links become relative. */
const relative = (h) => h
  .replace(/<a ([^>]*?)href="(\/[^"#?]*)(?:#([^"]*))?"/g, (m, pre, p, at) => (known.has(p) ? `<a ${pre}href="#${slug(p)}"${at ? ` data-at="${at}"` : ''}` : `<a ${pre}href="${p.slice(1)}"`))
  .replace(/\s(src|href|data-src)="\/(?!\/)/g, ' $1="')
  .replace(/srcset="([^"]+)"/g, (m, s) => `srcset="${s.replace(/(^|, )\//g, '$1')}"`);
const part = (h, re) => h.match(re)?.[0] ?? '';

const pages = {};
for (const [u, h] of html) {
  pages[slug(u)] = {
    body: part(h, /<body class="[^"]*"/).slice(13, -1),
    main: relative(part(h, /<main id="main">[\s\S]*<\/main>/).replace(/^<main id="main">|<\/main>$/g, '')),
  };
}
pages.admin.main = pages.admin.main.replace('data-admin', 'data-admin data-demo="1" data-src="admin-data.json"');

const home = html.find(([u]) => u === '/')[1];
const arabic = html.find(([u]) => u === '/ar/')[1];
const admin = html.find(([u]) => u === '/admin/')[1];
const sheets = (h) => [...h.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g)].map((m) => m[1]);
const css = sheets(home);
/** The listing manager's styles are switched on only while it is open, as on the real site. */
const adminCss = sheets(admin).filter((c) => !css.includes(c));
const light = part(home, /<script id="light"[\s\S]*?<\/script>/).replace('data-base="/light/"', 'data-base="light/"');
const js = [...new Set([...`${home}${admin}`.matchAll(/<script type="module" src="\/([^"]+)"/g)].map((m) => m[1]))];

for (const f of walk(dist)) {
  const r = f.slice(dist.length + 1);
  if (!/^(_astro|brand|badge|light|og\/homes|og\/ar\/homes)\//.test(r) && r !== 'favicon.svg') continue;
  const to = path.join(out, plain(r));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (r.endsWith('.css')) fs.writeFileSync(to, fs.readFileSync(f, 'utf8').replace(/url\(\/_astro\//g, 'url(').replace(/url\((['"]?)\/brand\//g, 'url($1../brand/'));
  else fs.copyFileSync(f, to);
}
const data = JSON.parse(fs.readFileSync(`${dist}/admin/data.json`, 'utf8'));
data.thumbs = Object.fromEntries(Object.entries(data.thumbs).map(([k, v]) => [k, v.slice(1)]));
fs.writeFileSync(`${out}/admin-data.json`, plain(JSON.stringify(data)));
/** The bar at the top and the foot of the page, which change with the language. */
const top = (h) => relative(part(h, /<header class="top"[\s\S]*?<\/header>/));
const foot = (h, note) => relative(part(h, /<footer class="foot[^"]*"[\s\S]*<\/footer>/)).replace('</footer>', `<p class="wrap"><a href="#admin">${note}</a></p></footer>`);
const frame = { en: { top: top(home), foot: foot(home, 'Add or edit your homes') }, ar: { top: top(arabic), foot: foot(arabic, 'أضف وحداتك أو عدّلها') } };
fs.writeFileSync(`${out}/pages.json`, plain(JSON.stringify({ pages, frame })));

const router = `
{
  window.prosperoQuery = '';
  const main = document.getElementById('main'), root = document.documentElement;
  const key = (p) => p.replace(/^\\/|\\/$/g, '').replace(/\\//g, '-') || 'home';
  const load = window.prosperoPreview = fetch('pages.json').then((r) => r.json());
  let now = 'home', at = '';
  /** The same page in the other language: "mivida-prices" and "ar-mivida-prices", "home" and "ar". */
  const twin = (k) => (k === 'ar' ? 'home' : k === 'home' ? 'ar' : k.startsWith('ar-') ? k.slice(3) : 'ar-' + k);
  const speak = (frame, pages) => {
    const lang = now === 'ar' || now.startsWith('ar-') ? 'ar' : 'en';
    if (root.lang !== lang) {
      root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.querySelector('.top').outerHTML = frame[lang].top;
      document.querySelector('.foot').outerHTML = frame[lang].foot;
    }
    for (const a of document.querySelectorAll('a.lang')) a.setAttribute('href', '#' + (now === 'admin' || !pages[twin(now)] ? 'ar' : twin(now)));
  };
  const mark = () => {
    for (const a of document.querySelectorAll('.top .links a')) {
      const k = a.getAttribute('href').slice(1);
      if (now === k || now.startsWith(k + '-')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  };
  const show = async () => {
    const want = location.hash.slice(1) || 'home', { pages, frame } = await load, p = pages[want];
    if (!p) return;
    if (want !== now) {
      const open = document.querySelector('dialog[open]');
      if (open) open.close();
      main.innerHTML = p.main;
      document.body.className = p.body;
      for (const l of document.querySelectorAll('[data-admin-css]')) l.media = want === 'admin' ? 'all' : 'not all';
      now = want;
      speak(frame, pages);
      mark();
      if (window.prosperoInit) window.prosperoInit(main);
      if (window.prosperoAdmin) window.prosperoAdmin(main);
      window.prosperoQuery = '';
    }
    const spot = at && document.getElementById(at);
    at = '';
    if (spot) { spot.style.background = 'var(--wash)'; spot.scrollIntoView({ block: 'center', behavior: 'instant' }); }
    else scrollTo({ top: 0, behavior: 'instant' });
  };
  /** Draws the open page again, after a home was added to it. */
  window.prosperoShow = async () => { const { pages } = await load; if (now === 'admin' || !pages[now]) return; const y = scrollY; main.innerHTML = pages[now].main; if (window.prosperoInit) window.prosperoInit(main); scrollTo({ top: y, behavior: 'instant' }); };
  addEventListener('hashchange', show);
  addEventListener('load', () => { if (location.hash.length > 1) show(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    if ('native' in a.dataset || /\\.(xml|csv)$/.test(h)) { e.preventDefault(); a.textContent = root.lang === 'ar' ? 'يعمل على الموقع نفسه' : 'Works on the live site'; return; }
    if (h.startsWith('/')) { e.preventDefault(); const [p, x] = h.split('#'); at = x || ''; location.hash = key(p); return; }
    if (h.startsWith('#')) { at = a.dataset.at || ''; if (h.slice(1) === (location.hash.slice(1) || 'home')) { e.preventDefault(); show(); } }
  }, true);
  document.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-finder]')) return;
    e.preventDefault();
    window.prosperoQuery = new URLSearchParams(new FormData(e.target)).toString();
    location.hash = root.lang === 'ar' ? 'ar-homes' : 'homes';
  });
}`;

fs.writeFileSync(`${out}/index.html`, plain(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Prospero Properties preview</title>
<meta name="claude:search" content="A clickable preview of the Prospero Properties real estate website: homes for sale and rent with photos, filters and a WhatsApp enquiry, local guides to eight places in Egypt, a price tracker, a buying cost calculator, articles, and a form for owners to list a home, and a page to add homes with photos, a header and a text. In English and Arabic. White pages, one house by still water whose light follows the time in Cairo, and illustrated sample homes.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="favicon.svg">
${css.map((c) => `<link rel="stylesheet" href="${c}">`).join('\n')}
${adminCss.map((c) => `<link rel="stylesheet" href="${c}" media="not all" data-admin-css>`).join('\n')}
<style>
body.admin > .top, body.admin > .foot { display: none; }
</style>
${light}
</head>
<body class="${pages.home.body}">
${frame.en.top}
<main id="main">${pages.home.main}</main>
${frame.en.foot}
${part(arabic, /<script type="application\/json" id="words">[\s\S]*?<\/script>/)}
<script>${router}
</script>
${js.map((j) => `<script type="module" src="${j}"></script>`).join('\n')}
</body>
</html>
`));
const all = walk(out);
console.log(`${all.length} files, ${(all.reduce((s, f) => s + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB, ${Object.keys(pages).length} pages, ${js.length} scripts`);
