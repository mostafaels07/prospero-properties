export const money = (n: number) => `EGP ${n.toLocaleString('en-US')}`;
export function priceText(h: { price: number | null; purpose: string }) {
  if (!h.price) return 'Price on request';
  return h.purpose === 'rent' ? `${money(h.price)} a month` : money(h.price);
}
export const beds = (n: number) => (n === 0 ? 'Studio' : `${n} ${n === 1 ? 'bedroom' : 'bedrooms'}`);
export const baths = (n: number) => `${n} ${n === 1 ? 'bathroom' : 'bathrooms'}`;
export const m2 = (n: number) => `${n.toLocaleString('en-US')} m²`;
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
