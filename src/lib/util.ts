export const money = (n: number) => `EGP ${n.toLocaleString('en-US')}`;
export function priceText(h: { price: number | null; purpose: string }) {
  if (!h.price) return 'Price on request';
  return h.purpose === 'rent' ? `${money(h.price)} a month` : money(h.price);
}
export const beds = (n: number) => (n === 0 ? 'Studio' : `${n} ${n === 1 ? 'bedroom' : 'bedrooms'}`);
export const baths = (n: number) => `${n} ${n === 1 ? 'bathroom' : 'bathrooms'}`;
export const m2 = (n: number) => `${n.toLocaleString('en-US')} m²`;

/** The numbers people look for first, each with its icon. Used on the home's page, its card, its link picture and in the message. */
export type Fact = { icon: string; value: string; label: string };
type Sized = { bedrooms: number; bathrooms: number; size: number; land?: number; garden?: number; terrace?: number; pool: string; parking: number };
export function keyFacts(h: Sized): Fact[] {
  const list: (Fact | false | undefined | 0)[] = [
    { icon: 'area', value: m2(h.size), label: 'Built area' },
    { icon: 'bed', value: h.bedrooms ? String(h.bedrooms) : 'Studio', label: h.bedrooms === 1 || !h.bedrooms ? 'Bedroom' : 'Bedrooms' },
    { icon: 'bath', value: String(h.bathrooms), label: h.bathrooms === 1 ? 'Bathroom' : 'Bathrooms' },
    h.land && { icon: 'land', value: m2(h.land), label: 'Land' },
    h.garden && { icon: 'garden', value: m2(h.garden), label: 'Garden' },
    h.terrace && { icon: 'terrace', value: m2(h.terrace), label: 'Terrace' },
    h.pool && { icon: 'pool', value: h.pool === 'private' ? 'Private' : 'Shared', label: 'Pool' },
    h.parking && { icon: 'parking', value: String(h.parking), label: h.parking === 1 ? 'Parking space' : 'Parking spaces' },
  ];
  return list.filter(Boolean) as Fact[];
}
/** The outside space that matters most: land for a house, else a garden, else a terrace. */
export const outside = (h: Sized) => (h.land ? `${m2(h.land)} land` : h.garden ? `${m2(h.garden)} garden` : h.terrace ? `${m2(h.terrace)} terrace` : '');
export const poolText = (h: Sized) => (h.pool ? `${h.pool === 'private' ? 'Private' : 'Shared'} pool` : '');
export const statusText: Record<string, string> = { available: 'Available', reserved: 'Reserved', sold: 'Sold', hidden: 'Hidden' };

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function longDate(d: string) { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${months[m - 1]} ${y}`; }
export function shortDate(d: string) { const [, m, dd] = d.split('-').map(Number); return `${dd} ${months[m - 1].slice(0, 3)}`; }
export function range(a: string, b: string) {
  const [ay, am, ad] = a.split('-').map(Number), [by, bm, bd] = b.split('-').map(Number);
  if (ay === by && am === bm) return `${ad} to ${bd} ${months[bm - 1]} ${by}`;
  return `${ad} ${months[am - 1]} to ${bd} ${months[bm - 1]} ${by}`;
}

/** Turns "8 AM to midnight" into minutes after midnight, or null when the hours are not a simple daily range. */
export function openHours(h?: string): [number, number] | null {
  if (!h) return null;
  const t = (s: string): number | null => {
    if (/^noon$/i.test(s)) return 720;
    if (/^midnight$/i.test(s)) return 1440;
    const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    return m ? ((Number(m[1]) % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + Number(m[2] || 0) : null;
  };
  const m = h.match(/^(.+?) to (.+)$/);
  if (!m) return null;
  const a = t(m[1].trim()), b = t(m[2].trim());
  if (a === null || b === null) return null;
  return [a, b <= a ? b + 1440 : b];
}
export const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const words = (s: string, max: number) => (s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,.;:]$/, '') + '…');
/** Bedrooms offered in the search. 1 to 4 mean exactly that number, 5+ means five or more. */
export const bedSteps = ['1', '2', '3', '4', '5+'];
/** Price limits offered in the search. They differ for buying and renting. */
export const priceSteps: Record<'sale' | 'rent', [number, string][]> = {
  sale: [15, 25, 35, 50, 75, 100, 150].map((n) => [n * 1e6, `EGP ${n} million`]),
  rent: [30, 50, 75, 100, 150, 250].map((n) => [n * 1e3, `EGP ${n},000 a month`]),
};
