/**
 * The listing manager. It runs in the owner's browser and talks only to the GitHub API.
 * Each save is one commit; the host then rebuilds the site. With no access key it runs as a demo and saves nothing.
 */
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
const egp = (n) => `EGP ${Number(n).toLocaleString('en-US')}`;
const getPath = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
const setPath = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); const t = ks.reduce((x, k) => (x[k] ??= {}), o); if (v === undefined || v === '') delete t[last]; else t[last] = v; };

/* ---------- What can be edited. Keep in step with src/content.config.ts ---------- */
const types = ['Villa', 'Twin house', 'Townhouse', 'Apartment', 'Penthouse', 'Duplex', 'Chalet', 'Studio'];
const rooms = ['Living room', 'Kitchen', 'Dining room', 'Main bedroom', 'Bedroom', 'Bathroom', 'Garden', 'Pool', 'Terrace', 'Roof terrace', 'View', 'Front of the house', 'Entrance', 'Office', 'Parking', 'Building', 'Evening'];
const extras = ['Balcony', 'Roof terrace', 'Lake front', 'Lagoon front', 'Golf front', 'Corner plot', 'Fitted kitchen', 'Central air conditioning', 'Staff room', 'Storage', 'Lift', 'Covered parking', 'Solar panels', 'Smart home', 'Pets welcome'];
const tabs = (areas) => ({
  homes: {
    label: 'Homes', one: 'home', dir: 'src/content/homes',
    groups: [
      ['The basics', [
        { k: 'title', label: 'Title', t: 'text', req: true, max: 70, hint: 'What makes it different, in a few words. For example, Garden villa with a private pool.' },
        { k: 'area', label: 'Area', t: 'select', opts: areas, req: true }, { k: 'neighbourhood', label: 'Neighbourhood or phase', t: 'text' },
        { k: 'type', label: 'Type', t: 'select', opts: types.map((x) => [x, x]), req: true }, { k: 'purpose', label: 'For', t: 'select', opts: [['sale', 'Sale'], ['rent', 'Rent, per month']], req: true },
        { k: 'price', label: 'Price in EGP', t: 'money', hint: 'Leave empty to show “Price on request”.' },
        { k: 'bedrooms', label: 'Bedrooms', t: 'num', hint: 'Use 0 for a studio. Leave empty if you do not know yet.' }, { k: 'bathrooms', label: 'Bathrooms', t: 'num' },
        { k: 'size', label: 'Built area in m²', t: 'num', min: 10 }, { k: 'land', label: 'Land in m²', t: 'num', min: 1 },
        { k: 'garden', label: 'Garden in m²', t: 'num', min: 1 }, { k: 'terrace', label: 'Terrace in m²', t: 'num', min: 1 },
        { k: 'pool', label: 'Pool', t: 'select', opts: [['', 'No pool'], ['private', 'Private pool'], ['shared', 'Shared pool']] }, { k: 'parking', label: 'Parking spaces', t: 'num' },
        { k: 'status', label: 'Status', t: 'select', opts: [['available', 'Available'], ['reserved', 'Reserved'], ['sold', 'Sold'], ['hidden', 'Hidden from the site']], req: true },
        { k: 'featured', label: 'Show on the home page', t: 'check' },
      ]],
      ['The words', [
        { k: 'headline', label: 'One line that sells it', t: 'text', max: 90 }, { k: 'description', label: 'Description', t: 'area', hint: 'Say what a visitor would notice: light, views, how the rooms connect.' },
        { k: 'good', label: 'What we like, one per line', t: 'lines' }, { k: 'know', label: 'Worth knowing, one per line', t: 'lines', hint: 'One honest note builds trust.' },
        { k: 'features', label: 'Features', t: 'chips', opts: extras },
      ]],
      ['For the Arabic site', [
        { k: 'ar.title', label: 'Title in Arabic', t: 'text', max: 70, hint: 'Without it, the Arabic page makes a title from the type, bedrooms and place.' },
        { k: 'ar.description', label: 'Description in Arabic', t: 'area', hint: 'Without it, the Arabic page shows the description above. Rooms, features and prices turn into Arabic by themselves.' },
        { k: 'ar.good', label: 'What we like, in Arabic, one per line', t: 'lines' }, { k: 'ar.know', label: 'Worth knowing, in Arabic, one per line', t: 'lines' },
      ]],
      ['More details', [
        { k: 'floor', label: 'Floor', t: 'text' }, { k: 'view', label: 'View', t: 'text', opts: ['Garden', 'Lake', 'Pool', 'Park', 'Golf course', 'Sea', 'Lagoon', 'Street'] }, { k: 'finishing', label: 'Finishing', t: 'text', opts: ['Fully finished', 'Semi-finished', 'Core and shell'] },
        { k: 'furnished', label: 'Furniture', t: 'text', opts: ['Furnished', 'Unfurnished', 'Partly furnished'] }, { k: 'delivery', label: 'Handover', t: 'text', opts: ['Ready to move'] }, { k: 'payment', label: 'Payment', t: 'text' },
        { k: 'video', label: 'Video link', t: 'url' }, { k: 'ref', label: 'Reference', t: 'text', req: true }, { k: 'sample', label: 'This is a sample, not a real home', t: 'check' },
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
  homes: (s) => ({ sample: false, status: 'available', ref: nextRef(s), title: '', area: 'mivida', type: 'Apartment', purpose: 'sale', price: null, bedrooms: 3, bathrooms: 2, size: null, parking: 1, featured: false, good: [], know: [], features: [], photos: [], updated: today() }),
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
  const s = { hub: null, data: { homes: {}, places: {}, news: {} }, thumbs: {}, tab: 'homes', q: '', area: '' };
  const dataUrl = root.dataset.src ?? '/admin/data.json';
  const say = (text, bad) => { bar.textContent = text; bar.className = `say${bad ? ' bad' : ''}`; bar.hidden = !text; };
  const bar = h('p', { className: 'say', role: 'status', hidden: true });
  const body = h('div', { className: 'wrap' });
  const show = (...kids) => { body.replaceChildren(...kids.flat().filter(Boolean)); scrollTo(0, 0); };
  const thumb = (file) => {
    const img = h('img', { alt: '', loading: 'lazy' });
    if (s.thumbs[file]) img.src = s.thumbs[file];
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

  /* Lists */
  function list() {
    frame();
    say(s.hub ? '' : 'This is a demo. Try anything you like, because nothing here is published.');
    const tab = T[s.tab], isHome = s.tab === 'homes';
    const holder = h('ul', { className: isHome ? 'rows homes' : 'rows' }), count = h('p', { className: 'note', ariaLive: 'polite' });
    const draw = () => {
      const q = s.q.toLowerCase();
      const all = Object.entries(s.data[s.tab]).filter(([, d]) => (!s.area || d.area === s.area) && (!q || `${d.title ?? d.name} ${d.ref ?? ''} ${d.type ?? ''}`.toLowerCase().includes(q)));
      all.sort(([, a], [, b]) => (isHome ? b.updated.localeCompare(a.updated) || String(a.ref).localeCompare(String(b.ref)) : s.tab === 'news' ? b.date.localeCompare(a.date) : a.name.localeCompare(b.name)));
      count.textContent = `${all.length} ${all.length === 1 ? tab.one : s.tab === 'news' ? 'news items' : `${tab.one}s`}`;
      holder.replaceChildren(...all.map(([id, d]) => row(id, d)));
    };
    const row = (id, d) => {
      const open = () => edit(s.tab, id);
      if (!isHome) return h('li', {}, h('button', { type: 'button', className: 'row-main', onclick: open }, h('strong', {}, d.title ?? d.name), h('span', {}, [names[d.area], d.type, s.tab === 'news' && d.date].filter(Boolean).join(', '))));
      const status = h('select', { ariaLabel: `Status of ${d.title}`, onchange: async () => { const before = d.status; const next = { ...d, status: status.value, updated: today() }; await save('homes', id, next, [], `Mark ${d.ref} as ${status.value}`) || (status.value = before); } }, [['available', 'Available'], ['reserved', 'Reserved'], ['sold', 'Sold'], ['hidden', 'Hidden']].map(([v, l]) => h('option', { value: v, selected: v === d.status }, l)));
      return h('li', {}, h('button', { type: 'button', className: 'row-pic', onclick: open, ariaLabel: `Edit ${d.title}` }, d.photos[0]?.url ? h('img', { src: d.photos[0].url, alt: '' }) : d.photos[0] ? thumb(d.photos[0].file) : null),
        h('button', { type: 'button', className: 'row-main', onclick: open }, h('strong', {}, d.title), h('span', {}, `${d.ref}, ${names[d.area]}${d.sample ? ', sample' : ''}`), h('span', {}, d.price ? `${egp(d.price)}${d.purpose === 'rent' ? ' a month' : ''}` : 'Price on request')), status);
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
    const draftId = `${tab}/${id ?? 'new'}`;
    try { const saved = JSON.parse(store.get(DRAFT) ?? 'null'); if (saved?.id === draftId && s.hub) { d = { ...d, ...saved.d }; dirty = true; } } catch { /* ignore a broken draft */ }
    if (isHome) d.photos = (was ?? d).photos.map((p) => ({ ...p }));
    const errors = h('div', { className: 'errors', tabIndex: -1, hidden: true });
    const side = h('aside', { className: 'peek' });
    const touch = () => { dirty = true; peek(); const { photos, plan, ...rest } = d; store.set(DRAFT, JSON.stringify({ id: draftId, d: rest })); };

    const field = (f) => {
      const fid = `f-${f.k.replace('.', '-')}`, v = getPath(d, f.k), hint = f.hint && h('span', { className: 'hint', id: `${fid}-h` }, f.hint);
      const put = (x) => { setPath(d, f.k, x); touch(); }, common = { id: fid, name: f.k, 'aria-describedby': f.hint ? `${fid}-h` : null, ...(f.k.startsWith('ar.') && { lang: 'ar', dir: 'rtl' }) };
      const label = h('span', {}, f.label, f.req ? null : h('small', {}, ' optional'));
      if (f.t === 'check') return h('label', { className: 'tick', htmlFor: fid }, h('input', { ...common, type: 'checkbox', checked: !!v, onchange: (e) => put(tab === 'homes' ? e.target.checked : e.target.checked || undefined) }), f.label);
      if (f.t === 'select') return h('label', { htmlFor: fid }, f.label, h('select', { ...common, onchange: (e) => put(e.target.value) }, f.opts.map(([a, b]) => h('option', { value: a, selected: a === (v ?? '') }, b))), hint);
      if (f.t === 'area' || f.t === 'lines') return h('label', { className: 'wide', htmlFor: fid }, label, h('textarea', { ...common, rows: f.t === 'area' ? 5 : 3, value: f.t === 'lines' ? (v ?? []).join('\n') : v ?? '', oninput: (e) => put(f.t === 'lines' ? e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) : e.target.value.trim()) }), hint);
      if (f.t === 'chips') {
        const have = new Set(v ?? []), extra = h('input', { id: fid, placeholder: 'Add another and press Enter', enterKeyHint: 'done', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); const x = extra.value.trim(); if (x) { have.add(x); extra.value = ''; put([...have]); paint(); } } }, onblur: () => { const x = extra.value.trim(); if (x) { have.add(x); extra.value = ''; put([...have]); paint(); } } });
        const box = h('div', { className: 'chips-row' });
        const paint = () => box.replaceChildren(...[...new Set([...f.opts, ...have])].map((x) => h('button', { type: 'button', ariaPressed: String(have.has(x)), onclick: () => { have.has(x) ? have.delete(x) : have.add(x); put([...have]); paint(); } }, x)));
        paint(); return h('div', { className: 'wide' }, h('label', { htmlFor: fid }, label), box, extra);
      }
      if (f.t === 'money' || f.t === 'num') {
        const inp = h('input', { ...common, inputMode: 'numeric', value: v || v === 0 ? Number(v).toLocaleString('en-US') : '', oninput: () => { const x = inp.value.replace(/[^\d]/g, ''); put(x === '' ? (f.k === 'price' ? null : undefined) : Number(x)); }, onblur: () => { const x = getPath(d, f.k); inp.value = x || x === 0 ? Number(x).toLocaleString('en-US') : ''; } });
        return h('label', { htmlFor: fid }, label, inp, hint);
      }
      const lid = f.opts && `${fid}-l`;
      return h('label', { className: f.k === 'title' || f.k === 'headline' ? 'wide' : '', htmlFor: fid }, label, h('input', { ...common, type: f.t, list: lid, maxLength: f.max ?? 200, value: v ?? '', oninput: (e) => put(e.target.value.trim()) }), f.opts && h('datalist', { id: lid }, f.opts.map((o) => h('option', { value: o }))), hint);
    };

    /* Photos */
    const strip = h('ol', { className: 'photos' });
    const drawPhotos = () => strip.replaceChildren(...d.photos.map((p, i) => {
      const go = (to) => { d.photos.splice(to, 0, d.photos.splice(i, 1)[0]); touch(); drawPhotos(); };
      return h('li', {}, h('div', { className: 'pic' }, p.url ? h('img', { src: p.url, alt: '' }) : thumb(p.file), i === 0 && h('span', { className: 'tag' }, 'Cover and WhatsApp picture')),
        h('label', { htmlFor: `room-${i}` }, `Photo ${i + 1} shows`, h('input', { id: `room-${i}`, list: 'rooms', value: p.room ?? '', placeholder: 'For example, Kitchen', oninput: (e) => { p.room = e.target.value.trim(); touch(); } })),
        h('div', { className: 'pic-tools' }, h('button', { type: 'button', disabled: i === 0, onclick: () => go(i - 1) }, 'Earlier'), h('button', { type: 'button', disabled: i === d.photos.length - 1, onclick: () => go(i + 1) }, 'Later'), i > 0 && h('button', { type: 'button', onclick: () => go(0) }, 'Make cover'), h('button', { type: 'button', onclick: () => { d.photos.splice(i, 1); touch(); drawPhotos(); } }, 'Remove')));
    }));
    const add = async (files, to) => {
      let small = 0;
      for (const [i, f] of files.entries()) { say(`Preparing photo ${i + 1} of ${files.length}…`); try { const p = await prepare(f); small += p.small; to({ ...p, room: '' }); touch(); drawPhotos(); } catch (x) { say(x.message, true); return; } }
      say(small ? `${small} ${small === 1 ? 'photo is' : 'photos are'} quite small and may look soft on a computer.` : '');
    };
    const planBox = h('div');
    const drawPlan = () => planBox.replaceChildren(d.plan ? h('div', { className: 'plan-row' }, d.plan.url ? h('img', { src: d.plan.url, alt: 'Floor plan' }) : thumb(d.plan), h('button', { type: 'button', className: 'btn line small', onclick: () => { delete d.plan; touch(); drawPlan(); } }, 'Remove the floor plan'))
      : h('label', { className: 'btn line file' }, 'Add a floor plan', h('input', { type: 'file', accept: 'image/*', onchange: (e) => add([...e.target.files], (p) => { d.plan = p; drawPlan(); }) })));
    const photoGroup = isHome && h('section', {}, h('h2', {}, 'Photos'), h('p', { className: 'hint' }, 'Choose as many as you like. Fifteen or more works best, held sideways and taken in daylight.'),
      h('label', { className: 'btn file' }, 'Choose photos', h('input', { id: 'photos', type: 'file', accept: 'image/*', multiple: true, onchange: (e) => { const list = [...e.target.files]; e.target.value = ''; add(list, (p) => d.photos.push(p)); } })), strip, planBox, h('datalist', { id: 'rooms' }, rooms.map((r) => h('option', { value: r }))));

    /* What buyers will see */
    const peek = () => {
      if (!isHome) return;
      const price = d.price ? `${egp(d.price)}${d.purpose === 'rent' ? ' a month' : ''}` : 'Price on request', count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`, bed = [d.bedrooms === 0 ? 'Studio' : d.bedrooms && count(d.bedrooms, 'bedroom'), d.bathrooms && count(d.bathrooms, 'bathroom')].filter(Boolean).join(', '),
        outside = d.land ? `${d.land} m² land` : d.garden ? `${d.garden} m² garden` : d.terrace ? `${d.terrace} m² terrace` : '', space = [d.size && `${d.size} m² built`, outside, d.pool && `${d.pool} pool`].filter(Boolean).join(', '), cover = d.photos[0];
      const steps = [['A price', !!d.price], ['15 photos or more', d.photos.length >= 15], ['A floor plan', !!d.plan], ['Size, bedrooms and bathrooms', !!d.size && d.bedrooms != null && d.bathrooms != null], ['The features ticked', (d.features ?? []).length > 2], ['A full description', (d.description ?? '').length >= 180], ['An honest note', (d.know ?? []).length > 0]];
      const pic = () => (cover ? (cover.url ? h('img', { src: cover.url, alt: '' }) : thumb(cover.file)) : h('div', { className: 'no-pic' }, 'Your cover photo'));
      side.replaceChildren(h('h2', {}, 'In their WhatsApp'), h('div', { className: 'bubble' }, h('div', { className: 'bubble-card' }, pic(), h('p', {}, h('strong', {}, `${d.title || 'Title'}, ${names[d.area]}`), h('br'), [bed, space].filter(Boolean).join(', '), h('br'), h('span', {}, 'prosperoproperties.org'))),
        h('p', { className: 'bubble-text' }, `Hello Prospero, I’m interested in this home.\n\n${d.title || 'Title'}, ${names[d.area]}\n${[bed, space, price].filter(Boolean).join('\n')}\nRef ${d.ref}`)),
      h('h2', {}, `${steps.filter((x) => x[1]).length} of ${steps.length} for a strong listing`), h('ul', { className: 'steps' }, steps.map(([l, ok]) => h('li', { className: ok ? 'ok' : '' }, l))));
    };

    const check = () => {
      const bad = [];
      for (const f of def.groups.flatMap((g) => g[1])) {
        const v = getPath(d, f.k);
        if (f.req && (v === undefined || v === '' || v === null)) bad.push([f, `${f.label} is missing.`]);
        else if (f.t === 'url' && v && !/^https?:\/\/\S+\.\S+/.test(v)) bad.push([f, `${f.label} should start with https://`]);
        else if (f.min && v != null && v !== '' && v < f.min) bad.push([f, `${f.label} looks too small.`]);
      }
      if (isHome && !d.photos.length) bad.push([{ k: 'photos' }, 'Add at least one photo.']);
      if (isHome && Object.entries(s.data.homes).some(([k, x]) => k !== id && x.ref === d.ref)) bad.push([{ k: 'ref' }, `Reference ${d.ref} is already used by another home.`]);
      if (tab === 'news' && d.start && d.end && d.end < d.start) bad.push([{ k: 'end' }, 'The event ends before it starts.']);
      errors.hidden = !bad.length;
      errors.replaceChildren(...(bad.length ? [h('strong', {}, 'Almost there:'), h('ul', {}, bad.map(([f, m]) => h('li', {}, h('a', { href: `#f-${f.k.replace('.', '-')}`, onclick: (e) => { e.preventDefault(); const el = document.getElementById(f.k === 'photos' ? 'photos' : `f-${f.k.replace('.', '-')}`); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); } }, m))))] : []));
      if (bad.length) { errors.focus(); errors.scrollIntoView({ block: 'center' }); }
      return !bad.length;
    };
    const submit = async (e) => {
      e.preventDefault();
      if (!check()) return;
      const out = structuredClone({ ...d, photos: undefined, plan: undefined }), changes = [];
      let key = id;
      if (!key) { const stem = tab === 'news' ? `${d.date}-${slugify(d.title)}` : tab === 'places' ? `${d.area}--${slugify(d.name)}` : `${d.area}-${slugify(d.title)}`; key = stem; for (let n = 2; s.data[tab][key]; n += 1) key = `${stem}-${n}`; }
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
      if (ok) { store.drop(DRAFT); list(); say(ok, false); }
    };
    const send = h('button', { className: 'btn' }, id ? 'Save changes' : `Publish this ${def.one}`);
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
        h('div', {}, errors, photoGroup, def.groups.map(([t, fs]) => h('section', {}, h('h2', {}, t), h('div', { className: 'fields' }, fs.map(field)))), h('div', { className: 'send' }, send, del)), isHome && side));
    if (isHome) { drawPhotos(); drawPlan(); peek(); }
  }

  /** Saves one entry. Returns the message to show, or false when it failed. */
  async function save(tab, id, value, extra, message) {
    const path = `${T[tab].dir}/${id}.json`;
    if (s.hub) {
      try { await s.hub.publish(message, [...extra, value ? { path, text: `${JSON.stringify(value, null, 2)}\n` } : { path, remove: true }], say); } catch (x) { say(x.message, true); return false; }
    }
    if (value) s.data[tab][id] = value; else delete s.data[tab][id];
    const done = s.hub ? 'Published. The website updates itself in about two minutes.' : 'Saved in this demo only. Nothing was published.';
    say(done); return done;
  }

  (async () => {
    frame(); show(h('p', {}, 'Opening the listing manager…'));
    try { const r = await fetch(dataUrl); const j = await r.json(); s.thumbs = j.thumbs; s.data = { homes: j.homes, places: j.places, news: j.news }; } catch { /* signing in loads the content instead */ }
    const key = store.get(KEY);
    if (key) { try { await enter(key); list(); return; } catch (x) { login(); say(x.message, true); return; } }
    if (root.dataset.demo) demo(); else login();
  })();
}
window.prosperoAdmin = (root = document) => { const el = root.querySelector('[data-admin]'); if (el && !el.dataset.on) { el.dataset.on = '1'; start(el); } };
window.prosperoAdmin();
