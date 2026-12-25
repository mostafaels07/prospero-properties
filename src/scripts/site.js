/** All behaviour for the public pages. Clicks are delegated from the document; init() sets up whatever is on the page. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior = calm ? 'auto' : 'smooth';

/* ---------- Cairo time, sunset and open hours ---------- */
function cairo(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).map((p) => [p.type, p.value]));
  const minutes = (Number(parts.hour) % 24) * 60 + Number(parts.minute);
  return { minutes, date: `${parts.year}-${parts.month}-${parts.day}` };
}
const clock = (m) => {
  const t = ((Math.round(m) % 1440) + 1440) % 1440, h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
/** Sunset in minutes after midnight, Cairo time. NOAA's short formula, good to about a minute. */
function sunset(lat, lng, now = new Date()) {
  const rad = Math.PI / 180, start = Date.UTC(now.getUTCFullYear(), 0, 0), day = Math.floor((now - start) / 864e5);
  const g = (2 * Math.PI / 365) * (day - 1 + 0.75);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const utc = 720 - 4 * (lng - ha) - eq;
  const offset = Math.round((new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Cairo' })) - new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }))) / 6e4);
  return utc + offset;
}
const isOpen = (o, c, m) => (m >= o && m < c) || (m + 1440 >= o && m + 1440 < c);

function live(root = document) {
  const now = new Date(), { minutes: m, date } = cairo(now);
  for (const el of $$('[data-live]', root)) {
    const { lat, lng, name, hours } = el.dataset;
    const list = JSON.parse(hours), open = list.filter(([o, c]) => isOpen(o, c, m)).length, sun = sunset(+lat, +lng, now);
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
  for (const f of $$('.open-filter', root)) f.hidden = false;
  for (const el of $$('.news[data-start][data-end]', root)) {
    const { start, end } = el.dataset, tag = $('[data-kind]', el);
    if (end < date) { el.classList.add('past'); tag.textContent = 'Finished'; } else if (start <= date) { el.classList.add('live-now'); tag.textContent = 'On now'; } else tag.textContent = 'Coming up';
  }
}

/* ---------- Home list filters ---------- */
function filters(root) {
  const form = $('[data-filters]', root);
  if (!form) return;
  const grid = $('[data-grid]', root), cards = $$('.home', grid);
  const initial = new URLSearchParams(window.prosperoQuery ?? location.search);
  for (const el of form.elements) if (el.name && initial.has(el.name)) el.value = initial.get(el.name);
  const apply = (write) => {
    const v = Object.fromEntries(new FormData(form));
    let shown = 0;
    for (const c of cards) {
      const d = c.dataset;
      const ok = (!v.area || d.area === v.area) && (!v.purpose || d.purpose === v.purpose) && (!v.type || d.type === v.type) && (!v.beds || +d.beds >= +v.beds) && (!v.max || (+d.price && +d.price <= +v.max));
      c.hidden = !ok; shown += ok;
    }
    const by = { new: (a, b) => b.dataset.updated.localeCompare(a.dataset.updated), low: (a, b) => (+a.dataset.price || Infinity) - (+b.dataset.price || Infinity), high: (a, b) => b.dataset.price - a.dataset.price, big: (a, b) => b.dataset.size - a.dataset.size }[v.sort];
    grid.append(...(by ? [...cards].sort(by) : cards));
    $('[data-count]', root).textContent = `${shown} ${shown === 1 ? 'home' : 'homes'}`;
    $('[data-empty]', root).hidden = shown > 0;
    if (write && !window.prosperoPreview) { const q = new URLSearchParams(Object.entries(v).filter(([, x]) => x)).toString(); history.replaceState(null, '', q ? `?${q}` : location.pathname); }
  };
  form.addEventListener('change', () => apply(true));
  form.addEventListener('submit', (e) => e.preventDefault());
  $('[data-reset]', root).addEventListener('click', () => { form.reset(); for (const s of $$('select', form)) s.value = ''; apply(true); });
  apply(false);
}

/* ---------- Buying costs ---------- */
function calculators(root) {
  for (const form of $$('[data-calc]', root)) {
    const f = form.elements, egp = (n) => `EGP ${Math.round(n).toLocaleString('en-US')}`;
    const run = () => {
      const price = Number(f.price.value.replace(/[^\d]/g, '')) || 0;
      const lines = [['Lawyer', price * f.lawyer.value / 100], ['Agent', price * f.agent.value / 100], ['Registration, by size', +f.fee.value]];
      const total = lines.reduce((s, [, n]) => s + n, 0), max = Math.max(...lines.map(([, n]) => n), 1);
      $('[data-out=lawyer]', form).textContent = `${(+f.lawyer.value).toFixed(2).replace(/\.?0+$/, '')}%`;
      $('[data-out=agent]', form).textContent = `${(+f.agent.value).toFixed(2).replace(/\.?0+$/, '')}%`;
      $('[data-total]', form).textContent = egp(total);
      $('[data-lines]', form).replaceChildren(...[...lines, ['Seller’s disposal tax, 2.5%', price * 0.025, true]].map(([label, n, other]) => {
        const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('strong'), bar = document.createElement('i');
        a.textContent = label; b.textContent = egp(n); bar.style.inlineSize = `${Math.min(100, (n / Math.max(max, price * 0.025)) * 100)}%`;
        if (other) li.className = 'other';
        li.append(a, b, bar); return li;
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
  if ('pick' in d) {
    const hero = t.closest('[data-hero]');
    for (const b of $$('[data-pick]', hero)) b.setAttribute('aria-pressed', String(b === t));
    for (const im of $$('[data-shot]', hero)) { im.loading = 'eager'; im.classList.toggle('on', im.dataset.shot === d.pick); }
    const l = $('[data-live]', hero); Object.assign(l.dataset, { lat: d.lat, lng: d.lng, name: d.name, hours: d.hours });
    const a = $('[data-hero-link]', hero); a.setAttribute('href', `/${d.pick}/`); a.textContent = `Explore ${d.name}`;
    $('[name=area]', hero).value = d.pick; live(hero);
  } else if ('openPhoto' in d) {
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
  live(root); filters(root); calculators(root); brief(root); badges(root); gallery(root);
  const tab = $('.tabs [aria-current]', root);
  if (tab) { const w = tab.closest('.wrap'); w.scrollLeft = tab.offsetLeft - w.clientWidth / 2 + tab.clientWidth / 2; }
}
window.prosperoInit = init;
init();
setInterval(() => live(), 60000);
