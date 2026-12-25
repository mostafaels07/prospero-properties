/** Checks the built site: links, titles, descriptions, structured data, link pictures and what is hidden from search. Run after `npm run build`. */
import fs from 'node:fs';
import path from 'node:path';
const dist = path.resolve('dist'), site = 'https://prosperoproperties.org', bad = [], pages = new Map();
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
const files = new Set(walk(dist).map((f) => f.slice(dist.length)));
const decode = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;|&#38;/g, '&');
for (const f of files) if (f.endsWith('.html')) pages.set(f.replace(/index\.html$/, ''), fs.readFileSync(dist + f, 'utf8'));
const sitemap = new Set([...fs.readFileSync(`${dist}/sitemap-0.xml`, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(site, '')));
const ids = new Map([...pages].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const titles = new Map(), descs = new Map();
let links = 0, open = 0, graphs = 0;
for (const [url, html] of pages) {
  const say = (m) => bad.push(`${url}  ${m}`), pick = (re) => decode(html.match(re)?.[1] ?? '');
  const hidden = /<meta name="robots" content="noindex/.test(html), admin = url === '/admin/';
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = decode(m[1]);
    if (/^(https?:|data:|#$)/.test(u)) { if (m[0].includes('src=') && /^https?:/.test(u)) say(`loads from another site: ${u}`); if (/^https?:/.test(u)) try { new URL(u); } catch { say(`broken address: ${u}`); } continue; }
    const [p, hash] = u.split('#'), to = p === '' ? url : p.split('?')[0]; links += 1;
    if (!pages.has(to) && !files.has(to)) say(`dead link: ${u}`); else if (hash && pages.has(to) && !ids.get(to).has(hash)) say(`missing anchor: ${u}`);
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for (const x of m[1].split(', ')) if (!files.has(x.split(' ')[0])) say(`missing picture: ${x}`);
  if (admin) continue;
  const title = pick(/<title>(.*?)<\/title>/), desc = pick(/<meta name="description" content="(.*?)"/), canon = pick(/<link rel="canonical" href="(.*?)"/), og = pick(/<meta property="og:image" content="(.*?)"/).replace(site, '');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1 && !url.startsWith('/embed/')) say('needs exactly one h1');
  if (/<img(?![^>]*\salt[=\s>])[^>]*>/.test(html)) say('an image has no alt');
  if (url !== '/404.html' && canon !== site + url) say(`canonical is ${canon}`);
  if (!files.has(og)) say(`missing link picture ${og}`); else if (fs.statSync(dist + og).size > 300e3) say(`link picture is over 300 KB: ${og}`);
  if (html.indexOf('og:image') > 3e5) say('og tags come too late for WhatsApp');
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(m[1]); graphs += 1; } catch { say('structured data does not parse'); }
  if (hidden === sitemap.has(url)) say(hidden ? 'is noindex but in the sitemap' : 'is missing from the sitemap');
  if (hidden) continue;
  open += 1;
  if (title.length > 75) say(`title is ${title.length} characters`); if (desc.length < 60 || desc.length > 175) say(`description is ${desc.length} characters`);
  if (titles.has(title)) say(`same title as ${titles.get(title)}`); titles.set(title, url);
  if (descs.has(desc)) say(`same description as ${descs.get(desc)}`); descs.set(desc, url);
}
console.log(`${pages.size} pages, ${open} open to search, ${links} internal links, ${graphs} structured data blocks.`);
if (bad.length) { console.log(`${bad.length} problems:\n${bad.join('\n')}`); process.exit(1); }
console.log('No problems found.');
