/**
 * The listing manager. To add a home you need three things: the photos, a header and the text. The facts are read from the text.
 * On the website it talks only to the GitHub API: each save is one commit, and the host then rebuilds the site.
 * In the private preview it saves on the preview's own shelf instead. With neither it is a demo and saves nothing.
 * Every new home becomes a standard listing on the way (src/lib/standard-listing.js), whatever the text looked like.
 */
import { icons } from '../lib/icons';
import { readListing } from '../lib/listing-text.js';
import { brief, check as checked, mix, shortName, standard } from '../lib/standard-listing.js';
import { checkNear, isShort, kindNames, mapUrl, nearBrief, publicMap, readMap } from '../lib/nearby.js';
import { dragOrder } from './drag-order.js';
import { about, homeCard, homePage, inLanguage, message, price as priceOf, setWords } from './home-view.js';

const API = 'https://api.github.com';
const KEY = 'prospero-admin-key';
const DRAFT = 'prospero-admin-draft';

const store = {
  get(k) { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k); } catch { return null; } },
  set(k, v, keep = true) { try { (keep ? localStorage : sessionStorage).setItem(k, v); } catch { /* private mode */ } },
  drop(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch { /* private mode */ } },
};
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const sign = (name) => { const el = h('span', { className: 'sign' }); el.innerHTML = `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; return el; };
const getPath = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
const setPath = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); const t = ks.reduce((x, k) => (x[k] ??= {}), o); if (v === undefined || v === '') delete t[last]; else t[last] = v; };

/* ---------- What can be edited. Keep in step with src/content.config.ts ---------- */
const types = ['Villa', 'Twin house', 'Townhouse', 'Apartment', 'Penthouse', 'Duplex', 'Chalet', 'Studio'];
const rooms = ['Living room', 'Kitchen', 'Dining room', 'Main bedroom', 'Bedroom', 'Bathroom', 'Garden', 'Pool', 'Terrace', 'Roof terrace', 'View', 'Front of the house', 'Entrance', 'Office', 'Parking', 'Building', 'Evening'];
const extras = ['Balcony', 'Roof terrace', 'Lake front', 'Lagoon front', 'Golf front', 'Corner plot', 'Fitted kitchen', 'Central air conditioning', 'Staff room', 'Storage', 'Lift', 'Covered parking', 'Solar panels', 'Smart home', 'Pets welcome'];
const tabs = (areas) => ({
  homes: {
    label: 'Homes', one: 'home', dir: 'src/content/homes',
    words: [
      { k: 'title', label: 'Header', t: 'text', req: true, max: 120, plain: true, eg: 'Furnished Villa | Private Pool | Lake | Shedwan' },
      { k: 'description', label: 'Text', t: 'area', rows: 11, plain: true, eg: 'Paste everything here: price, bedrooms, sizes, the story.' },
    ],
    /* Read from the header and the text. Each can be changed by hand, and then it stays as it was typed. */
    facts: [
      { k: 'price', label: 'Price in EGP', icon: 'tag', t: 'money' }, { k: 'purpose', label: 'For', icon: 'key', t: 'select', opts: [['sale', 'Sale'], ['rent', 'Rent, per month']], req: true },
      { k: 'area', label: 'Place', icon: 'pin', t: 'select', opts: [['', 'Choose'], ...areas], req: true }, { k: 'type', label: 'Type', icon: 'home', t: 'select', opts: [['', 'Choose'], ...types.map((x) => [x, x])], req: true },
      { k: 'bedrooms', label: 'Bedrooms', icon: 'bed', t: 'num' }, { k: 'bathrooms', label: 'Bathrooms', icon: 'bath', t: 'num' },
      { k: 'size', label: 'Built area in m²', icon: 'area', t: 'num', min: 10 }, { k: 'land', label: 'Land in m²', icon: 'land', t: 'num', min: 1 },
      { k: 'pool', label: 'Pool', icon: 'pool', t: 'select', opts: [['', 'No pool'], ['private', 'Private'], ['shared', 'Shared']] },
      { k: 'garden', label: 'Garden', icon: 'garden', t: 'yard' },
      { k: 'view', label: 'View', icon: 'view', t: 'text', opts: ['Sea', 'Lake', 'Lagoon', 'Golf course', 'Garden', 'Park', 'Pool', 'Marina', 'Street'] },
      { k: 'furnished', label: 'Furniture', icon: 'sofa', t: 'text', opts: ['Furnished', 'Unfurnished', 'Partly furnished'] }, { k: 'finishing', label: 'Finishing', icon: 'finishing', t: 'text', opts: ['Fully finished', 'Semi-finished', 'Core and shell'] },
    ],
    more: [
      ['', [
        { k: 'neighbourhood', label: 'Neighbourhood or phase', t: 'text' }, { k: 'terrace', label: 'Terrace in m²', t: 'num', min: 1 }, { k: 'parking', label: 'Parking spaces', t: 'num' },
        { k: 'delivery', label: 'Handover', t: 'text', opts: ['Ready to move'] }, { k: 'payment', label: 'Payment', t: 'text' }, { k: 'floor', label: 'Floor', t: 'text' }, { k: 'video', label: 'Video link', t: 'url' },
        { k: 'status', label: 'Status', t: 'select', opts: [['available', 'Available'], ['reserved', 'Reserved'], ['sold', 'Sold'], ['hidden', 'Hidden from the site']], req: true }, { k: 'ref', label: 'Reference', t: 'text', req: true },
        { k: 'featured', label: 'Show on the home page', t: 'check' }, { k: 'sample', label: 'This is a sample, not a real home', t: 'check' },
        { k: 'features', label: 'Features', t: 'chips', opts: extras }, { k: 'good', label: 'What we like, one per line', t: 'lines' }, { k: 'know', label: 'Worth knowing, one per line', t: 'lines' },
      ]],
      ['For the Arabic site', [
        { k: 'ar.title', label: 'Header in Arabic', t: 'text', max: 120, hint: 'Without it, the Arabic page makes one from the type, bedrooms and place.' },
        { k: 'ar.description', label: 'Text in Arabic', t: 'area', hint: 'Without it, the Arabic page shows the text above.' },
      ]],
    ],
  },
  places: {
    label: 'Places', one: 'place', dir: 'src/content/places',
    groups: [['The place', [
      { k: 'name', label: 'Name', t: 'text', req: true }, { k: 'area', label: 'Area', t: 'select', opts: areas, req: true },
      { k: 'kind', label: 'Kind', t: 'select', opts: [['restaurant', 'Restaurant'], ['cafe', 'Cafe'], ['shop', 'Shopping'], ['activity', 'Thing to do'], ['school', 'School'], ['health', 'Healthcare'], ['transport', 'Transport']], req: true },
      { k: 'type', label: 'In two or three words', t: 'text', req: true, hint: 'For example, Lebanese, or Specialty coffee.' }, { k: 'spot', label: 'Where exactly', t: 'text', req: true },
      { k: 'what', label: 'Why go', t: 'area', req: true }, { k: 'ar.what', label: 'Why go, in Arabic', t: 'area' }, { k: 'hours', label: 'Hours', t: 'text', hint: 'Write it like this so “Open now” works: 9 AM to midnight.' }, { k: 'bestFor', label: 'Best for', t: 'text' },
      { k: 'featured', label: 'One of our top picks', t: 'check' }, { k: 'isNew', label: 'New', t: 'check' },
      { k: 'status', label: 'Status', t: 'select', opts: [['', 'Open'], ['opening', 'Opening soon'], ['closed', 'Closed, take it off the site']] }, { k: 'opens', label: 'Opening when', t: 'text' },
    ]], ['Where we checked it', [{ k: 'source.name', label: 'Source name', t: 'text', req: true, hint: 'Use “Visited by Prospero” when you have been yourself.' }, { k: 'source.url', label: 'Source link', t: 'url', req: true }, { k: 'checked', label: 'Checked on', t: 'date', req: true }]]],
  },
  news: {
    label: 'What’s new', one: 'news item', dir: 'src/content/news',
    groups: [['The news', [
      { k: 'title', label: 'Headline', t: 'text', req: true, max: 90 }, { k: 'area', label: 'Area', t: 'select', opts: areas, req: true },
      { k: 'type', label: 'Kind', t: 'select', opts: [['opening', 'New opening'], ['event', 'Event'], ['coming', 'Coming soon'], ['transport', 'Getting around'], ['property', 'Property']], req: true },
      { k: 'text', label: 'What happened', t: 'area', req: true }, { k: 'ar.title', label: 'Headline in Arabic', t: 'text', max: 90 }, { k: 'ar.text', label: 'What happened, in Arabic', t: 'area' }, { k: 'date', label: 'Date', t: 'date', req: true }, { k: 'start', label: 'Event starts', t: 'date' }, { k: 'end', label: 'Event ends', t: 'date' },
      { k: 'source.name', label: 'Source name', t: 'text', req: true }, { k: 'source.url', label: 'Source link', t: 'url', req: true },
    ]]],
  },
});
const blank = {
  homes: (s) => ({ sample: false, status: 'available', ref: nextRef(s), title: '', area: '', type: '', purpose: 'sale', price: null, bedrooms: null, bathrooms: null, size: null, featured: true, good: [], know: [], features: [], photos: [], updated: today() }),
  places: () => ({ name: '', area: 'mivida', kind: 'restaurant', type: '', spot: '', what: '', source: {}, checked: today(), order: 50 }),
  news: () => ({ title: '', date: today(), area: 'mivida', type: 'opening', text: '', source: {} }),
};
const nextRef = (s) => `PP-${Math.max(100, ...Object.values(s.data.homes).map((x) => Number(String(x.ref).replace(/\D/g, '')) || 0)) + 1}`;

/* ---------- GitHub ---------- */
class Hub {
  constructor(repo, key) { this.repo = repo; this.key = key; }
  async call(path, { method = 'GET', body, raw } = {}) {
    let r;
    try {
      r = await fetch(path.startsWith('http') ? path : `${API}${path}`, { method, body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${this.key}`, Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body && { 'Content-Type': 'application/json' }) } });
    } catch { throw Object.assign(new Error('No connection to GitHub. Check your internet and try again.'), { status: 0 }); }
    if (!r.ok) {
      const text = { 401: 'GitHub did not accept this access key. It may have expired.', 403: 'This access key is not allowed to change the website. It needs “Contents: Read and write”.', 404: 'This access key cannot see the website’s repository. Choose it under “Only select repositories”.' }[r.status];
      throw Object.assign(new Error(text ?? `GitHub answered with an error (${r.status}). Please try again.`), { status: r.status });
    }
    return raw ? r.blob() : r.json();
  }
  async check() { const r = await this.call(`/repos/${this.repo}`); if (r.permissions && !r.permissions.push) throw new Error('This access key can read the website but not change it. It needs “Contents: Read and write”.'); this.branch = r.default_branch; }
  async load(dirs) {
    const [owner, name] = this.repo.split('/');
    const part = ([k, d]) => `${k}: object(expression: "${this.branch}:${d}") { ... on Tree { entries { name object { ... on Blob { text } } } } }`;
    const r = await this.call('/graphql', { method: 'POST', body: { query: `query($owner:String!,$name:String!){repository(owner:$owner,name:$name){${Object.entries(dirs).map(part).join(' ')}}}`, variables: { owner, name } } });
    if (r.errors) throw new Error('GitHub could not read the website’s content. Please try again.');
    return Object.fromEntries(Object.keys(dirs).map((k) => [k, Object.fromEntries((r.data.repository[k]?.entries ?? []).filter((e) => e.name.endsWith('.json')).map((e) => [e.name.slice(0, -5), JSON.parse(e.object.text)]))]));
  }
  file(path) { return this.call(`/repos/${this.repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${this.branch}`, { raw: true }); }
  /** changes: [{path, text}] or [{path, blob}] or [{path, remove:true}]. Everything lands in one commit. */
  async publish(message, changes, tell) {
    const base = `/repos/${this.repo}/git`, tree = [], pics = changes.filter((c) => c.blob);
    for (const [i, c] of pics.entries()) {
      tell(`Uploading photo ${i + 1} of ${pics.length}…`);
      const content = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = no; f.readAsDataURL(c.blob); });
      const b = await this.call(`${base}/blobs`, { method: 'POST', body: { content, encoding: 'base64' } });
      tree.push({ path: c.path, mode: '100644', type: 'blob', sha: b.sha });
    }
    for (const c of changes) if (c.text) tree.push({ path: c.path, mode: '100644', type: 'blob', content: c.text }); else if (c.remove) tree.push({ path: c.path, mode: '100644', type: 'blob', sha: null });
    tell('Publishing…');
    for (let go = 0; ; go += 1) {
      const head = (await this.call(`${base}/ref/heads/${this.branch}`)).object.sha;
      const parent = await this.call(`${base}/commits/${head}`);
      const t = await this.call(`${base}/trees`, { method: 'POST', body: { base_tree: parent.tree.sha, tree } });
      const commit = await this.call(`${base}/commits`, { method: 'POST', body: { message, tree: t.sha, parents: [head] } });
      try { await this.call(`${base}/refs/heads/${this.branch}`, { method: 'PATCH', body: { sha: commit.sha } }); return commit.sha; } catch (e) { if (e.status !== 422 || go >= 2) throw e; }
    }
  }
}

/* ---------- The private preview ---------- */
/** Keeps entries and photos with the preview page, so they are there on every device of the person who owns it. */
class Shelf {
  constructor(db, assets) { this.db = db; this.assets = assets; this.pics = {}; this.words = {}; }
  /** Everything saved so far and not yet built into the site: { homes: { id: value or null } } */
  async load(kinds) {
    const out = {};
    for (const k of kinds) { const q = await this.db.collection(k).get(); out[k] = Object.fromEntries(q.docs.map((d) => [d.id, d.data()]).filter(([, d]) => !d.done).map(([id, d]) => { Object.assign(this.pics, d.pics ?? {}); if (d.words) this.words[id] = d.words; return [id, d.value ? structuredClone(d.value) : null]; })); }
    return out;
  }
  url(file) { return this.pics[file] && `/_blob/${this.pics[file]}`; }
  /** words: what the owner wrote, kept beside the listing so it can be written again. */
  async publish(kind, id, value, changes, tell, words) {
    const pics = changes.filter((c) => c.blob), used = {};
    let next = 0, sent = 0;
    const worker = async () => {
      while (next < pics.length) {
        const c = pics[next]; next += 1;
        let r; try { r = await this.assets.upload(c.blob, { type: 'image/jpeg' }); } catch (e) { if (e?.code !== 'store_unavailable') throw e; await new Promise((ok) => setTimeout(ok, 1500)); r = await this.assets.upload(c.blob, { type: 'image/jpeg' }); }
        this.pics[c.path.replace('src/assets/homes/', '')] = r.id; sent += 1; tell(`Uploading photos: ${sent} of ${pics.length}…`);
      }
    };
    try {
      if (pics.length) tell(`Uploading photos: 0 of ${pics.length}…`);
      await Promise.all([worker(), worker(), worker()]);
      for (const f of [...(value?.photos ?? []).map((p) => p.file), value?.plan]) if (f && this.pics[f]) used[f] = this.pics[f];
      const own = words || this.words[id] ? { ...this.words[id], ...words } : null;
      await this.db.doc(`${kind}/${id}`).set({ value: value ?? null, pics: used, words: own, done: false, saved: new Date().toISOString() });
      if (own) this.words[id] = own;
    } catch (e) { throw new Error(e?.code === 'quota_or_state' ? 'There is no room for more photos here. Ask Claude to move the saved homes to the website first.' : `That did not save. Check your internet and press the button again. (${e?.code ?? e?.message ?? 'unknown'})`); }
  }
}
/** The shelf, where there is one. Never waits longer than ten seconds. */
async function shelf() {
  if (!window.prosperoPreview || !window.claude?.use) return null;
  const wait = (name) => Promise.race([window.claude.use(name), new Promise((ok) => setTimeout(ok, 10000, null))]).catch(() => null);
  const [db, assets] = await Promise.all([wait('db'), wait('assets')]);
  return db && assets ? new Shelf(db, assets) : null;
}

/** Claude, where the page may ask. */
const claude = () => (window.prosperoPreview && window.claude?.use ? window.claude.use('sample').catch(() => null) : null);

/* ---------- Photos ---------- */
/** The photos side by side on a few numbered sheets, small, for Claude to look at. */
async function sheets(urls, most) {
  const side = urls.length > most * 9 ? 4 : 3, per = side * side, w = side === 3 ? 440 : 340, tall = w * 0.75, out = [];
  for (let at = 0; at < urls.length && out.length < most; at += per) {
    const some = urls.slice(at, at + per), c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = w * Math.min(side, some.length); c.height = tall * Math.ceil(some.length / side); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await Promise.all(some.map(async (url, i) => {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min((w - 8) / img.naturalWidth, (tall - 8) / img.naturalHeight), a = img.naturalWidth * k, b = img.naturalHeight * k, l = (i % side) * w, t = Math.floor(i / side) * tall;
      x.drawImage(img, l + (w - a) / 2, t + (tall - b) / 2, a, b);
      x.fillStyle = '#06162c'; x.fillRect(l, t, 64, 48); x.fillStyle = '#fff'; x.font = '600 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(at + i + 1), l + 32, t + 25);
    }));
    out.push(await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.8)));
  }
  return out;
}
/** Turns a phone photo upright, limits it to 2000 px and drops its hidden data, including where it was taken. */
async function prepare(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error(`${file.name} could not be opened. Save it as a JPEG and try again.`); }
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
  const small = Math.max(bmp.width, bmp.height) < 1100; bmp.close?.();
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.84));
  return { blob, url: URL.createObjectURL(blob), small };
}

/* ---------- The app ---------- */
function start(root) {
  setWords(JSON.parse(root.dataset.words));
  const T = tabs(JSON.parse(root.dataset.areas)), names = Object.fromEntries(JSON.parse(root.dataset.areas)), around = JSON.parse(root.dataset.places), arabic = around.names.ar, dollar = JSON.parse(root.dataset.dollar);
  const s = { hub: null, shelf: null, data: { homes: {}, places: {}, news: {} }, thumbs: {}, large: {}, tab: 'homes', q: '', area: '' };
  const dataUrl = root.dataset.src ?? '/admin/data.json';
  const say = (text, bad, link) => { bar.replaceChildren(text, ...(link ? [' ', h('a', { href: link }, 'See it')] : [])); bar.className = `say${bad ? ' bad' : ''}`; bar.hidden = !text; };
  const bar = h('p', { className: 'say', role: 'status', hidden: true });
  const body = h('div', { className: 'wrap' });
  const show = (...kids) => { body.replaceChildren(...kids.flat().filter(Boolean)); scrollTo(0, 0); };
  const thumb = (file) => {
    const img = h('img', { alt: '', loading: 'lazy' });
    if (s.shelf?.url(file)) img.src = s.shelf.url(file);
    else if (s.thumbs[file]) img.src = s.thumbs[file];
    else if (s.hub) s.hub.file(`src/assets/homes/${file}`).then((b) => { s.thumbs[file] = URL.createObjectURL(b); img.src = s.thumbs[file]; }).catch(() => {});
    return img;
  };

  /** The largest copy there is of a photo. */
  const fullSize = async (p) => p.url ?? s.shelf?.url(p.file) ?? window.prosperoLive?.large(p.file) ?? (s.hub ? (s.large[p.file] ??= URL.createObjectURL(await s.hub.file(`src/assets/homes/${p.file}`))) : null);

  function top() {
    return h('header', { className: 'admin-top' }, h('div', { className: 'wrap' },
      h('strong', {}, 'Listing manager'), h('a', { href: '/' }, 'See the site'),
      s.hub ? h('button', { type: 'button', onclick: () => { store.drop(KEY); s.hub = null; login(); } }, 'Sign out') : !root.dataset.demo && h('button', { type: 'button', onclick: login }, 'Sign in')));
  }
  function frame() { root.replaceChildren(top(), bar, body); }

  /* Sign in */
  function login() {
    frame(); say('');
    const input = h('input', { id: 'key', type: 'password', autocomplete: 'off', placeholder: 'github_pat_…', required: true }), keep = h('input', { type: 'checkbox', id: 'keep', checked: true });
    const [owner, repo] = root.dataset.repo.split('/');
    const make = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent('Prospero website')}&description=${encodeURIComponent('Lets the listing manager add and edit homes')}&target_name=${owner}&expires_in=366&contents=write`;
    show(h('div', { className: 'login' }, h('h1', {}, 'Sign in to manage your homes'),
      h('p', {}, 'You need an access key from GitHub, where the website is kept. You make it once.'),
      h('ol', {}, h('li', {}, h('a', { href: make, target: '_blank', rel: 'noopener' }, 'Open the key page on GitHub'), '. The name and permission are filled in for you.'), h('li', {}, 'Under Repository access, choose “Only select repositories” and pick ', h('strong', {}, repo), '.'), h('li', {}, 'Press Generate token, copy it and paste it here.')),
      h('form', { onsubmit: async (e) => { e.preventDefault(); const key = input.value.trim(); if (!key) return; say('Signing in…'); try { await enter(key); store.set(KEY, key, keep.checked); input.value = ''; list(); } catch (x) { say(x.message, true); } } },
        h('label', { htmlFor: 'key' }, 'Access key', input), h('label', { className: 'tick', htmlFor: 'keep' }, keep, 'Keep me signed in on this device'), h('button', { className: 'btn' }, 'Sign in')),
      h('p', { className: 'note' }, 'The key stays on this device and is sent only to GitHub. Anyone who has it can change the website, so do not share it.'),
      h('button', { type: 'button', className: 'btn line', onclick: demo }, 'Try it without signing in')));
  }
  async function enter(key) {
    const hub = new Hub(root.dataset.repo, key);
    await hub.check();
    s.data = await hub.load(Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.dir])));
    s.hub = hub; say('');
  }
  function demo() { s.hub = null; list(); }
  const news = () => (s.hub || s.shelf ? '' : 'This is a demo. Try anything you like, because nothing here is published.');

  /* Lists */
  function list() {
    frame();
    say(news());
    const tab = T[s.tab], isHome = s.tab === 'homes';
    const holder = h('ul', { className: isHome ? 'rows homes' : 'rows' }), count = h('p', { className: 'note', ariaLive: 'polite' });
    const draw = () => {
      const q = s.q.toLowerCase();
      const all = Object.entries(s.data[s.tab]).filter(([, d]) => (!s.area || d.area === s.area) && (!q || `${d.title ?? d.name} ${d.ref ?? ''} ${d.type ?? ''}`.toLowerCase().includes(q)));
      all.sort(([, a], [, b]) => (isHome ? Number(!!a.sample) - Number(!!b.sample) || b.updated.localeCompare(a.updated) || String(b.ref).localeCompare(String(a.ref), 'en', { numeric: true }) : s.tab === 'news' ? b.date.localeCompare(a.date) : a.name.localeCompare(b.name)));
      count.textContent = `${all.length} ${all.length === 1 ? tab.one : s.tab === 'news' ? 'news items' : `${tab.one}s`}`;
      holder.replaceChildren(...all.map(([id, d]) => row(id, d)));
    };
    const row = (id, d) => {
      const open = () => edit(s.tab, id);
      if (!isHome) return h('li', {}, h('button', { type: 'button', className: 'row-main', onclick: open }, h('strong', {}, d.title ?? d.name), h('span', {}, [names[d.area], d.type, s.tab === 'news' && d.date].filter(Boolean).join(', '))));
      const status = h('select', { ariaLabel: `Status of ${d.title}`, onchange: async () => { const before = d.status; const next = { ...s.data.homes[id], status: status.value, updated: today() }; await save('homes', id, next, [], `Mark ${d.ref} as ${status.value}`) || (status.value = before); } }, [['available', 'Available'], ['reserved', 'Reserved'], ['sold', 'Sold'], ['hidden', 'Hidden']].map(([v, l]) => h('option', { value: v, selected: v === d.status }, l)));
      return h('li', {}, h('button', { type: 'button', className: 'row-pic', onclick: open, ariaLabel: `Edit ${d.title}` }, d.photos[0]?.url ? h('img', { src: d.photos[0].url, alt: '' }) : d.photos[0] ? thumb(d.photos[0].file) : null),
        h('button', { type: 'button', className: 'row-main', onclick: open }, h('strong', {}, d.title), h('span', {}, `${d.ref}, ${names[d.area]}${d.sample ? ', sample' : ''}`), h('span', {}, priceOf(d))), status);
    };
    show(
      h('nav', { className: 'admin-tabs', ariaLabel: 'Sections' }, Object.entries(T).map(([k, v]) => h('button', { type: 'button', ariaPressed: String(k === s.tab), onclick: () => { s.tab = k; s.q = ''; list(); } }, v.label))),
      h('button', { type: 'button', className: 'btn add', onclick: () => edit(s.tab) }, `Add a ${tab.one}`),
      h('div', { className: 'find' }, h('label', { htmlFor: 'q' }, 'Search', h('input', { id: 'q', type: 'search', value: s.q, oninput: (e) => { s.q = e.target.value; draw(); } })),
        h('label', { htmlFor: 'in' }, 'Area', h('select', { id: 'in', onchange: (e) => { s.area = e.target.value; draw(); } }, h('option', { value: '' }, 'All areas'), Object.entries(names).map(([v, l]) => h('option', { value: v, selected: v === s.area }, l))))),
      count, holder);
    draw();
  }

  /* Form */
  function edit(tab, id) {
    const def = T[tab], isHome = tab === 'homes', was = id ? s.data[tab][id] : null;
    let d = structuredClone(was ?? blank[tab](s)), dirty = false;
    const mine = new Set(), setters = {}, facts = def.facts ?? [], groups = def.groups ?? [];
    const every = [...(def.words ?? []), ...facts, ...groups.flatMap((g) => g[1]), ...(def.more ?? []).flatMap((g) => g[1])];
    /* What an earlier version already says is never overwritten by reading the text again. */
    if (was && isHome) for (const f of every) if (![undefined, null, ''].includes(getPath(was, f.k))) mine.add(f.k);
    const draftId = `${tab}/${id ?? 'new'}`;
    try { const saved = JSON.parse(store.get(DRAFT) ?? 'null'); if (saved?.id === draftId && (s.hub || s.shelf)) { d = { ...d, ...saved.d }; for (const k of saved.mine ?? []) mine.add(k); dirty = true; } } catch { /* ignore a broken draft */ }
    if (isHome) d.photos = (was ?? d).photos.map((p) => ({ ...p }));
    const errors = h('div', { className: 'errors', tabIndex: -1, hidden: true });
    const side = h('aside', { className: 'peek' });
    const touch = () => { dirty = true; peek(); const { photos, plan, ...rest } = d; store.set(DRAFT, JSON.stringify({ id: draftId, d: rest, mine: [...mine] })); };
    /** Reads the header and the text again and fills in every fact the person has not set by hand. */
    const read = () => {
      const { usd, ...found } = readListing(d.title, d.description, { places: Object.entries(names), quarters: JSON.parse(root.dataset.quarters ?? '[]') });
      if (usd && !found.price) { const sum = usd * dollar.rate, step = 10 ** Math.max(0, Math.floor(Math.log10(sum)) - 2); found.price = Math.round(sum / step) * step; }
      for (const f of every) if (setters[f.k] && !mine.has(f.k) && !['title', 'description', 'status', 'ref', 'featured', 'sample', 'features', 'good', 'know', 'payment', 'floor', 'video'].includes(f.k) && !f.k.startsWith('ar.')) {
        const v = found[f.k] ?? (f.k === 'purpose' ? 'sale' : ['price', 'bedrooms', 'bathrooms', 'size'].includes(f.k) ? null : ['num', 'yard'].includes(f.t) ? undefined : '');
        if (getPath(d, f.k) !== v) { if (v === undefined) delete d[f.k]; else d[f.k] = v; setters[f.k](v); }
      }
      dollars.textContent = usd && !mine.has('price') ? `$${usd.toLocaleString('en-US')} at ${dollar.rate} pounds to the dollar, the rate of ${dollar.on}. Change it if you want another rate.` : ''; dollars.hidden = !dollars.textContent;
    };
    const dollars = h('span', { className: 'hint', hidden: true });

    const field = (f) => {
      const fid = `f-${f.k.replace('.', '-')}`, v = getPath(d, f.k), hint = f.hint && h('span', { className: 'hint', id: `${fid}-h` }, f.hint);
      const put = (x) => { mine.add(f.k); setPath(d, f.k, x); if (isHome && (f.k === 'title' || f.k === 'description')) read(); touch(); }, common = { id: fid, name: f.k, 'aria-describedby': f.hint ? `${fid}-h` : null, ...(f.k.startsWith('ar.') && { lang: 'ar', dir: 'rtl' }) };
      const label = f.plain ? h('span', { className: 'big' }, f.label) : h('span', {}, f.icon && sign(f.icon), f.label, f.req || f.icon ? null : h('small', {}, ' optional'));
      if (f.t === 'check') return h('label', { className: 'tick', htmlFor: fid }, h('input', { ...common, type: 'checkbox', checked: !!v, onchange: (e) => put(tab === 'homes' ? e.target.checked : e.target.checked || undefined) }), f.label);
      if (f.t === 'select') {
        const sel = h('select', { ...common, onchange: (e) => put(e.target.value) }, f.opts.map(([a, b]) => h('option', { value: a, selected: a === (v ?? '') }, b)));
        setters[f.k] = (x) => { sel.value = x ?? ''; };
        return h('label', { htmlFor: fid }, f.icon ? label : f.label, sel, hint);
      }
      if (f.t === 'area' || f.t === 'lines') return h('label', { className: 'wide', htmlFor: fid }, label, h('textarea', { ...common, rows: f.rows ?? (f.t === 'area' ? 5 : 3), placeholder: f.eg ?? '', value: f.t === 'lines' ? (v ?? []).join('\n') : v ?? '', oninput: (e) => put(f.t === 'lines' ? e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) : e.target.value.trim()) }), hint);
      if (f.t === 'chips') {
        const have = new Set(v ?? []), extra = h('input', { id: fid, placeholder: 'Add another and press Enter', enterKeyHint: 'done', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); const x = extra.value.trim(); if (x) { have.add(x); extra.value = ''; put([...have]); paint(); } } }, onblur: () => { const x = extra.value.trim(); if (x) { have.add(x); extra.value = ''; put([...have]); paint(); } } });
        const box = h('div', { className: 'chips-row' });
        const paint = () => box.replaceChildren(...[...new Set([...f.opts, ...have])].map((x) => h('button', { type: 'button', ariaPressed: String(have.has(x)), onclick: () => { have.has(x) ? have.delete(x) : have.add(x); put([...have]); paint(); } }, x)));
        paint(); return h('div', { className: 'wide' }, h('label', { htmlFor: fid }, label), box, extra);
      }
      /* A garden and its size. A size says that there is one, and there can be one before its size is known. */
      if (f.t === 'yard') {
        const has = h('select', { ...common, onchange: () => { if (!has.value) size.value = ''; put(has.value ? true : undefined); } }, h('option', { value: '' }, 'No garden'), h('option', { value: 'yes' }, 'Has a garden'));
        const size = h('input', { id: `${fid}-size`, name: `${f.k}-size`, inputMode: 'numeric', placeholder: 'If you know it', oninput: () => { const x = Number(size.value.replace(/[^\d]/g, '')); if (x) has.value = 'yes'; put(x || (has.value ? true : undefined)); }, onblur: () => setters[f.k](getPath(d, f.k)) });
        setters[f.k] = (x) => { has.value = x ? 'yes' : ''; size.value = x > 0 && x !== true ? Number(x).toLocaleString('en-US') : ''; };
        setters[f.k](v);
        const both = document.createDocumentFragment(); both.append(h('label', { htmlFor: fid }, label, has), h('label', { htmlFor: size.id }, h('span', {}, sign(f.icon), 'Garden size in m²'), size));
        return both;
      }
      if (f.t === 'money' || f.t === 'num') {
        const inp = h('input', { ...common, inputMode: 'numeric', value: v || v === 0 ? Number(v).toLocaleString('en-US') : '', oninput: () => { const x = inp.value.replace(/[^\d]/g, ''); put(x === '' ? (f.k === 'price' ? null : undefined) : Number(x)); }, onblur: () => { const x = getPath(d, f.k); inp.value = x || x === 0 ? Number(x).toLocaleString('en-US') : ''; } });
        setters[f.k] = (x) => { inp.value = x || x === 0 ? Number(x).toLocaleString('en-US') : ''; };
        return h('label', { htmlFor: fid }, label, inp, hint, f.k === 'price' && isHome && dollars);
      }
      const lid = f.opts && `${fid}-l`;
      const box = h('input', { ...common, type: f.t, list: lid, maxLength: f.max ?? 200, placeholder: f.eg ?? '', value: v ?? '', oninput: (e) => put(e.target.value.trim()) });
      setters[f.k] = (x) => { box.value = x ?? ''; };
      return h('label', { className: f.k === 'title' ? 'wide' : '', htmlFor: fid }, label, box, f.opts && h('datalist', { id: lid }, f.opts.map((o) => h('option', { value: o }))), hint);
    };

    /* Photos: exactly as they are, in the order of the numbers. Hold one and drag it to its place. A tap opens it as large as the screen, with what can be done with it. */
    const grid = h('ol', { className: 'pics' }), how = h('p', { className: 'hint how' });
    let placed = false;
    const move = (from, to) => { if (from !== to) { placed = true; d.photos.splice(to, 0, d.photos.splice(from, 1)[0]); touch(); } drawPhotos(); };
    const drawPhotos = () => {
      const n = d.photos.length;
      how.textContent = n > 1 ? 'Tap a photo to see it full size, name it or remove it. Hold one and drag it to change the order. Photo 1 is the cover.' : n ? 'This photo is the cover and the WhatsApp picture. Tap it to see it full size.' : '';
      grid.replaceChildren(...d.photos.map((p, i) => h('li', {}, h('button', { type: 'button', ariaLabel: `Photo ${i + 1} of ${n}${p.room ? `, ${p.room}` : ''}. Open it full size. Arrow keys move it.`, onclick: () => open(i) }, p.url ? h('img', { src: p.url, alt: '', draggable: false }) : thumb(p.file), h('b', {}, String(i + 1))))));
    };
    /** One photo as large as the screen. Swipe for the next one, tap to look closer. Everything here acts on the photo that shows. */
    const open = (first) => {
      let removed = null;
      const track = h('div', { className: 'viewer-track', tabIndex: 0 }), label = h('span', { ariaLive: 'polite' }), at = () => Math.min(d.photos.length - 1, Math.round(Math.abs(track.scrollLeft) / track.clientWidth) || 0);
      const go = (i, behavior = 'instant') => track.scrollTo({ left: i * track.clientWidth, behavior });
      const near = new IntersectionObserver((seen) => { for (const { isIntersecting, target } of seen) if (isIntersecting) { near.unobserve(target); fullSize(target.photo).then((src) => { if (src) target.querySelector('img').src = src; }).catch(() => {}); } }, { root: track, rootMargin: '0px 40%' });
      const closer = (fig, e) => {
        const img = fig.querySelector('img'), box = img.getBoundingClientRect();
        if (fig.classList.toggle('near')) {
          const ratio = img.naturalWidth / img.naturalHeight, wide = Math.min(box.width, box.height * ratio), to = Math.max(wide * 1.5, Math.min(img.naturalWidth, wide * 3));
          const x = (e.clientX - box.left - (box.width - wide) / 2) / wide, y = (e.clientY - box.top - (box.height - wide / ratio) / 2) / (wide / ratio);
          img.style.width = `${to}px`; fig.scrollTo(x * to - fig.clientWidth / 2, y * (to / ratio) - fig.clientHeight / 2);
        } else img.style.width = '';
      };
      const figure = (p) => { const f = h('figure', {}, p.url ? h('img', { src: p.url, alt: p.room ?? '' }) : thumb(p.file)); f.photo = p; f.addEventListener('click', (e) => { if (e.target.matches('img')) closer(f, e); }); near.observe(f); return f; };
      const act = (text, run) => h('button', { type: 'button', onclick: run }, text);
      const shift = (to) => { const from = at(), fig = track.children[from]; move(from, to); fig.remove(); track.insertBefore(fig, track.children[to] ?? null); go(to); show(); };
      const cover = act('Make it the cover', () => shift(0)), sooner = act('Move earlier', () => shift(at() - 1)), later = act('Move later', () => shift(at() + 1));
      const away = act('Remove', () => { const i = at(); removed = [d.photos.splice(i, 1)[0], i]; track.children[i].remove(); touch(); drawPhotos(); if (!d.photos.length) { dlg.close(); return; } go(Math.min(i, d.photos.length - 1)); show(); });
      const undo = act('Put it back', () => { const [p, i] = removed; removed = null; d.photos.splice(i, 0, p); track.insertBefore(figure(p), track.children[i] ?? null); touch(); drawPhotos(); go(i); show(); });
      const room = h('input', { id: 'room', list: 'rooms', placeholder: 'For example, Kitchen', oninput: () => { const p = d.photos[at()]; p.room = room.value.trim(); delete p.ar; touch(); } });
      const flat = (name, text, run) => { const b = h('button', { type: 'button', ariaLabel: text, onclick: run }); b.innerHTML = `<svg class="icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; return b; };
      const back = flat('back', 'Previous photo', () => go(at() - 1, 'smooth')), on = flat('arrow', 'Next photo', () => go(at() + 1, 'smooth')), shut = flat('close', 'Close', () => dlg.close());
      shut.dataset.close = '';
      const show = () => {
        const i = at(), n = d.photos.length;
        label.textContent = `Photo ${i + 1} of ${n}${i ? '' : ', cover'}`; back.disabled = !i; on.disabled = i === n - 1; cover.disabled = sooner.disabled = !i; later.disabled = i === n - 1; undo.hidden = !removed;
        if (document.activeElement !== room) room.value = d.photos[i].room ?? '';
        for (const [k, f] of [...track.children].entries()) if (k !== i && f.classList.contains('near')) { f.classList.remove('near'); f.querySelector('img').style.width = ''; }
      };
      const dlg = h('dialog', { className: 'viewer edit', ariaLabel: 'Photos of this home', onclose: () => { const i = at(); near.disconnect(); dlg.remove(); drawPhotos(); grid.children[i]?.querySelector('button').focus(); } },
        h('div', { className: 'viewer-top' }, back, label, on, shut), track,
        h('div', { className: 'look-tools' }, h('div', {}, cover, sooner, later, away, undo), h('label', { htmlFor: 'room' }, h('span', {}, 'What it shows', h('small', {}, ' optional')), room)));
      dlg.addEventListener('keydown', (e) => { if (e.target !== room && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(at() + (e.key === 'ArrowRight' ? 1 : -1), 'smooth'); } });
      track.addEventListener('scroll', () => { if (dlg.open) show(); }, { passive: true });
      track.append(...d.photos.map(figure)); root.append(dlg); dlg.showModal(); go(first); show(); track.focus();
    };
    dragOrder(grid, move);
    const add = async (files, to) => {
      let small = 0;
      for (const [i, f] of files.entries()) { say(`Opening photo ${i + 1} of ${files.length}…`); try { const p = await prepare(f); small += p.small; to({ ...p, room: '' }); drawPhotos(); } catch (x) { say(x.message, true); return; } }
      touch();
      say(small ? `${small} ${small === 1 ? 'photo is' : 'photos are'} quite small and may look soft on a computer.` : news());
    };
    const planBox = h('div');
    const drawPlan = () => planBox.replaceChildren(d.plan ? h('div', { className: 'plan-row' }, d.plan.url ? h('img', { src: d.plan.url, alt: 'Floor plan' }) : thumb(d.plan), h('button', { type: 'button', className: 'btn line small', onclick: () => { delete d.plan; touch(); drawPlan(); } }, 'Remove the floor plan'))
      : h('label', { className: 'btn line file' }, 'Add a floor plan', h('input', { type: 'file', accept: 'image/*', onchange: (e) => add([...e.target.files], (p) => { d.plan = p; drawPlan(); }) })));
    const photoGroup = isHome && h('section', { className: 'photo-step' }, h('h2', {}, 'Photos'),
      h('label', { className: 'btn file' }, 'Choose photos', h('input', { id: 'photos', type: 'file', accept: 'image/*', multiple: true, onchange: (e) => { const list = [...e.target.files]; e.target.value = ''; add(list, (p) => d.photos.push(p)); } })), how, grid, h('datalist', { id: 'rooms' }, rooms.map((r) => h('option', { value: r }))));

    /* The standard listing */
    const where = () => { const quarter = d.neighbourhood ?? '', ar = inLanguage({ ...d, photos: [], neighbourhood: quarter }, 'ar', '').neighbourhood; return { en: quarter, ar, place: names[d.area], placeAr: arabic[d.area] }; };
    /** Text as an owner or agent sends it: bars in the header, lists, shouted headings, or simply long. */
    const rough = (x) => x.title.includes('|') || x.description.length > 750 || /^\s*[-–—•*·▪✓✔✅]\s|^[^a-z\n]*[A-Z]{4}[^a-z\n]*$/m.test(x.description);
    let stop; // stops Claude
    const wait = (text, skip) => { say(text); bar.append(' ', h('button', { type: 'button', onclick: () => stop.abort() }, skip)); };
    /** Makes the standard listing out of words, the owner's own. Claude writes it where the page may ask. Without Claude it is made from the facts. Returns what the person should know. */
    const write = async (words, wish) => {
      const at = where(), plain = standard(words.title, words.description, d, at), n = d.photos.length, first = !id, short = 'Skip, use the short version';
      let made = { ...plain, photos: [] }, note = '';
      wait('Making the standard listing…', short);
      const ask = await claude();
      if (ask) {
        try {
          const room = (await ask.limits().catch(() => null))?.images, pages = room ? await sheets(d.photos.map((p) => p.url ?? thumb(p.file).src), Math.min(4, room.maxCount)).catch(() => []) : [];
          wait(pages.length ? 'Claude is looking at your photos and your text…' : 'Claude is reading your text…', short);
          let writing = false;
          const answer = await ask.json(brief(words.title, words.description, d, at, plain, pages.length ? n : 0, d.photos.map((p) => p.room), wish), { modelTier: 'default', signal: stop.signal, ...(pages.length && { images: pages }), onText: () => { if (!writing) { writing = true; wait('Claude is writing the listing in English and Arabic…', short); } } });
          made = checked(answer, words.title, words.description, d, plain, pages.length ? n : 0);
        } catch (x) {
          note = x?.code === 'cancelled' ? '' : ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled'].includes(x?.code) ? 'Claude was not allowed, so the text is the short version made from the facts. Reload the page to be asked again.' : 'Claude could not write it this time, so the text is the short version. To try again, open the home and press “Write it again with Claude”.';
        }
      }
      for (const [k, v] of Object.entries(made.facts ?? {})) if (!mine.has(k)) d[k] = v;
      for (const k of ['title', 'description', 'features', 'good', 'know']) if (!first || ['title', 'description'].includes(k) || !mine.has(k)) d[k] = made[k];
      d.ar = { headline: '', ...made.ar }; d.headline = '';
      for (const p of made.photos) { const pic = d.photos[p.n - 1]; if (!pic.room && p.room) { pic.room = p.room; if (p.ar) pic.ar = p.ar; } }
      if (first && !placed && made.photos.length) { const best = mix(made.photos).map((p) => d.photos[p.n - 1]); d.photos = [...best, ...d.photos.filter((p) => !best.includes(p))]; }
      return note;
    };

    /** What is closest to the home: Claude looks it up, and only places with a source or from our own guide stay. */
    const lookAround = async () => {
      const ask = await claude(); if (!ask) return;
      try {
        const search = !!(await ask.limits().catch(() => null))?.webSearch, close = [d.area, around.parts[d.area], ...(around.near[d.area] ?? [])];
        const guide = Object.values(s.data.places ?? {}).filter((p) => close.includes(p.area) && kindNames[p.kind] && !p.status).sort((a, b) => close.indexOf(a.area) - close.indexOf(b.area) || a.order - b.order).slice(0, 70).map((p) => ({ name: p.name, kind: p.kind, spot: p.spot, at: names[p.area] }));
        const { text, sources } = await ask(nearBrief(d, where(), around.regions[d.area], readMap(loc.text), guide, search), { signal: stop.signal, ...(search && { webSearch: true }) });
        const found = checkNear(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), guide, sources);
        if (found.length) d.nearby = found;
      } catch (x) { console.warn('Nearby places were not found', x?.code ?? x); }
    };
    /* Where it is. The exact point stays with the owner's words, and the page shows only the area until the owner ticks the box. */
    const kept = s.shelf?.words[id]?.location, loc = { text: kept?.text ?? d.map?.link ?? (d.map?.lat ? `${d.map.lat}, ${d.map.lng}` : ''), exact: kept?.exact ?? d.map?.exact ?? false }, locWas = JSON.stringify(loc);
    const locSay = h('p', { className: 'hint', id: 'loc-h' });
    const drawLoc = () => {
      const p = readMap(loc.text), short = isShort(loc.text);
      locSay.replaceChildren(...(p ? ['Found. ', h('a', { href: mapUrl({ ...p, exact: true }), target: '_blank', rel: 'noopener' }, 'Check it on the map')] : short ? ['This short link opens the map, but it hides the exact numbers. For the closest places, hold your finger on the home in Google Maps and copy the two numbers from the search box instead.'] : loc.text ? ['That is not a place on the map yet. Paste a Google Maps link, or two numbers like 27.4021, 33.6750.'] : ['In Google Maps, hold your finger on the home until a pin drops. Copy the two numbers from the search box and paste them here.']));
    };
    const here = document.featurePolicy?.allowsFeature?.('geolocation') !== false && navigator.geolocation && !s.shelf;
    const locBox = h('input', { id: 'f-location', name: 'location', value: loc.text, 'aria-describedby': 'loc-h', placeholder: '27.4021, 33.6750', autocomplete: 'off', oninput: (e) => { loc.text = e.target.value.trim(); dirty = true; drawLoc(); } });
    const locGroup = isHome && h('section', { className: 'loc-step' }, h('h2', {}, 'Where it is'), h('label', { htmlFor: 'f-location' }, h('span', {}, 'Location on the map', h('small', {}, ' optional')), locBox), locSay,
      here && h('button', { type: 'button', className: 'btn line small', onclick: () => navigator.geolocation.getCurrentPosition((g) => { loc.text = `${g.coords.latitude.toFixed(5)}, ${g.coords.longitude.toFixed(5)}`; locBox.value = loc.text; dirty = true; drawLoc(); }, () => { locSay.textContent = 'Your phone did not share its location.'; }, { enableHighAccuracy: true, timeout: 15000 }) }, 'I am at the home now'),
      h('label', { className: 'tick', htmlFor: 'f-exact' }, h('input', { id: 'f-exact', type: 'checkbox', checked: loc.exact, onchange: (e) => { loc.exact = e.target.checked; dirty = true; } }), 'Show buyers the exact spot'),
      h('p', { className: 'hint' }, 'Without the tick, buyers see the area and ask you for the exact spot on WhatsApp.'));
    if (isHome) drawLoc();

    /* What buyers will see */
    const peek = () => {
      if (!isHome) return;
      const cover = d.photos[0], place = names[d.area] ?? 'Place', w = id || !d.type || !d.area ? d : { ...d, title: standard(d.title, d.description, d, where()).title };
      const pic = cover ? (cover.url ? h('img', { src: cover.url, alt: '' }) : thumb(cover.file)) : h('div', { className: 'no-pic' }, 'Your first photo');
      side.replaceChildren(h('h2', {}, 'In their WhatsApp'), h('div', { className: 'bubble' }, h('div', { className: 'bubble-card' }, pic, h('p', {}, h('strong', {}, `${w.title || 'Header'}, ${place}`), h('br'), about(d).join(', '), h('br'), h('span', {}, 'prosperoproperties.org'))),
        h('p', { className: 'bubble-text' }, message(w, place))));
    };

    const check = () => {
      const bad = [];
      for (const f of every) {
        const v = getPath(d, f.k);
        if (f.req && (v === undefined || v === '' || v === null)) bad.push([f, `${f.label} is missing.`]);
        else if (f.t === 'url' && v && !/^https?:\/\/\S+\.\S+/.test(v)) bad.push([f, `${f.label} should start with https://`]);
        else if (f.min && v != null && v !== '' && v < f.min) bad.push([f, `${f.label} looks too small.`]);
      }
      if (isHome && !d.photos.length) bad.push([{ k: 'photos' }, 'Add at least one photo.']);
      if (isHome && Object.entries(s.data.homes).some(([k, x]) => k !== id && x.ref === d.ref)) bad.push([{ k: 'ref' }, `Reference ${d.ref} is already used by another home.`]);
      if (tab === 'news' && d.start && d.end && d.end < d.start) bad.push([{ k: 'end' }, 'The event ends before it starts.']);
      errors.hidden = !bad.length;
      if (isHome && bad.some(([f]) => def.more.some((g) => g[1].includes(f)))) more.open = true;
      errors.replaceChildren(...(bad.length ? [h('strong', {}, 'Almost there:'), h('ul', {}, bad.map(([f, m]) => h('li', {}, h('a', { href: `#f-${f.k.replace('.', '-')}`, onclick: (e) => { e.preventDefault(); const el = document.getElementById(f.k === 'photos' ? 'photos' : `f-${f.k.replace('.', '-')}`); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); } }, m))))] : []));
      if (bad.length) { errors.focus(); errors.scrollIntoView({ block: 'center' }); }
      return !bad.length;
    };
    const submit = async (e, again, wish) => {
      e.preventDefault();
      if (!check()) return;
      let words, note = '';
      if (isHome && (again || !id || ((d.title !== was.title || d.description !== was.description) && rough(d)))) {
        const same = id && d.title === was.title && d.description === was.description;
        words = (same && s.shelf?.words[id]) || { title: d.title, description: d.description };
        send.disabled = true; stop = new AbortController();
        const places = wish ? null : lookAround();
        note = await write(words, wish);
        if (places) { if (!stop.signal.aborted) wait('The text is ready. Claude is looking up the closest places…', 'Skip this'); await places; }
        send.disabled = false;
      } else if (isHome && JSON.stringify(loc) !== locWas && s.shelf) { send.disabled = true; stop = new AbortController(); wait('Claude is looking up the closest places…', 'Skip this'); await lookAround(); send.disabled = false; }
      if (isHome) { d.map = publicMap(loc.text, loc.exact); if (!d.map) delete d.map; if (loc.text || locWas !== JSON.stringify(loc)) words = { ...words, location: { ...loc } }; }
      const out = structuredClone({ ...d, photos: undefined, plan: undefined }), changes = [];
      if (out.title) out.title = out.title.trim().replace(/\s*\|\s*/g, '\u00a0| '); // no line starts with a bar
      let key = id;
      if (!key) { const stem = tab === 'news' ? `${d.date}-${slugify(d.title)}` : tab === 'places' ? `${d.area}--${slugify(d.name)}` : `${d.area}-${shortName(d.title, d.area) || slugify(`${d.type} ${d.ref}`)}`; key = stem; for (let n = 2; s.data[tab][key]; n += 1) key = `${stem}-${n}`; }
      if (isHome) {
        out.updated = today();
        const stamp = Date.now().toString(36);
        const place = (p, n) => { if (!p.blob) return p.file ?? p; const file = `${key}/${stamp}-${n}.jpg`; changes.push({ path: `src/assets/homes/${file}`, blob: p.blob }); s.thumbs[file] = p.url; return file; };
        out.photos = d.photos.map((p, i) => ({ file: place(p, String(i + 1).padStart(2, '0')), room: p.room ?? '', ...(p.ar && { ar: p.ar }) }));
        if (d.plan) out.plan = place(d.plan, 'plan'); else delete out.plan;
        const kept = new Set([...out.photos.map((p) => p.file), out.plan]);
        for (const f of [...(was?.photos ?? []).map((p) => p.file), was?.plan]) if (f && !kept.has(f) && !f.startsWith('samples/')) changes.push({ path: `src/assets/homes/${f}`, remove: true });
      } else { delete out.photos; delete out.plan; }
      send.disabled = true;
      const ok = await save(tab, key, out, changes, `${id ? 'Update' : 'Add'} ${def.one}: ${out.title ?? out.name}`, words);
      send.disabled = false;
      if (ok) { store.drop(DRAFT); list(); say(note ? `${ok} ${note}` : ok, false, s.shelf && isHome ? `#homes-${key}` : ''); }
    };
    const send = h('button', { className: 'btn' }, id ? 'Save changes' : isHome ? 'Add this home' : `Publish this ${def.one}`);
    const wishBox = h('textarea', { id: 'f-wish', rows: 2, placeholder: 'For example: say more about the terrace' });
    const redo = isHome && id && !!s.shelf && h('div', { className: 'redo' }, h('label', { htmlFor: 'f-wish' }, h('span', {}, 'Tell Claude what to change', h('small', {}, ' optional')), wishBox), h('button', { type: 'button', className: 'btn line small', onclick: (e) => submit(e, true, wishBox.value.trim()) }, 'Write it again with Claude'), h('span', { className: 'hint' }, 'Claude writes the listing again from your text and the photos, in English and Arabic, and saves it. The order of the photos stays.'));
    const how2 = isHome && !id && h('p', { className: 'hint' }, 'Paste it as you have it. Claude turns it into a standard listing in English and Arabic, puts the best photo first and finds the closest restaurants. If you drag the photos, your order stays.');
    const section = ([t, fs]) => h('section', {}, t && h('h2', {}, t), h('div', { className: 'fields' }, fs.map(field)));
    const more = isHome && h('details', { className: 'more-fields' }, h('summary', {}, 'More details, if you want them'), def.more.map(section), planBox);
    let armed = false;
    const del = id && h('button', { type: 'button', className: 'btn line danger', onclick: async () => {
      if (!armed) { armed = true; del.textContent = 'Press again to delete for good'; setTimeout(() => { armed = false; del.textContent = `Delete this ${def.one}`; }, 4000); return; }
      const gone = isHome ? [...was.photos.map((p) => p.file), was.plan].filter((f) => f && !f.startsWith('samples/')).map((f) => ({ path: `src/assets/homes/${f}`, remove: true })) : [];
      const ok = await save(tab, id, null, gone, `Delete ${def.one}: ${was.title ?? was.name}`);
      if (ok) { store.drop(DRAFT); list(); say(ok); }
    } }, `Delete this ${def.one}`);
    let leaving = false;
    const back = h('button', { type: 'button', className: 'back', onclick: () => { if (dirty && !leaving) { leaving = true; back.textContent = 'Leave without saving? Press again'; setTimeout(() => { leaving = false; back.textContent = 'Back to the list'; }, 4000); return; } store.drop(DRAFT); list(); } }, 'Back to the list');
    show(back, h('h1', {}, id ? d.title || d.name : `Add a ${def.one}`),
      h('form', { className: `editor${isHome ? ' two' : ''}`, noValidate: true, onsubmit: submit },
        h('div', {}, errors, photoGroup, isHome && h('section', { className: 'words-step' }, def.words.map(field), how2, redo),
          isHome && h('section', {}, h('h2', {}, 'The facts'), h('p', { className: 'hint' }, 'Read from your text. Change anything that is not right.'), h('div', { className: 'fact-fields' }, facts.map(field))), locGroup,
          more, groups.map(section), h('div', { className: 'send' }, send), del), isHome && side));
    if (isHome) { drawPhotos(); drawPlan(); read(); peek(); }
  }

  /** Saves one entry. Returns the message to show, or false when it failed. */
  async function save(tab, id, value, extra, note, words) {
    const path = `${T[tab].dir}/${id}.json`;
    if (s.hub) {
      try { await s.hub.publish(note, [...extra, value ? { path, text: `${JSON.stringify(value, null, 2)}\n` } : { path, remove: true }], say); } catch (x) { say(x.message, true); return false; }
    } else if (s.shelf) {
      try { await s.shelf.publish(tab, id, value, extra, say, words); } catch (x) { say(x.message, true); return false; }
    }
    if (value) s.data[tab][id] = value; else delete s.data[tab][id];
    if (tab === 'homes') reflect(id, value);
    const done = s.hub ? 'Published. The website updates itself in about two minutes.' : s.shelf ? (!value ? 'Removed from this preview.' : value.status === 'hidden' ? 'Saved. It is hidden now.' : 'Saved. It is in this preview now.') : 'Saved in this demo only. Nothing was published.';
    say(done); return done;
  }

  /** In the preview, a home saved here gets its page and its cards at once. On the website the next build does that. */
  const reflect = (id, value) => window.prosperoLive?.put(id, value, s.shelf ?? { url: (f) => s.thumbs[f] });

  (async () => {
    frame(); show(h('p', {}, 'Opening the listing manager…'));
    try { const r = await fetch(dataUrl); const j = await r.json(); s.thumbs = j.thumbs; s.data = { homes: j.homes, places: j.places, news: j.news }; } catch { /* signing in loads the content instead */ }
    if (root.dataset.demo) {
      s.shelf = await shelf().catch(() => null);
      if (s.shelf) try { const kept = await s.shelf.load(Object.keys(T)); for (const [k, all] of Object.entries(kept)) for (const [id, v] of Object.entries(all)) if (v) s.data[k][id] = v; else delete s.data[k][id]; } catch { s.shelf = null; }
      demo(); return;
    }
    const key = store.get(KEY);
    if (key) { try { await enter(key); list(); return; } catch (x) { login(); say(x.message, true); return; } }
    login();
  })();
}
window.prosperoAdmin = (root = document) => { const el = root.querySelector('[data-admin]'); if (el && !el.dataset.on) { el.dataset.on = '1'; start(el); } };

/* ---------- The preview's own pages ---------- */
const mainOf = (html) => new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html').querySelector('main');
/** Puts saved homes into the preview's pages: a page of their own, and a card wherever homes are listed. */
async function live() {
  const { pages } = await window.prosperoPreview, plain = Object.fromEntries(Object.entries(pages).map(([k, p]) => [k, p.main]));
  const el = mainOf(plain.admin).querySelector('[data-admin]'), { names, parts, regions } = JSON.parse(el.dataset.places), added = new Map(), large = {};
  setWords(JSON.parse(el.dataset.words));
  const built = await (await fetch(el.dataset.src)).json();
  for (const [id, x] of Object.entries(built.homes)) if (plain[`homes-${id}`]) for (const [i, f] of [...mainOf(plain[`homes-${id}`]).querySelectorAll('.viewer-track img')].entries()) if (x.photos[i]) large[x.photos[i].file] = { src: f.dataset.src, w: f.getAttribute('width'), h: f.getAttribute('height') };
  const draw = () => {
    for (const k of Object.keys(pages)) if (plain[k]) pages[k].main = plain[k]; else delete pages[k];
    for (const [id, { home, src }] of added) for (const lang of ['en', 'ar']) {
      const at = lang === 'ar' ? 'ar-' : '', isOne = (k) => k.startsWith(`${at}homes-`), front = lang === 'ar' ? 'ar' : 'home';
      const key = `${at}homes-${id}`, before = built.homes[id], from = home ?? before, places = [...new Set([from.area, parts[from.area], before?.area, parts[before?.area]].filter(Boolean))], gone = !home || home.status === 'hidden';
      const near = plain[key] ?? Object.entries(plain).find(([k, m]) => isOne(k) && m.includes(`href="#${at}${from.area}-homes">`))?.[1], some = Object.keys(plain).find(isOne);
      const ctx = { lang, place: names[lang][from.area], town: `${names.en[from.area]}, ${regions[from.area]}`, areas: places.join(' '), href: `#${key}`, path: `/homes/${id}/`, sameArea: !!near, sameHome: !!plain[key], number: el.dataset.whatsapp, site: el.dataset.site, src, dims: (f) => large[f] };
      if (gone) delete pages[key]; else pages[key] = { body: pages[some]?.body ?? 'has-bar', main: homePage(near ?? plain[some], home, ctx) };
      for (const k of [front, `${at}homes`, ...places.flatMap((a) => [`${at}${a}`, `${at}${a}-homes`])]) {
        if (!pages[k]) continue;
        const m = mainOf(pages[k].main), like = plain[k].includes('<article class="home"') ? plain[k] : plain[`${at}homes`], box = m.querySelector('[data-grid], .spread, .grid'), old = [...m.querySelectorAll('article.home')].filter((a) => a.querySelector('.strip').getAttribute('href') === `#${key}`);
        if (gone) for (const a of old) a.remove();
        else if (old.length) for (const a of old) a.replaceWith(homeCard(like, home, ctx));
        else if (box) { const had = box.querySelectorAll('article.home'); box.prepend(homeCard(like, home, ctx)); if (k === front && had.length > 3) had[had.length - 1].remove(); }
        pages[k].main = m.innerHTML;
      }
    }
  };
  const put = (id, home, kept) => { added.delete(id); added.set(id, { home, src: (f) => kept?.url(f) ?? large[f]?.src ?? built.thumbs[f] ?? '' }); draw(); };
  window.prosperoLive = { put, large: (f) => large[f]?.src };
  const s = await shelf().catch(() => null), kept = s ? (await s.load(['homes'])).homes : {}, all = Object.entries(kept);
  /* What was found nearby since the last save is shown too. */
  for (const [id, v] of all) if (v || built.homes[id]) put(id, v && { nearby: built.homes[id]?.nearby, ...v }, s);
  if (all.length) window.prosperoShow();
}
window.prosperoAdmin();
if (window.prosperoPreview) live().catch((e) => console.error('Saved homes could not be shown', e));
