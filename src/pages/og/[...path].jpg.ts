import path from 'node:path';
import { card } from '../../lib/og';
import { areas, areaName, getHomes, getJournal } from '../../lib/data';
import { keyFacts, priceText, statusText } from '../../lib/util';
/** The first four facts, and the pool where there is one. */
const short = (h: Parameters<typeof keyFacts>[0]) => keyFacts(h).filter((f) => ['area', 'bed', 'bath', 'land', 'pool'].includes(f.icon) || (f.icon === 'garden' && !h.land)).map((f) => ({ icon: f.icon, value: f.icon === 'pool' ? 'Pool' : f.value }));
type Card = Parameters<typeof card>[0];
const file = (p: string) => path.join(process.cwd(), 'src/assets', p);
const area = (slug: string) => file(`areas/${slug}-wide.jpg`);
const house = path.join(process.cwd(), 'public/light/l-13.webp');
export async function getStaticPaths() {
  const out: Record<string, Card> = {
    home: { image: house, big: 'Find the right home', small: 'New Cairo, El Gouna and the North Coast' },
    prices: { image: area('villette'), big: 'What homes are asking', small: 'Price tracker for New Cairo and El Gouna' },
    'buying-costs': { image: area('north-coast'), big: 'What will buying cost?', small: 'Fees and taxes calculator for Egypt' },
  };
  for (const h of await getHomes())
    out[`homes/${h.slug}`] = { image: file(`homes/${h.photos[0].file}`), big: priceText(h), small: `${h.title}, ${areaName(h.area)}`, facts: short(h), badge: h.status !== 'available' ? statusText[h.status] : h.sample ? 'Sample' : undefined };
  for (const a of areas) {
    out[a.slug] = { image: area(a.slug), big: a.name, small: 'The local guide' };
    for (const t of a.topics) out[`${a.slug}/${t.slug}`] = { image: area(a.slug), big: t.h1, small: 'Prospero local guide' };
  }
  for (const j of await getJournal()) out[`journal/${j.id}`] = { image: area(j.data.image), big: j.data.title, small: 'Prospero journal' };
  return Object.entries(out).map(([p, props]) => ({ params: { path: p }, props }));
}
export const GET = async ({ props }: { props: Card }) => new Response(new Uint8Array(await card(props)), { headers: { 'Content-Type': 'image/jpeg' } });
