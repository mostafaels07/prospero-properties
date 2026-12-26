/**
 * Shows a home that was just added, before the site has been built again.
 * It takes a page and a card the site already made and fills them with the new home, so both look exactly like the rest. English only.
 */
import { icons } from '../lib/icons';
import { textBlocks } from '../lib/listing-text.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (name, size = 22, stroke = 1.4) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const n = (x) => Number(x).toLocaleString('en-US'), m2 = (x) => `${n(x)} m²`, many = (x, one) => `${x} ${one}${x === 1 ? '' : 's'}`;
const has = (x) => x !== null && x !== undefined && x !== '';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const price = (h) => (h.price ? `EGP ${n(h.price)}${h.purpose === 'rent' ? ' a month' : ''}` : 'Price on request');
const outside = (h) => (h.land ? `${m2(h.land)} land` : h.garden ? `${m2(h.garden)} garden` : h.terrace ? `${m2(h.terrace)} terrace` : '');
const rooms = (h) => [has(h.bedrooms) && (h.bedrooms ? many(h.bedrooms, 'bedroom') : 'Studio'), has(h.bathrooms) && many(h.bathrooms, 'bathroom')].filter(Boolean).join(', ');
const sizes = (h) => cap([h.size && `${m2(h.size)} built`, outside(h), h.pool && `${h.pool} pool`, !h.size && h.view && `${h.view.toLowerCase()} view`, !h.size && h.furnished?.toLowerCase()].filter(Boolean).join(', '));
export const about = (h) => [rooms(h), sizes(h)].filter(Boolean);
export const message = (h, place, link, line = 'Hello Prospero, I’m interested in this home.') => `${line}\n\n${[`${h.title || 'Header'}, ${place}`, ...about(h), price(h), `Ref ${h.ref}`].join('\n')}${link ? `\n\n${link}` : ''}`;

/* The same facts, in the same order, as keyFacts in src/lib/util.ts */
const facts = (h) => [
  h.size && ['area', m2(h.size), 'Built area'], has(h.bedrooms) && ['bed', h.bedrooms || 'Studio', h.bedrooms > 1 ? 'Bedrooms' : 'Bedroom'], has(h.bathrooms) && ['bath', h.bathrooms, h.bathrooms > 1 ? 'Bathrooms' : 'Bathroom'],
  h.land && ['land', m2(h.land), 'Land'], h.garden && ['garden', m2(h.garden), 'Garden'], h.terrace && ['terrace', m2(h.terrace), 'Terrace'], h.pool && ['pool', cap(h.pool), 'Pool'], h.parking && ['parking', h.parking, 'Parking'],
  !h.size && h.view && ['view', h.view, 'View'], !h.size && h.furnished && ['sofa', h.furnished, 'Furniture'], !h.size && h.delivery && ['key', h.delivery, 'Handover'],
].filter(Boolean);
const extra = (h) => [h.size && h.view && ['view', h.view, 'View'], h.size && h.furnished && ['sofa', h.furnished, 'Furniture'], h.finishing && ['finishing', h.finishing, 'Finishing'], h.size && h.delivery && ['key', h.delivery, 'Handover'], h.payment && ['card', h.payment, 'Payment']].filter(Boolean);
const short = (h) => { const all = facts(h), known = all.filter(([i]) => ['area', 'bed', 'bath'].includes(i)), out = all.find(([i]) => ['land', 'garden', 'terrace'].includes(i)); return [...new Set([...(known.length ? known : all.filter(([i]) => ['pool', 'view', 'sofa'].includes(i))), out, all.find(([i]) => i === 'pool')])].filter(Boolean); };
const word = ([i, v, l]) => (i === 'pool' ? l : i === 'view' ? `${v} view` : ['land', 'garden', 'terrace'].includes(i) ? `${v} ${i}` : v);
const row = (h, size = 22, max = 9) => short(h).slice(0, max).map((f) => `<li>${icon(f[0], size)}${esc(word(f))}</li>`).join('');

/** The person's own text: headings, paragraphs and lists, in the order they wrote them. */
export const story = (text) => textBlocks(text).map((b) => (b.head ? `<h3>${esc(b.head)}</h3>` : b.list ? `<ul class="points">${b.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(b.text)}</p>`)).join('');

const parse = (html) => new DOMParser().parseFromString(`<main>${html}</main>`, 'text/html').querySelector('main');
const alt = (h, p) => [h.title, p.room].filter(Boolean).join(', ');
const wa = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
function setFlip(box, total) {
  const bar = box.querySelector('[data-flip]');
  bar.querySelector('[data-counter]').textContent = `1 of ${total}`;
  const [back, on] = bar.querySelectorAll('[data-flip-by]'); back.disabled = true; on.disabled = total < 2;
}

/** html: any home's page from the site, best from the same place. ctx: { place, link, number, src(file), sameArea } */
export function homePage(html, h, ctx) {
  const m = parse(html), $ = (s) => m.querySelector(s), pics = h.photos.map((p) => [ctx.src(p.file), p]), link = `${ctx.site}${ctx.path}`, text = message(h, ctx.place, link);
  $('.frames').innerHTML = pics.map(([src, p], i) => `<button type="button" data-open-photo="${i}" aria-label="${esc(`Open photo ${i + 1} of ${pics.length}`)}"><img src="${esc(src)}" alt="${esc(alt(h, p))}" loading="${i > 1 ? 'lazy' : 'eager'}"></button>`).join('');
  $('.viewer-track').innerHTML = pics.map(([src, p]) => `<figure data-room="${esc(p.room)}"><img data-src="${esc(src)}" alt="${esc(alt(h, p))}"></figure>`).join('');
  setFlip($('.gallery'), pics.length);
  const crumb = [...m.querySelectorAll('.crumbs a')].at(-1); crumb.textContent = ctx.place; crumb.setAttribute('href', `#${h.area}-homes`);
  $('h1').textContent = h.title;
  $('.where').innerHTML = `${h.neighbourhood ? `${esc(h.neighbourhood)}, ` : ''}<a href="#${esc(h.area)}">${esc(ctx.place)}</a>`;
  $('.deal strong').textContent = price(h);
  $('.facts-key').innerHTML = facts(h).map(([i, v, l]) => `<li>${icon(i, 34, 1.15)}<strong>${esc(v)}</strong><span>${esc(l)}</span></li>`).join('');
  $('.facts-more')?.remove();
  if (extra(h).length) $('.facts-key').insertAdjacentHTML('afterend', `<dl class="facts-more">${extra(h).map(([i, v, l]) => `<div><dt>${icon(i)}${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
  if (h.purpose === 'rent') $('.fee')?.remove();
  $('.note.tag').textContent = `${h.type || 'Home'} for ${h.purpose}, ref ${h.ref}`;
  const main = $('.listing-main'), around = $('.around');
  for (const s of [...main.children]) if (s.tagName === 'SECTION' && s !== around && !s.querySelector('[data-calc]') && !(ctx.sameHome && s.querySelector('.quarter'))) s.remove();
  if (!ctx.sameArea) around?.remove();
  main.querySelector('header').insertAdjacentHTML('afterend', `${h.features?.length ? `<section><h2>What it has</h2><ul class="ticks">${h.features.map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('')}</ul></section>` : ''}${h.description ? `<section><h2>About this home</h2><div class="story">${story(h.description)}</div></section>` : ''}${h.good?.length || h.know?.length ? `<section class="honest">${[['What we like', h.good, 'check'], ['Worth knowing', h.know, 'info']].filter(([, l]) => l?.length).map(([t, l, i]) => `<div><h2>${t}</h2><ul class="ticks one">${l.map((x) => `<li>${icon(i)}${esc(x)}</li>`).join('')}</ul></div>`).join('')}</section>` : ''}`);
  const calc = $('[data-calc]');
  if (calc) { if (h.purpose === 'sale' && h.price) calc.querySelector('[name=price]').setAttribute('value', n(h.price)); else calc.closest('section').remove(); }
  [...main.children].at(-1).textContent = 'Added just now.';
  $('.bubble-card img')?.setAttribute('src', pics[0][0]);
  $('.bubble-card p').innerHTML = `${esc(`${h.title}, ${ctx.place}`)}<br><span>${esc(about(h).join(', '))}<br>prosperoproperties.org</span>`;
  $('[data-message]').textContent = text;
  for (const a of m.querySelectorAll('[data-wa]')) a.setAttribute('href', wa(ctx.number, text));
  $('.share a')?.setAttribute('href', wa('', `${h.title}, ${ctx.place}\n${link}`)); $('.share [data-copy]')?.setAttribute('data-copy', link);
  $('.bar strong').textContent = price(h); $('.bar .facts-row').innerHTML = row(h, 17, h.size || h.bedrooms || h.bathrooms ? 3 : 2);
  return m.innerHTML;
}

/** html: any page of the site with a home card on it. */
export function homeCard(html, h, ctx) {
  const a = parse(html).querySelector('article.home').cloneNode(true), $ = (s) => a.querySelector(s);
  Object.assign(a.dataset, { area: ctx.areas, purpose: h.purpose, type: h.type ?? '', beds: h.bedrooms ?? '', price: h.price ?? 0, size: h.size ?? 0, updated: h.updated, added: '' });
  const strip = $('.strip'); strip.setAttribute('href', ctx.href); strip.setAttribute('aria-label', `Photos of ${h.title}`);
  strip.innerHTML = h.photos.map((p, i) => `<img src="${esc(ctx.src(p.file))}" alt="${esc(alt(h, p))}" loading="${i ? 'lazy' : 'eager'}">`).join('');
  setFlip($('.shot'), h.photos.length);
  $('.price').innerHTML = `${esc(price(h))}<span>${h.status !== 'available' ? esc(cap(h.status)) : h.purpose === 'rent' ? 'For rent' : 'For sale'}</span>`;
  const link = $('.cap :is(h2, h3) a'); link.setAttribute('href', ctx.href); link.textContent = h.title;
  $('.where').textContent = [h.neighbourhood, ctx.place].filter(Boolean).join(', ');
  $('.facts-row').innerHTML = row(h);
  return a;
}
