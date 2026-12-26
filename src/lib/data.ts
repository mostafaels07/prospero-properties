import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { areas, areaBySlug, type Area, type Topic } from '../data/areas';

export type Home = CollectionEntry<'homes'>['data'] & { slug: string; url: string };
export type Place = CollectionEntry<'places'>['data'] & { id: string };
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

const rank = { available: 0, reserved: 1, sold: 2, hidden: 3 };
export async function getHomes(): Promise<Home[]> {
  const all = (await getCollection('homes')).filter((h) => h.data.status !== 'hidden');
  const real = all.filter((h) => !h.data.sample);
  // Samples disappear by themselves as soon as one real home is on the site.
  return (real.length ? real : all).map((h) => ({ ...h.data, slug: h.id, url: `/homes/${h.id}/` }))
    .sort((a, b) => rank[a.status] - rank[b.status] || Number(b.featured) - Number(a.featured) || b.updated.localeCompare(a.updated) || a.ref.localeCompare(b.ref));
}
export async function getPlaces(area?: string): Promise<Place[]> {
  const all = await getCollection('places');
  return all.map((p) => ({ ...p.data, id: p.id.split('--').pop()! })).filter((p) => p.status !== 'closed' && (!area || p.area === area))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.order - b.order || a.name.localeCompare(b.name));
}
export async function getNews(area?: string): Promise<News[]> {
  const all = await getCollection('news');
  return all.map((n) => ({ ...n.data, id: n.id })).filter((n) => !area || n.area === area).sort((a, b) => b.date.localeCompare(a.date));
}
export async function getJournal() {
  return (await getCollection('journal')).sort((a, b) => a.data.order - b.data.order);
}
export const topicPlaces = (t: Topic, places: Place[]) => places.filter((p) => t.kinds?.includes(p.kind)).sort((a, b) => t.kinds!.indexOf(a.kind) - t.kinds!.indexOf(b.kind));
/** The guide page a place is listed on, with its anchor. */
export function placeUrl(p: Place): string {
  const t = areaBySlug(p.area).topics.find((x) => x.kinds?.includes(p.kind));
  return t ? `/${p.area}/${t.slug}/#${p.id}` : `/${p.area}/#${p.id}`;
}
export const areaName = (slug: string) => areaBySlug(slug).name;
/** The name for menus, cards and choices: "The Westin, Katameya Dunes" where a place has two names. */
export const areaLabel = (slug: string) => areaBySlug(slug).label ?? areaBySlug(slug).name;
export { areas, areaBySlug };
export type { Area, Topic };
