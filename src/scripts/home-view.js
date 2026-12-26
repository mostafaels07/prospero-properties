/**
 * Shows a home that was just added, before the site has been built again.
 * It takes a page and a card the site already made and fills them with the new home, so both look exactly like the rest. In English and Arabic.
 */
import { icons } from '../lib/icons';
import { textBlocks } from '../lib/listing-text.js';
import { kindNames, mapUrl, placeUrl, routeUrl, searches, searchUrl } from '../lib/nearby.js';
import { pick } from '../i18n/pick.js';
import words from '../i18n/ar/homes.json';
import names from '../i18n/ar/names.json';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (name, size = 22, stroke = 1.4) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const has = (x) => x !== null && x !== undefined && x !== '';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** The Arabic of the sentences in homeWords, handed over by the listing manager's page. */
let ui = {};
export const setWords = (x) => { ui = x; };
/** The same lookups as src/i18n. */
const known = (lang, s) => (lang === 'ar' ? words[s] ?? s : s);
const speak = (lang) => (s, v) => pick(lang === 'ar' ? ui[s] ?? words[s] ?? s : s, v);
const join = (list, lang) => list.filter(Boolean).join(lang === 'ar' ? '، ' : ', ');

/** A home in a language, as homeIn in src/lib/data.ts makes it. place: the name of its area in that language. */
export function inLanguage(h, lang, place) {
  if (lang === 'en') return h;
  const t = speak(lang), k = (s) => known(lang, s ?? ''), ar = h.ar ?? {};
  return {
    ...h, title: ar.title || join([t(h.type || 'Villa'), h.bedrooms && t('{n} bedroom|{n} bedrooms', { n: h.bedrooms }), place], lang), description: ar.description || h.description,
    good: ar.good?.length ? ar.good : (h.good ?? []).map(k), know: ar.know?.length ? ar.know : (h.know ?? []).map(k), features: ar.features?.length && ar.features.length === h.features?.length ? ar.features : (h.features ?? []).map(k),
    neighbourhood: k(h.neighbourhood), view: k(h.view), finishing: k(h.finishing), furnished: k(h.furnished), delivery: k(h.delivery), payment: k(h.payment), floor: k(h.floor), photos: h.photos.map((p) => ({ ...p, room: p.ar || k(p.room) })),
  };
}

const m2 = (n, lang) => speak(lang)('{size} m²', { size: Number(n).toLocaleString('en-US') });
export function price(h, lang = 'en') {
  const t = speak(lang), sum = h.price && t('EGP {sum}', { sum: Number(h.price).toLocaleString('en-US') });
  return !sum ? t('Price on request') : h.purpose === 'rent' ? t('{price} a month', { price: sum }) : sum;
}
const outside = (h, lang) => { const t = speak(lang), k = ['land', 'garden', 'terrace'].find((x) => h[x]); return k ? (h[k] === true ? t('garden') : t(`{size} ${k}`, { size: m2(h[k], lang) })) : ''; };
const rooms = (h, lang) => { const t = speak(lang); return join([has(h.bedrooms) && (h.bedrooms ? t('{n} bedroom|{n} bedrooms', { n: h.bedrooms }) : t('Studio')), has(h.bathrooms) && t('{n} bathroom|{n} bathrooms', { n: h.bathrooms })], lang); };
const pool = (h, lang) => (h.pool ? speak(lang)(h.pool === 'private' ? 'Private pool' : 'Shared pool') : '');
const sizes = (h, lang) => { const t = speak(lang); return cap(join([h.size && t('{size} built', { size: m2(h.size, lang) }), outside(h, lang), pool(h, lang).toLowerCase(), !h.size && h.view && t('{what} view', { what: h.view }).toLowerCase(), !h.size && h.furnished?.toLowerCase()], lang)); };
export const about = (h, lang = 'en') => [rooms(h, lang), sizes(h, lang)].filter(Boolean);
export function message(h, place, link, lang = 'en') {
  const t = speak(lang);
  return `${t('Hello Prospero, I’m interested in this home.')}\n\n${[join([h.title || 'Header', place], lang), ...about(h, lang), price(h, lang), t('Ref {ref}', { ref: h.ref })].join('\n')}${link ? `\n\n${link}` : ''}`;
}

/* The same facts, in the same order, as keyFacts in src/lib/util.ts */
function facts(h, lang) {
  const t = speak(lang);
  return [
    h.size && ['area', m2(h.size, lang), t('Built area')], has(h.bedrooms) && ['bed', h.bedrooms || t('Studio'), t('Bedroom|Bedrooms', { n: h.bedrooms || 1 })], has(h.bathrooms) && ['bath', h.bathrooms, t('Bathroom|Bathrooms', { n: h.bathrooms })],
    h.land && ['land', m2(h.land, lang), t('Land')], h.garden && ['garden', h.garden === true ? t('Garden') : m2(h.garden, lang), t(h.garden === true ? 'Size on request' : 'Garden')], h.terrace && ['terrace', m2(h.terrace, lang), t('Terrace')], h.pool && ['pool', t(cap(h.pool)), t('Pool')], h.parking && ['parking', h.parking, t('Parking space|Parking spaces', { n: h.parking })],
    !h.size && h.view && ['view', h.view, t('View')], !h.size && h.furnished && ['sofa', h.furnished, t('Furniture')], !h.size && h.delivery && ['key', h.delivery, t('Handover')],
  ].filter(Boolean);
}
function extra(h, lang) {
  const t = speak(lang);
  return [h.floor && ['floor', h.floor, t('Floor')], h.size && h.view && ['view', h.view, t('View')], h.size && h.furnished && ['sofa', h.furnished, t('Furniture')], h.finishing && ['finishing', h.finishing, t('Finishing')], h.size && h.delivery && ['key', h.delivery, t('Handover')], h.payment && ['card', h.payment, t('Payment')]].filter(Boolean);
}
function row(h, lang, size = 22, max = 9) {
  const t = speak(lang), all = facts(h, lang), sure = all.filter(([i]) => ['area', 'bed', 'bath'].includes(i)), out = all.find(([i]) => ['land', 'garden', 'terrace'].includes(i));
  const short = [...new Set([...(sure.length ? sure : all.filter(([i]) => ['pool', 'view', 'sofa'].includes(i))), out, all.find(([i]) => i === 'pool')])].filter(Boolean);
  return short.slice(0, max).map(([i, v, l]) => `<li>${icon(i, size)}${esc(i === 'pool' ? l : i === 'view' ? t('{what} view', { what: v }) : ['land', 'garden', 'terrace'].includes(i) && h[i] !== true ? t(`{size} ${i}`, { size: v }) : v)}</li>`).join('');
}

/** The text of a home: headings, paragraphs and lists, in the order they were written. */
export const story = (text) => textBlocks(text).map((b) => (b.head ? `<h3>${esc(b.head)}</h3>` : b.list ? `<ul class="points">${b.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(b.text)}</p>`)).join('');

const parse = (html) => new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html').querySelector('main');
const alt = (h, p, lang) => join([h.title, p.room && p.room.charAt(0).toLowerCase() + p.room.slice(1)], lang);
/** Written beside a photo where it is known, so the page does not move while photos load. */
const shape = (ctx, p) => { const d = ctx.dims?.(p.file); return d?.w ? ` width="${d.w}" height="${d.h}"` : ''; };
const wa = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
function setFlip(box, total, t) {
  const bar = box.querySelector('[data-flip]');
  bar.querySelector('[data-counter]').textContent = t('{i} of {n}', { i: 1, n: total });
  const [back, on] = bar.querySelectorAll('[data-flip-by]'); back.disabled = true; on.disabled = total < 2;
}

/** html: any home's page from the site in the same language, best from the same place. ctx: { lang, place, town (English, with its region), path, site, number, src(file), sameArea, sameHome } */
export function homePage(html, home, ctx) {
  const { lang } = ctx, t = speak(lang), h = inLanguage(home, lang, ctx.place), at = lang === 'ar' ? 'ar-' : '';
  const m = parse(html), $ = (s) => m.querySelector(s), pics = h.photos.map((p) => [ctx.src(p.file), p]), link = `${ctx.site}${lang === 'ar' ? '/ar' : ''}${ctx.path}`, text = message(h, ctx.place, link, lang), name = join([h.title, ctx.place], lang);
  $('.frames').innerHTML = pics.map(([src, p], i) => `<button type="button" data-open-photo="${i}" aria-label="${esc(p.room ? t('Open photo {i} of {n}: {room}', { i: i + 1, n: pics.length, room: p.room }) : t('Open photo {i} of {n}', { i: i + 1, n: pics.length }))}"><img src="${esc(src)}"${shape(ctx, p)} alt="${esc(alt(h, p, lang))}" loading="${i > 1 ? 'lazy' : 'eager'}"></button>`).join('');
  $('.viewer-track').innerHTML = pics.map(([src, p]) => `<figure data-room="${esc(p.room)}"><img data-src="${esc(src)}" alt="${esc(alt(h, p, lang))}"></figure>`).join('');
  setFlip($('.gallery'), pics.length, t);
  const crumb = [...m.querySelectorAll('.crumbs a')].at(-1); crumb.textContent = ctx.place; crumb.setAttribute('href', `#${at}${h.area}-homes`);
  $('h1').textContent = h.title;
  $('.where').innerHTML = `${h.neighbourhood ? `${esc(h.neighbourhood)}${t(', ')}` : ''}<a href="#${at}${esc(h.area)}">${esc(ctx.place)}</a>`;
  $('.deal strong').textContent = price(h, lang);
  $('.facts-key').innerHTML = facts(h, lang).map(([i, v, l]) => `<li>${icon(i, 34, 1.15)}<strong>${esc(v)}</strong><span>${esc(l)}</span></li>`).join('');
  $('.facts-more')?.remove();
  if (extra(h, lang).length) $('.facts-key').insertAdjacentHTML('afterend', `<dl class="facts-more">${extra(h, lang).map(([i, v, l]) => `<div><dt>${icon(i)}${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
  if (h.purpose === 'rent') $('.fee')?.remove();
  $('.note.tag').textContent = join([t(h.purpose === 'rent' ? '{type} for rent' : '{type} for sale', { type: t(h.type || 'Villa') }), t('ref {ref}', { ref: h.ref })], lang);
  const main = $('.listing-main'), around = $('.around');
  for (const s of [...main.children]) if (s.tagName === 'SECTION' && s !== around && !s.querySelector('[data-calc]') && !(ctx.sameHome && s.querySelector('.quarter'))) s.remove();
  /* The words about the place stay when they are about the right place. What is nearby is this home's own. */
  if (around) {
    const near = `${home.neighbourhood ? `${home.neighbourhood}, ` : ''}${ctx.town}, Egypt`, out = (url, text, cls = '') => `<a${cls && ` class="${cls}"`} href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
    if (!ctx.sameArea) around.querySelector('h2 + p')?.remove();
    if (h.nearby?.length) around.querySelector('ul').innerHTML = h.nearby.map((p) => `<li>${out(p.source?.url ?? placeUrl(p.name, ctx.town), lang === 'ar' ? names[p.name] ?? p.name : p.name)}<span>${esc(join([t(kindNames[p.kind]), lang === 'ar' ? p.ar ?? p.where : p.where], lang))}</span>${out(routeUrl(h.map, near, p.name, ctx.town), t('Route'), 'way')}</li>`).join('');
    else if (!ctx.sameArea) around.querySelector('ul').remove();
    around.querySelector('.near-more').innerHTML = `${t('Find more near this home:')} ${searches.map(([name, what]) => out(searchUrl(h.map, near, what), t(name))).join(' ')}`;
    const map = around.querySelector('[data-map]'); map.setAttribute('href', mapUrl(h.map, near)); map.lastChild.textContent = t(h.map?.exact ? 'See it on the map' : 'See the area on the map');
  }
  const dir = lang === 'ar' && !/[\u0600-\u06ff]/.test(h.description) ? ' dir="ltr"' : '', honest = [['What we like', h.good, 'check'], ['Worth knowing', h.know, 'info']].filter(([, l]) => l?.length);
  main.querySelector('header').insertAdjacentHTML('afterend', `${h.features?.length ? `<section><h2>${t('What it has')}</h2><ul class="ticks">${h.features.map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('')}</ul></section>` : ''}${h.description ? `<section><h2>${t('About this home')}</h2><div class="story"${dir}>${story(h.description)}</div></section>` : ''}`);
  /* The part of town, where there is one, stays between the story and what we like. */
  if (honest.length) (main.querySelector('section:has(.quarter)') ?? [...main.querySelectorAll('section')].filter((s) => s !== around && !s.querySelector('[data-calc]')).at(-1) ?? main.querySelector('header')).insertAdjacentHTML('afterend', `<section class="honest">${honest.map(([head, l, i]) => `<div><h2>${t(head)}</h2><ul class="ticks one">${l.map((x) => `<li>${icon(i)}${esc(x)}</li>`).join('')}</ul></div>`).join('')}</section>`);
  const calc = $('[data-calc]');
  if (calc) { if (h.purpose === 'sale' && h.price) calc.querySelector('[name=price]').setAttribute('value', Number(h.price).toLocaleString('en-US')); else calc.closest('section').remove(); }
  [...main.children].at(-1).textContent = t('Added just now.');
  $('.bubble-card img')?.setAttribute('src', pics[0][0]);
  $('.bubble-card p').innerHTML = `${esc(name)}<br><span>${esc(join(about(h, lang).map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)), lang))}<br>prosperoproperties.org</span>`;
  $('[data-message]').textContent = text;
  for (const a of m.querySelectorAll('[data-wa]')) a.setAttribute('href', wa(ctx.number, text));
  $('.share a')?.setAttribute('href', wa('', `${name}\n${link}`)); $('.share [data-copy]')?.setAttribute('data-copy', link);
  $('.bar strong').textContent = price(h, lang); $('.bar .facts-row').innerHTML = row(h, lang, 17, h.size || h.bedrooms || h.bathrooms ? 3 : 2);
  return m.innerHTML;
}

/** html: any page of the site with a home card on it, in the same language. */
export function homeCard(html, home, ctx) {
  const { lang } = ctx, t = speak(lang), h = inLanguage(home, lang, ctx.place);
  const a = parse(html).querySelector('article.home').cloneNode(true), $ = (s) => a.querySelector(s);
  Object.assign(a.dataset, { area: ctx.areas, purpose: h.purpose, type: h.type ?? '', beds: h.bedrooms ?? '', price: h.price ?? 0, size: h.size ?? 0, updated: h.updated, added: '' });
  const strip = $('.strip'); strip.setAttribute('href', ctx.href); strip.setAttribute('aria-label', t('Photos of {home}', { home: h.title }));
  strip.innerHTML = h.photos.map((p, i) => `<img src="${esc(ctx.src(p.file))}"${shape(ctx, p)} alt="${esc(alt(h, p, lang))}" loading="${i ? 'lazy' : 'eager'}">`).join('');
  setFlip($('.shot'), h.photos.length, t);
  $('.price').innerHTML = `${esc(price(h, lang))}<span>${esc(t(h.status !== 'available' ? cap(h.status) : h.purpose === 'rent' ? 'For rent' : 'For sale'))}</span>`;
  const link = $('.cap :is(h2, h3) a'); link.setAttribute('href', ctx.href); link.textContent = h.title;
  $('.where').textContent = join([h.neighbourhood, ctx.place], lang);
  $('.facts-row').innerHTML = row(h, lang);
  return a;
}
