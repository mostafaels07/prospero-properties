import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import { photo } from '../../lib/data';
/** A snapshot for the listing manager: small pictures, and the content used in demo mode. Hidden homes stay out of it. */
export async function GET() {
  const homes = (await getCollection('homes')).filter((h) => h.data.status !== 'hidden');
  const files = [...new Set(homes.flatMap((h) => [...h.data.photos.map((p) => p.file), ...(h.data.plan ? [h.data.plan] : [])]))];
  const thumbs = Object.fromEntries(await Promise.all(files.map(async (f) => [f, (await getImage({ src: photo(f), width: 480, format: 'webp' })).src])));
  const pack = async (name: 'places' | 'news') => Object.fromEntries((await getCollection(name)).map((e) => [e.id, e.data]));
  return new Response(JSON.stringify({ thumbs, homes: Object.fromEntries(homes.map((h) => [h.id, h.data])), places: await pack('places'), news: await pack('news') }), { headers: { 'Content-Type': 'application/json' } });
}
