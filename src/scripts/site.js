/** All behaviour for the public pages. Clicks are delegated from the document; init() sets up whatever is on the page. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior = calm ? 'auto' : 'smooth';

/* ---------- Cairo time, sunset and open hours. The sums are in light.js, which runs first ---------- */
const light = window.prosperoLight;
const clock = (m) => {
  const t = ((Math.round(m) % 1440) + 1440) % 1440, h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const isOpen = (o, c, m) => (m >= o && m < c) || (m + 1440 >= o && m + 1440 < c);

function live(root = document) {
  const now = new Date(), { minutes: m, date } = light.cairo(now);
  for (const el of $$('[data-live]', root)) {
    const { lat, lng, name, hours } = el.dataset;
    const list = JSON.parse(hours), open = list.filter(([o, c]) => isOpen(o, c, m)).length, sun = light.sun(+lat, +lng, now).set;
    const places = open ? `${open} ${open === 1 ? 'place' : 'places'} open now by listed hours.` : 'Most places are closed right now.';
    const tail = document.createElement('span');
    tail.className = 'sun'; tail.textContent = `${m < sun ? 'Sunset is at' : 'The sun set at'} ${clock(sun)}.`;
    el.replaceChildren(`It’s ${clock(m)} in ${name}. ${list.length ? `${places} ` : ''}`, tail);
  }
  for (const el of $$('[data-open][data-close]', root)) {
    const o = +el.dataset.open, c = +el.dataset.close, tag = $('.now[hidden], .now[data-set]', el), on = isOpen(o, c, m);
    if (!tag) continue;
    tag.dataset.set = '1'; tag.hidden = false; tag.classList.toggle('on', on);
    tag.textContent = on ? (c - (m < o ? m + 1440 : m) <= 60 ? `Closes ${clock(c)}` : 'Open now') : `Opens ${clock(o)}`;
    el.dataset.isOpen = on ? '1' : '';
  }
  for (const el of $$('.news[data-start][data-end]', root)) {
    const { start, end } = el.dataset, tag = $('[data-kind]', el);
    if (end < date) { el.classList.add('past'); tag.textContent = 'Finished'; } else if (start <= date) { el.classList.add('live-now'); tag.textContent = 'On now'; } else tag.textContent = 'Coming up';
  }
}

/* ---------- The house: one whole day, forward from now and back to now, once a visit ---------- */
function house(root) {
  const box = $('[data-house]', root);
  if (!box || box.dataset.on) return;
  box.dataset.on = '1';
  const img = $('[data-house-img]', box), canvas = $('canvas', box), scene = $('.scene', box), ctx = canvas.getContext('2d');
  light.paint(img);
  const play = async () => {
    if (calm || navigator.connection?.saveData || document.hidden || scrollY > 80) return;
    try { if (sessionStorage.getItem('day')) return; sessionStorage.setItem('day', '1'); } catch { /* storage is off */ }
    const kind = light.kind(), first = light.first, count = light.last - first + 1;
    let frames;
    try { frames = await Promise.all(Array.from({ length: count }, async (_, i) => { const im = new Image(); im.src = light.url(kind, first + i); await im.decode(); return im; })); } catch { return; }
    const r = scene.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const w = canvas.width = Math.round(r.width * k), h = canvas.height = Math.round(r.height * k);
    const cover = (im) => { const z = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * z, ih = im.naturalHeight * z; ctx.drawImage(im, (w - iw) * px, (h - ih) * py, iw, ih); };
    const draw = (f) => {
      const i = Math.min(count - 1, Math.floor(f)), mix = f - i;
      ctx.globalAlpha = 1; cover(frames[i]);
      if (mix > 0.01) { ctx.globalAlpha = mix; cover(frames[Math.min(i + 1, count - 1)]); }
    };
    const from = Math.round(light.frame(light.cairo().minutes)) - first, t0 = performance.now(), ms = 9000;
    /* After the last light of the day the picture melts into the first light of the next one. */
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, at = (from + e * count) % count;
      if (at > count - 1) { ctx.globalAlpha = 1; cover(frames[count - 1]); ctx.globalAlpha = at - (count - 1); cover(frames[0]); } else draw(at);
      if (!box.isConnected) return;
      if (p < 1 && kind === light.kind()) requestAnimationFrame(step); else scene.classList.remove('ready');
    };
    draw(from); scene.classList.add('ready');
    setTimeout(() => requestAnimationFrame(step), 700);
  };
  if (document.readyState === 'complete') play(); else addEventListener('load', play, { once: true });
}

/* ---------- The bar at the top comes back when you scroll up ---------- */
function bar() {
  const top = $('.top');
  if (!top) return;
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    top.classList.toggle('pinned', y > 500 && y < last && !$('.tabs'));
    last = y;
  }, { passive: true });
}

/* ---------- The search. Buying and renting have different price limits ---------- */
function limits(select, purpose) {
  const steps = JSON.parse(select.dataset.prices)[purpose === 'rent' ? 'rent' : 'sale'], was = select.value;
  select.replaceChildren(new Option('Any price', ''), ...steps.map(([n, t]) => new Option(t, n)));
  select.value = steps.some(([n]) => String(n) === was) ? was : '';
}
/** 1 to 4 bedrooms mean exactly that many, 5 means five or more. */
const bedsFit = (beds, want) => !want || (want === '5' ? beds >= 5 : beds === +want);
function finder(root) {
  const form = $('[data-finder]', root);
  if (!form) return;
  const homes = JSON.parse(form.dataset.homes), max = form.elements.max, found = $('[data-found]', form);
  const run = (e) => {
    if (!e || e.target.name === 'purpose') limits(max, form.elements.purpose.value);
    const v = Object.fromEntries(new FormData(form));
    const n = homes.filter(([area, purpose, beds, price]) => purpose === v.purpose && (!v.area || area === v.area) && bedsFit(beds, v.beds) && (!v.max || (price && price <= +v.max))).length;
    found.textContent = n ? `Show ${n} ${n === 1 ? 'home' : 'homes'}` : 'No match yet, see all';
    form.dataset.none = n ? '' : '1';
  };
  form.addEventListener('change', run);
  /* With no match, the button opens the whole list for buying or renting. In the preview another listener takes over. */
  form.addEventListener('submit', () => { if (!form.dataset.none) return; max.value = ''; for (const n of ['area', 'beds']) $(`[name=${n}][value=""]`, form).checked = true; });
  run();
}

/* ---------- Home list filters ---------- */
function filters(root) {
  const form = $('[data-filters]', root);
  if (!form) return;
  const grid = $('[data-grid]', root), cards = $$('.home', grid);
  const initial = new URLSearchParams(window.prosperoQuery ?? location.search);
  limits(form.elements.max, initial.get('purpose'));
  for (const el of form.elements) if (el.name && initial.has(el.name)) el.value = initial.get(el.name);
  const apply = (write) => {
    const v = Object.fromEntries(new FormData(form));
    let shown = 0;
    for (const c of cards) {
      const d = c.dataset;
      const ok = (!v.area || d.area === v.area) && (!v.purpose || d.purpose === v.purpose) && (!v.type || d.type === v.type) && bedsFit(+d.beds, v.beds) && (!v.max || (+d.price && +d.price <= +v.max));
      c.hidden = !ok; shown += ok;
    }
    const by = { new: (a, b) => b.dataset.updated.localeCompare(a.dataset.updated), low: (a, b) => (+a.dataset.price || Infinity) - (+b.dataset.price || Infinity), high: (a, b) => b.dataset.price - a.dataset.price, big: (a, b) => b.dataset.size - a.dataset.size }[v.sort];
    grid.append(...(by ? [...cards].sort(by) : cards));
    const tile = $('.owner-tile', grid);
    if (tile) { const seen = $$('.home:not([hidden])', grid); if (seen.length > 1) seen[1].after(tile); else grid.append(tile); }
    $('[data-count]', root).textContent = `${shown} ${shown === 1 ? 'home' : 'homes'}`;
    $('[data-empty]', root).hidden = shown > 0;
    if (write && !window.prosperoPreview) { const q = new URLSearchParams(Object.entries(v).filter(([, x]) => x)).toString(); history.replaceState(null, '', q ? `?${q}` : location.pathname); }
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'purpose') limits(form.elements.max, e.target.value); apply(true); });
  form.addEventListener('submit', (e) => e.preventDefault());
  $('[data-reset]', root).addEventListener('click', () => { for (const s of $$('select', form)) s.value = ''; limits(form.elements.max); apply(true); });
  apply(false);
}

/* ---------- Buying costs ---------- */
function calculators(root) {
  for (const form of $$('[data-calc]', root)) {
    const f = form.elements, egp = (n) => `EGP ${Math.round(n).toLocaleString('en-US')}`;
    const run = () => {
      const price = Number(f.price.value.replace(/[^\d]/g, '')) || 0;
      const rate = +form.dataset.fee, own = price * rate / 100, fee = +f.fee.value;
      $('[data-total]', form).textContent = egp(own + fee);
      $('[data-lines]', form).replaceChildren(...[[`Buyer’s fee, ${rate}%`, egp(own)], ['Lawyer fees', 'None'], ['Registration, by size', egp(fee)], ['Paid by the seller: disposal tax, 2.5%', egp(price * 0.025), true]].map(([label, n, other]) => {
        const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong');
        a.textContent = label; b.textContent = n;
        if (other) li.className = 'other';
        li.append(a, b); return li;
      }));
    };
    form.addEventListener('input', run);
    f.price.addEventListener('blur', () => { const n = Number(f.price.value.replace(/[^\d]/g, '')); if (n) f.price.value = n.toLocaleString('en-US'); });
    form.addEventListener('submit', (e) => e.preventDefault());
    run();
  }
}

/* ---------- Contact brief ---------- */
function brief(root) {
  const form = $('[data-brief]', root);
  if (!form) return;
  const run = () => {
    const d = new FormData(form), goal = d.get('goal'), places = d.getAll('area'), beds = d.get('beds');
    const where = places.length > 1 ? `${places.slice(0, -1).join(', ')} or ${places.at(-1)}` : places[0] || 'New Cairo, El Gouna or the North Coast';
    const text = [`Hello Prospero, I’d like to ${goal} a home in ${where}.`, beds && `Bedrooms: ${beds}`, d.get('budget').trim() && `Budget: ${d.get('budget').trim()}`, d.get('note').trim() && `Most important: ${d.get('note').trim()}`].filter(Boolean).join('\n');
    $('[data-brief-text]', form).textContent = text;
    $('[data-brief-link]', form).href = `https://wa.me/${form.dataset.number}?text=${encodeURIComponent(text)}`;
  };
  form.addEventListener('input', run);
  form.addEventListener('submit', (e) => e.preventDefault());
  run();
}

/* ---------- List your home: writes the WhatsApp message ---------- */
function lister(root) {
  const form = $('[data-lister]', root);
  if (!form) return;
  const num = (v) => Number(String(v).replace(/[^\d]/g, '')), n = (v) => num(v).toLocaleString('en-US');
  const run = () => {
    const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()])), one = v.type.toLowerCase();
    const text = [`Hello Prospero, I’d like to ${v.goal} my ${one}${v.area ? ` in ${v.area}` : ''}.`, '',
      num(v.size) && `Built area: ${n(v.size)} m²`, num(v.land) && `Land or garden: ${n(v.land)} m²`, `Bedrooms: ${v.beds}`, `Bathrooms: ${v.baths}`, v.pool !== 'No pool' && v.pool,
      num(v.price) ? `Price: EGP ${n(v.price)}${v.goal === 'sell' ? '' : ' a month'}` : 'Price: please advise me', '', 'I’ll send the photos here.'].filter((x) => x || x === '').join('\n');
    $('[data-lister-text]', root).textContent = text;
    $('[data-lister-link]', form).href = `https://wa.me/${form.dataset.number}?text=${encodeURIComponent(text)}`;
  };
  for (const k of ['size', 'land', 'price']) form.elements[k].addEventListener('blur', (e) => { if (num(e.target.value)) e.target.value = n(e.target.value); });
  form.addEventListener('input', run);
  form.addEventListener('submit', (e) => e.preventDefault());
  run();
}

/* ---------- Badge picker ---------- */
function badges(root) {
  const sel = $('[data-venue]', root);
  if (!sel) return;
  sel.addEventListener('change', () => {
    const o = sel.selectedOptions[0], esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), origin = new URL(o.dataset.url).origin;
    const img = $('[data-badge-img]', root);
    img.src = img.getAttribute('src').replace(/[^/]+\.svg$/, `${o.value}.svg`);
    $('[data-badge-page]', root).setAttribute('href', o.dataset.url.replace(origin, ''));
    $('[data-badge-code]', root).textContent = `<a href="${o.dataset.url}"><img src="${origin}/badge/${o.value}.svg" width="220" height="72" alt="${esc(o.textContent)} in the Prospero guide to ${o.dataset.area}"></a>`;
  });
}

/* ---------- Gallery and photo viewer ---------- */
function gallery(root) {
  const frames = $('.gallery .frames', root), dlg = $('[data-viewer]', root);
  if (!frames || !dlg) return;
  const counter = $('[data-counter]', root), total = frames.children.length;
  frames.addEventListener('scroll', () => { const i = Math.round(frames.scrollLeft / frames.clientWidth); counter.textContent = frames.scrollWidth > frames.clientWidth + 4 ? `${i + 1} of ${total}` : `${total} photos`; frames.dataset.at = i; }, { passive: true });
  if (frames.scrollWidth > frames.clientWidth + 4) counter.textContent = `1 of ${total}`;
  const track = $('.viewer-track', dlg);
  track.addEventListener('scroll', () => showPhoto(dlg), { passive: true });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') move(dlg, 1); if (e.key === 'ArrowLeft') move(dlg, -1); });
}
const photoAt = (dlg) => { const t = $('.viewer-track', dlg); return Math.round(t.scrollLeft / t.clientWidth) || 0; };
function showPhoto(dlg) {
  const figs = $$('figure', dlg), i = photoAt(dlg);
  for (const f of figs.slice(Math.max(0, i - 1), i + 2)) { const im = $('img', f); if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } }
  $('[data-viewer-label]', dlg).textContent = `${i + 1} of ${figs.length}${figs[i].dataset.room ? `, ${figs[i].dataset.room}` : ''}`;
  $('[data-viewer-prev]', dlg).disabled = i === 0; $('[data-viewer-next]', dlg).disabled = i === figs.length - 1;
}
function move(dlg, by) { const t = $('.viewer-track', dlg); t.scrollTo({ left: (photoAt(dlg) + by) * t.clientWidth, behavior }); }

/* ---------- Clicks ---------- */
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button, a');
  if (!t) { if (e.target.matches?.('dialog.viewer')) e.target.close(); return; }
  const d = t.dataset;
  if ('openPhoto' in d) {
    const dlg = $('[data-viewer]'), track = $('.viewer-track', dlg), frames = $('.gallery .frames');
    dlg.showModal(); track.scrollTo({ left: (t.classList.contains('all-photos') ? +(frames.dataset.at || 0) : +d.openPhoto) * track.clientWidth, behavior: 'instant' }); showPhoto(dlg); track.focus();
  } else if ('viewerClose' in d) t.closest('dialog').close();
  else if ('viewerPrev' in d) move(t.closest('dialog'), -1);
  else if ('viewerNext' in d) move(t.closest('dialog'), 1);
  else if ('line' in d) {
    const ask = t.closest('.ask'), msg = $('[data-message]', ask);
    for (const b of $$('[data-line]', ask)) b.setAttribute('aria-pressed', String(b === t));
    msg.textContent = d.line + msg.textContent.slice(msg.textContent.indexOf('\n'));
    for (const a of $$('[data-wa]')) a.href = `${a.href.split('?')[0]}?text=${encodeURIComponent(msg.textContent)}`;
  } else if ('copy' in d || 'copyFrom' in d) {
    const span = $('span', t) ?? t, old = span.dataset.old ?? (span.dataset.old = span.textContent);
    try { await navigator.clipboard.writeText(d.copy ?? $(d.copyFrom).textContent); span.textContent = 'Copied'; } catch { span.textContent = 'Press and hold the text to copy'; }
    setTimeout(() => { span.textContent = old; }, 2200);
  } else if ('openNow' in d) {
    const on = t.getAttribute('aria-pressed') !== 'true', box = t.closest('[data-places]');
    t.setAttribute('aria-pressed', String(on));
    const all = $$('.place', box);
    for (const li of all) li.hidden = on && !li.dataset.isOpen;
    $('[data-none]', box).hidden = all.some((li) => !li.hidden);
  } else if ('newsArea' in d) {
    const box = t.closest('[data-news]');
    for (const b of $$('[data-news-area]', box)) b.setAttribute('aria-pressed', String(b === t));
    for (const li of $$('.news', box)) li.hidden = !!d.newsArea && !$(`a[href*="${d.newsArea}"]`, li);
  }
  if (t.closest('.menu') && t.matches('a')) t.closest('.menu').open = false;
});

export function init(root = document) {
  house(root); live(root); finder(root); filters(root); calculators(root); brief(root); lister(root); badges(root); gallery(root);
  const tab = $('.tabs [aria-current]', root);
  if (tab) { const w = tab.closest('.wrap'); w.scrollLeft = tab.offsetLeft - w.clientWidth / 2 + tab.clientWidth / 2; }
}
window.prosperoInit = init;
init();
bar();
setInterval(() => { live(); light.sky(); }, 60000);
