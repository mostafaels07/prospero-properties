import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { areas as english, coast, type Area, type Topic } from '../data/areas';
import { site } from '../data/site';
import { ifKnown, nameIn, to, translator, type Lang } from '../i18n';

export type Home = CollectionEntry<'homes'>['data'] & { slug: string; url: string };
/** `original` is the name as typed, for map searches. */
export type Place = CollectionEntry<'places'>['data'] & { id: string; original: string };
export type News = CollectionEntry<'news'>['data'] & { id: string };

const photoFiles = import.meta.glob<{ default: ImageMetadata }>('/src/assets/homes/**/*.{jpg,jpeg,png,webp}', { eager: true });
const areaFiles = import.meta.glob<{ default: ImageMetadata }>('/src/assets/areas/*.{jpg,png,webp}', { eager: true });

export function photo(file: string): ImageMetadata {
  const hit = photoFiles[`/src/assets/homes/${file}`];
  if (!hit) throw new Error(`Photo not found: src/assets/homes/${file}`);
  return hit.default;
}
/** Every place has three pictures: a tall one, a wide one, and a second view for the middle of its guide. */
export const areaPhoto = (slug: string, cut?: 'wide' | 'late') => areaFiles[`/src/assets/areas/${slug}${cut ? `-${cut}` : ''}.jpg`].default;

/** The area guides in a language. Only words are translated: addresses, sources and codes stay as they are. */
const codes = new Set(['slug', 'part', 'ar', 'near', 'kinds', 'src', 'more', 'by', 'url', 'icon']);
function translated<V>(value: V, key = ''): V {
  if (codes.has(key)) return value;
  if (typeof value === 'string') return translator('ar')(value) as V;
  if (Array.isArray(value)) return value.map((v) => translated(v)) as V;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translated(v, k)])) as V;
  return value;
}
const inArabic = english.map((a) => translated(a));
export const areasIn = (lang: Lang): Area[] => (lang === 'ar' ? inArabic : english);
export const areaBySlug = (slug: string, lang: Lang = 'en') => areasIn(lang).find((a) => a.slug === slug)!;
export const areaName = (slug: string, lang: Lang = 'en') => areaBySlug(slug, lang).name;
/** The name for menus, cards and choices: "The Westin, Katameya Dunes" where a place has two names. */
export const areaLabel = (slug: string, lang: Lang = 'en') => areaBySlug(slug, lang).label ?? areaName(slug, lang);
/** The places a home belongs to: its own, and the wider one around it. */
export const homeAreas = (h: { area: string }) => [h.area, areaBySlug(h.area).part].filter((s): s is string => !!s);
export const isIn = (h: { area: string }, slug: string) => homeAreas(h).includes(slug);
export const coastIn = (lang: Lang) => (lang === 'ar' ? translated(coast) : coast);

const rank = { available: 0, reserved: 1, sold: 2, hidden: 3 };
function homeIn(lang: Lang, h: Home): Home {
  if (lang === 'en') return h;
  const t = translator(lang), k = (s: string) => ifKnown(lang, s), { ar } = h;
  return {
    ...h, url: to(lang, h.url),
    /* A home with no Arabic title gets one from its facts: "Villa, 4 bedrooms, Mivida". */
    title: ar?.title || [t(h.type), h.bedrooms && t('{n} bedroom|{n} bedrooms', { n: h.bedrooms }), areaName(h.area, lang)].filter(Boolean).join('، '),
    headline: ar?.headline || (ar?.description ? '' : h.headline), description: ar?.description || h.description,
    good: ar?.good.length ? ar.good : h.good.map(k), know: ar?.know.length ? ar.know : h.know.map(k),
    neighbourhood: k(h.neighbourhood), view: k(h.view), floor: k(h.floor), finishing: k(h.finishing), furnished: k(h.furnished), delivery: k(h.delivery), payment: k(h.payment),
    /* Features and photo names carry their own Arabic, or take it from the list of words we know. */
    features: ar?.features.length === h.features.length ? ar.features : h.features.map(k), photos: h.photos.map((p) => ({ ...p, room: p.ar || k(p.room) })),
  };
}
export async function getHomes(lang: Lang = 'en'): Promise<Home[]> {
  const all = (await getCollection('homes')).filter((h) => h.data.status !== 'hidden');
  const real = all.filter((h) => !h.data.sample);
  /* Real homes always come before samples. */
  return (real.length && !site.samples ? real : all).map((h) => ({ ...h.data, slug: h.id, url: `/homes/${h.id}/` }))
    .sort((a, b) => Number(a.sample) - Number(b.sample) || rank[a.status] - rank[b.status] || Number(b.featured) - Number(a.featured) || b.updated.localeCompare(a.updated) || a.ref.localeCompare(b.ref))
    .map((h) => homeIn(lang, h));
}
export async function getPlaces(area?: string, lang: Lang = 'en'): Promise<Place[]> {
  const all = await getCollection('places'), k = (s: string) => ifKnown(lang, s);
  return all.map((p) => ({ ...p.data, id: p.id.split('--').pop()!, original: p.data.name })).filter((p) => p.status !== 'closed' && (!area || p.area === area))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.order - b.order || a.name.localeCompare(b.name))
    .map((p) => ({ ...p, name: nameIn(lang, p.name), type: k(p.type), spot: k(p.spot), what: (lang === 'ar' && p.ar?.what) || k(p.what), bestFor: p.bestFor && k(p.bestFor), opens: p.opens && k(p.opens) }));
}
export async function getNews(area?: string, lang: Lang = 'en'): Promise<News[]> {
  const all = await getCollection('news');
  const words = (n: (typeof all)[number], key: 'title' | 'text') => (lang === 'ar' && n.data.ar?.[key]) || ifKnown(lang, n.data[key]);
  return all.map((n) => ({ ...n.data, id: n.id, title: words(n, 'title'), text: words(n, 'text') })).filter((n) => !area || n.area === area).sort((a, b) => b.date.localeCompare(a.date));
}
/** Articles. The Arabic text has its own file in journal-ar, and takes its dates, areas, picture and sources from the English one. */
export async function getJournal(lang: Lang = 'en') {
  const list = (await getCollection('journal')).sort((a, b) => a.data.order - b.data.order);
  if (lang === 'en') return list.map((j) => ({ id: j.id, data: j.data, entry: j as CollectionEntry<'journal' | 'journalAr'> }));
  const arabic = new Map((await getCollection('journalAr')).map((j) => [j.id, j]));
  return list.flatMap((j) => { const ar = arabic.get(j.id); return ar ? [{ id: j.id, data: { ...j.data, ...ar.data }, entry: ar as CollectionEntry<'journal' | 'journalAr'> }] : []; });
}
export const topicPlaces = (t: Topic, places: Place[]) => places.filter((p) => t.kinds?.includes(p.kind)).sort((a, b) => t.kinds!.indexOf(a.kind) - t.kinds!.indexOf(b.kind));
/** The guide page a place is listed on, with its anchor. */
export function placeUrl(p: Place, lang: Lang = 'en'): string {
  const t = areaBySlug(p.area).topics.find((x) => x.kinds?.includes(p.kind));
  return to(lang, t ? `/${p.area}/${t.slug}/#${p.id}` : `/${p.area}/#${p.id}`);
}
export type { Area, Topic };
