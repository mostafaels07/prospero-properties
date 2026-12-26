import path from 'node:path';
import { card } from '../../lib/og';
import { areaName, areasIn, getHomes, getJournal } from '../../lib/data';
import { keyFacts, priceText, statusText } from '../../lib/util';
import { joined, translator, type Lang } from '../../i18n';
/** The first four facts, and the pool where there is one. Before the sizes are known: pool, view and furniture. */
const short = (h: Parameters<typeof keyFacts>[0], lang: Lang) => keyFacts(h, lang).filter((f) => ['area', 'bed', 'bath', 'land', 'pool', 'view', 'sofa'].includes(f.icon) || (f.icon === 'garden' && !h.land)).map((f) => ({ icon: f.icon, value: f.icon === 'pool' ? f.label : f.icon === 'view' ? translator(lang)('{what} view', { what: f.value }) : f.value }));
type Card = Parameters<typeof card>[0];
const file = (p: string) => path.join(process.cwd(), 'src/assets', p);
const area = (slug: string) => file(`areas/${slug}-wide.jpg`);
const house = path.join(process.cwd(), 'public/light/l-13.webp');
async function cards(lang: Lang) {
  const t = translator(lang);
  const out: Record<string, Card> = {
    home: { image: house, big: t('Find the right home'), small: t('New Cairo, El Gouna and the North Coast') },
    prices: { image: area('villette'), big: t('What homes are asking'), small: t('Price tracker for New Cairo and El Gouna') },
    'buying-costs': { image: area('north-coast'), big: t('What will buying cost?'), small: t('Fees and taxes calculator for Egypt') },
  };
  for (const h of await getHomes(lang))
    out[`homes/${h.slug}`] = { image: file(`homes/${h.photos[0].file}`), big: priceText(h, lang), small: joined([h.title, areaName(h.area, lang)], lang), facts: short(h, lang), badge: h.status !== 'available' ? t(statusText[h.status]) : h.sample ? t('Sample') : undefined };
  for (const a of areasIn(lang)) {
    out[a.slug] = { image: area(a.slug), big: a.name, small: t('The local guide') };
    for (const x of a.topics) out[`${a.slug}/${x.slug}`] = { image: area(a.slug), big: x.h1, small: t('Prospero local guide') };
  }
  for (const j of await getJournal(lang)) out[`journal/${j.id}`] = { image: area(j.data.image), big: j.data.title, small: t('Prospero journal') };
  return Object.entries(out).map(([p, props]) => ({ params: { path: lang === 'ar' ? `ar/${p}` : p }, props: { ...props, lang } }));
}
export const getStaticPaths = async () => [...(await cards('en')), ...(await cards('ar'))];
export const GET = async ({ props }: { props: Card }) => new Response(new Uint8Array(await card(props)), { headers: { 'Content-Type': 'image/jpeg' } });
