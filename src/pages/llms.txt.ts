import { site } from '../data/site';
import { areasIn, getHomes, getJournal } from '../lib/data';
import { m2, poolText, priceText, rooms } from '../lib/util';
export async function GET() {
  const homes = (await getHomes()).filter((h) => !h.sample && h.status === 'available');
  const l = (t: string, u: string, d: string) => `- [${t}](${site.url}${u}): ${d}`;
  const text = [`# ${site.name}`, '', `> ${site.description}`, '', 'Every place, price and event in these guides links to its source and shows the date it was checked. Prices are asking prices, not sale prices.', '',
    `Buyers pay Prospero ${site.buyerFee}% of the price and no lawyer fees. Owners can list a home for sale or rent at ${site.url}/sell/`, '', `Every page is also in Arabic: put /ar in front of the address, for example ${site.url}/ar/mivida/ for ${site.url}/mivida/`, '',
    ...areasIn('en').flatMap((a) => [`## ${a.name}`, '', a.answer, '', l(`${a.name} guide`, `/${a.slug}/`, a.card), ...a.topics.map((t) => l(t.h1, `/${a.slug}/${t.slug}/`, t.intro)), '']),
    '## Comparisons and advice', '', ...(await getJournal()).map((j) => l(j.data.title, `/journal/${j.id}/`, j.data.answer)), '',
    '## Data and tools', '', l('Price tracker', '/prices/', 'Asking prices by place and home type, with sources. CC BY 4.0.'), l('Buying cost calculator', '/tools/buying-costs/', 'The 1.5% buyer’s fee, registration and taxes when buying a home in Egypt.'), l('What’s new', '/whats-new/', 'Openings and events, dated and sourced.'), '',
    ...(homes.length ? ['## Homes available now', '', ...homes.map((h) => l(h.title, h.url, [...rooms(h), h.size && m2(h.size), poolText(h), priceText(h)].filter(Boolean).join(', ') + `. ${h.headline || h.description}`)), ''] : [])].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
