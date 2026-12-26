/**
 * The listing manager. To add a home you need three things: the photos, a header and the text. The facts are read from the text.
 * On the website it talks only to the GitHub API: each save is one commit, and the host then rebuilds the site.
 * In the private preview it saves on the preview's own shelf instead. With neither it is a demo and saves nothing.
 */
import { icons } from '../lib/icons';
import { readListing } from '../lib/listing-text.js';
import { about, homeCard, homePage, message, price as priceOf } from './home-view.js';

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
      { k: 'pool', label: 'Pool', icon: 'pool', t: 'select', opts: [['', 'No pool'], ['private', 'Private'], ['shared', 'Shared']] }, { k: 'view', label: 'View', icon: 'view', t: 'text', opts: ['Sea', 'Lake', 'Lagoon', 'Golf course', 'Garden', 'Park', 'Pool', 'Marina', 'Street'] },
      { k: 'furnished', label: 'Furniture', icon: 'sofa', t: 'text', opts: ['Furnished', 'Unfurnished', 'Partly furnished'] }, { k: 'finishing', label: 'Finishing', icon: 'finishing', t: 'text', opts: ['Fully finished', 'Semi-finished', 'Core and shell'] },
    ],
    more: [
      ['', [
        { k: 'neighbourhood', label: 'Neighbourhood or phase', t: 'text' }, { k: 'garden', label: 'Garden in m²', t: 'num', min: 1 }, { k: 'terrace', label: 'Terrace in m²', t: 'num', min: 1 }, { k: 'parking', label: 'Parking spaces', t: 'num' },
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
  constructor(db, assets) { this.db = db; this.assets = assets; this.pics = {}; }
  /** Everything saved so far and not yet built into the site: { homes: { id: value or null } } */
  async load(kinds) {
    const out = {};
    for (const k of kinds) { const q = await this.db.collection(k).get(); out[k] = Object.fromEntries(q.docs.map((d) => [d.id, d.data()]).filter(([, d]) => !d.done).map(([id, d]) => { Object.assign(this.pics, d.pics ?? {}); return [id, d.value ? structuredClone(d.value) : null]; })); }
    return out;
  }
  url(file) { return this.pics[file] && `/_blob/${this.pics[file]}`; }
  async publish(kind, id, value, changes, tell) {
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
      await this.db.doc(`${kind}/${id}`).set({ value: value ?? null, pics: used, done: false, saved: new Date().toISOString() });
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

/* ---------- Photos ---------- */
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
  const T = tabs(JSON.parse(root.dataset.areas)), names = Object.fromEntries(JSON.parse(root.dataset.areas));
  const s = { hub: null, shelf: null, data: { homes: {}, places: {}, news: {} }, thumbs: {}, tab: 'homes', q: '', area: '' };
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
      for (const f of every) if (setters[f.k] && !mine.has(f.k) && !['title', 'description', 'status', 'ref', 'featured', 'sample', 'features', 'good', 'know', 'payment', 'floor', 'video'].includes(f.k) && !f.k.startsWith('ar.')) {
        const v = found[f.k] ?? (f.k === 'purpose' ? 'sale' : ['price', 'bedrooms', 'bathrooms', 'size'].includes(f.k) ? null : f.t === 'num' ? undefined : '');
        if (getPath(d, f.k) !== v) { if (v === undefined) delete d[f.k]; else d[f.k] = v; setters[f.k](v); }
      }
      dollars.textContent = usd && !d.price ? `Your text says $${usd.toLocaleString('en-US')}. Write the price in pounds here.` : ''; dollars.hidden = !dollars.textContent;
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

    /* Photos: exactly as they are, in the order of the numbers. Tap one to move or remove it. */
    const grid = h('ol', { className: 'pics' }), tools = h('div', { className: 'pic-tools', hidden: true });
    let at = -1, order = null;
    const drawPhotos = () => {
      const pick = (i) => {
        if (!order) { at = at === i ? -1 : i; drawPhotos(); return; }
        const k = order.indexOf(d.photos[i]); if (k < 0) order.push(d.photos[i]); else order.splice(k, 1);
        drawPhotos();
      };
      grid.replaceChildren(...d.photos.map((p, i) => {
        const nth = order ? order.indexOf(p) + 1 : i + 1;
        return h('li', {}, h('button', { type: 'button', className: order && !nth ? 'dim' : '', ariaPressed: String(order ? nth > 0 : at === i), ariaLabel: `Photo ${i + 1}${p.room ? `, ${p.room}` : ''}`, onclick: () => pick(i) }, p.url ? h('img', { src: p.url, alt: '' }) : thumb(p.file), nth > 0 && h('b', {}, String(nth))));
      }));
      sort.hidden = d.photos.length < 2; sort.textContent = order ? 'Done' : 'Change the order';
      tools.hidden = !d.photos.length;
      if (order) { tools.replaceChildren(h('p', {}, order.length ? `${order.length} chosen. Tap the next one, or press Done.` : 'Tap the photos in the order you want. The first one becomes the cover.')); return; }
      if (at < 0 || at >= d.photos.length) { tools.replaceChildren(h('p', { className: 'hint' }, d.photos.length ? 'Photo 1 is the cover and the WhatsApp picture. Tap a photo to move or remove it.' : '')); return; }
      const p = d.photos[at], go = (to) => { d.photos.splice(to, 0, d.photos.splice(at, 1)[0]); at = to; touch(); drawPhotos(); };
      tools.replaceChildren(h('p', {}, `Photo ${at + 1} of ${d.photos.length}`),
        h('div', {}, h('button', { type: 'button', disabled: at === 0, onclick: () => go(0) }, 'Make it the cover'), h('button', { type: 'button', disabled: at === 0, onclick: () => go(at - 1) }, 'Earlier'), h('button', { type: 'button', disabled: at === d.photos.length - 1, onclick: () => go(at + 1) }, 'Later'), h('button', { type: 'button', onclick: () => { d.photos.splice(at, 1); at = -1; touch(); drawPhotos(); } }, 'Remove')),
        h('label', { htmlFor: 'room' }, h('span', {}, 'What it shows', h('small', {}, ' optional')), h('input', { id: 'room', list: 'rooms', value: p.room ?? '', placeholder: 'For example, Kitchen', oninput: (e) => { p.room = e.target.value.trim(); touch(); } })));
    };
    const sort = h('button', { type: 'button', className: 'back sort', onclick: () => { if (order) { d.photos = [...order, ...d.photos.filter((p) => !order.includes(p))]; order = null; at = -1; touch(); } else { order = []; at = -1; } drawPhotos(); } }, 'Change the order');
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
      h('label', { className: 'btn file' }, 'Choose photos', h('input', { id: 'photos', type: 'file', accept: 'image/*', multiple: true, onchange: (e) => { const list = [...e.target.files]; e.target.value = ''; add(list, (p) => d.photos.push(p)); } })), grid, tools, sort, h('datalist', { id: 'rooms' }, rooms.map((r) => h('option', { value: r }))));

    /* What buyers will see */
    const peek = () => {
      if (!isHome) return;
      const cover = d.photos[0], place = names[d.area] ?? 'Place';
      const pic = cover ? (cover.url ? h('img', { src: cover.url, alt: '' }) : thumb(cover.file)) : h('div', { className: 'no-pic' }, 'Your first photo');
      side.replaceChildren(h('h2', {}, 'In their WhatsApp'), h('div', { className: 'bubble' }, h('div', { className: 'bubble-card' }, pic, h('p', {}, h('strong', {}, `${d.title || 'Header'}, ${place}`), h('br'), about(d).join(', '), h('br'), h('span', {}, 'prosperoproperties.org'))),
        h('p', { className: 'bubble-text' }, message(d, place))));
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
    const submit = async (e) => {
      e.preventDefault();
      if (!check()) return;
      const out = structuredClone({ ...d, photos: undefined, plan: undefined }), changes = [];
      if (out.title) out.title = out.title.trim().replace(/\s*\|\s*/g, '\u00a0| '); // no line starts with a bar
      let key = id;
      if (!key) { const stem = tab === 'news' ? `${d.date}-${slugify(d.title)}` : tab === 'places' ? `${d.area}--${slugify(d.name)}` : `${d.area}-${slugify(d.title) || slugify(`${d.type} ${d.ref}`)}`; key = stem; for (let n = 2; s.data[tab][key]; n += 1) key = `${stem}-${n}`; }
      if (isHome) {
        out.updated = today();
        const stamp = Date.now().toString(36);
        const place = (p, n) => { if (!p.blob) return p.file ?? p; const file = `${key}/${stamp}-${n}.jpg`; changes.push({ path: `src/assets/homes/${file}`, blob: p.blob }); s.thumbs[file] = p.url; return file; };
        out.photos = d.photos.map((p, i) => ({ file: place(p, String(i + 1).padStart(2, '0')), room: p.room ?? '' }));
        if (d.plan) out.plan = place(d.plan, 'plan'); else delete out.plan;
        const kept = new Set([...out.photos.map((p) => p.file), out.plan]);
        for (const f of [...(was?.photos ?? []).map((p) => p.file), was?.plan]) if (f && !kept.has(f) && !f.startsWith('samples/')) changes.push({ path: `src/assets/homes/${f}`, remove: true });
      } else { delete out.photos; delete out.plan; }
      send.disabled = true;
      const ok = await save(tab, key, out, changes, `${id ? 'Update' : 'Add'} ${def.one}: ${out.title ?? out.name}`);
      send.disabled = false;
      if (ok) { store.drop(DRAFT); list(); say(ok, false, s.shelf && isHome ? `#homes-${key}` : ''); }
    };
    const send = h('button', { className: 'btn' }, id ? 'Save changes' : isHome ? 'Add this home' : `Publish this ${def.one}`);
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
        h('div', {}, errors, photoGroup, isHome && h('section', { className: 'words-step' }, def.words.map(field)),
          isHome && h('section', {}, h('h2', {}, 'The facts'), h('p', { className: 'hint' }, 'Read from your text. Change anything that is not right.'), h('div', { className: 'fact-fields' }, facts.map(field))),
          more, groups.map(section), h('div', { className: 'send' }, send, del)), isHome && side));
    if (isHome) { drawPhotos(); drawPlan(); read(); peek(); }
  }

  /** Saves one entry. Returns the message to show, or false when it failed. */
  async function save(tab, id, value, extra, note) {
    const path = `${T[tab].dir}/${id}.json`;
    if (s.hub) {
      try { await s.hub.publish(note, [...extra, value ? { path, text: `${JSON.stringify(value, null, 2)}\n` } : { path, remove: true }], say); } catch (x) { say(x.message, true); return false; }
    } else if (s.shelf) {
      try { await s.shelf.publish(tab, id, value, extra, say); } catch (x) { say(x.message, true); return false; }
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
  const { pages } = await window.prosperoPreview, plain = Object.fromEntries(Object.entries(pages).map(([k, p]) => [k, p.main])), isHome = (k) => k.startsWith('homes-');
  const el = mainOf(plain.admin).querySelector('[data-admin]'), { names, parts } = JSON.parse(el.dataset.places), added = new Map(), large = {};
  const built = await (await fetch(el.dataset.src)).json();
  for (const [id, x] of Object.entries(built.homes)) if (plain[`homes-${id}`]) for (const [i, f] of [...mainOf(plain[`homes-${id}`]).querySelectorAll('.viewer-track img')].entries()) if (x.photos[i]) large[x.photos[i].file] = f.dataset.src;
  const draw = () => {
    for (const k of Object.keys(pages)) if (plain[k]) pages[k].main = plain[k]; else delete pages[k];
    for (const [id, { home, src }] of added) {
      const key = `homes-${id}`, before = built.homes[id], from = home ?? before, places = [...new Set([from.area, parts[from.area], before?.area, parts[before?.area]].filter(Boolean))], gone = !home || home.status === 'hidden';
      const near = plain[key] ?? Object.entries(plain).find(([k, m]) => isHome(k) && m.includes(`href="#${from.area}-homes">`))?.[1], some = Object.keys(pages).find(isHome);
      const ctx = { place: names[from.area], areas: places.join(' '), href: `#${key}`, path: `/homes/${id}/`, sameArea: !!near, sameHome: !!plain[key], number: el.dataset.whatsapp, site: el.dataset.site, src };
      if (gone) delete pages[key]; else pages[key] = { body: pages[some].body, main: homePage(near ?? plain[some], home, ctx) };
      for (const k of ['home', 'homes', ...places.flatMap((a) => [a, `${a}-homes`])]) {
        if (!pages[k]) continue;
        const m = mainOf(pages[k].main), like = plain[k].includes('<article class="home"') ? plain[k] : plain.homes, box = m.querySelector('[data-grid], .spread, .grid'), old = [...m.querySelectorAll('article.home')].filter((a) => a.querySelector('.strip').getAttribute('href') === `#${key}`);
        if (gone) for (const a of old) a.remove();
        else if (old.length) for (const a of old) a.replaceWith(homeCard(like, home, ctx));
        else if (box) { const had = box.querySelectorAll('article.home'); box.prepend(homeCard(like, home, ctx)); if (k === 'home' && had.length > 3) had[had.length - 1].remove(); }
        pages[k].main = m.innerHTML;
      }
    }
  };
  const put = (id, home, kept) => { added.delete(id); added.set(id, { home, src: (f) => kept?.url(f) ?? large[f] ?? built.thumbs[f] ?? '' }); draw(); };
  window.prosperoLive = { put };
  const s = await shelf().catch(() => null), kept = s ? (await s.load(['homes'])).homes : {}, all = Object.entries(kept);
  for (const [id, v] of all) if (v || built.homes[id]) put(id, v, s);
  if (all.length) window.prosperoShow();
}
window.prosperoAdmin();
if (window.prosperoPreview) live().catch((e) => console.error('Saved homes could not be shown', e));
