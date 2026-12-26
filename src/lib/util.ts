import { ifKnown, joined, translator, type Lang } from '../i18n';

export const money = (n: number, lang: Lang = 'en') => translator(lang)('EGP {sum}', { sum: n.toLocaleString('en-US') });
export function priceText(h: { price: number | null; purpose: string }, lang: Lang = 'en') {
  const t = translator(lang);
  if (!h.price) return t('Price on request');
  return h.purpose === 'rent' ? t('{price} a month', { price: money(h.price, lang) }) : money(h.price, lang);
}
export const beds = (n: number, lang: Lang = 'en') => (n === 0 ? translator(lang)('Studio') : translator(lang)('{n} bedroom|{n} bedrooms', { n }));
export const baths = (n: number, lang: Lang = 'en') => translator(lang)('{n} bathroom|{n} bathrooms', { n });
export const m2 = (n: number, lang: Lang = 'en') => translator(lang)('{size} m²', { size: n.toLocaleString('en-US') });

/** The numbers people look for first, each with its icon. Used on the home's page, its card, its link picture and in the message. */
export type Fact = { icon: string; value: string; label: string };
type Sized = { bedrooms: number | null; bathrooms: number | null; size: number | null; land?: number; garden?: number | true; terrace?: number; pool: string; parking: number; view: string; furnished: string; delivery: string };
export function keyFacts(h: Sized, lang: Lang = 'en'): Fact[] {
  const t = translator(lang);
  const list: (Fact | false | undefined | null | 0 | '')[] = [
    h.size && { icon: 'area', value: m2(h.size, lang), label: t('Built area') },
    h.bedrooms !== null && { icon: 'bed', value: h.bedrooms ? String(h.bedrooms) : t('Studio'), label: t('Bedroom|Bedrooms', { n: h.bedrooms || 1 }) },
    h.bathrooms !== null && { icon: 'bath', value: String(h.bathrooms), label: t('Bathroom|Bathrooms', { n: h.bathrooms }) },
    h.land && { icon: 'land', value: m2(h.land, lang), label: t('Land') },
    h.garden && (h.garden === true ? { icon: 'garden', value: t('Garden'), label: t('Size on request') } : { icon: 'garden', value: m2(h.garden, lang), label: t('Garden') }),
    h.terrace && { icon: 'terrace', value: m2(h.terrace, lang), label: t('Terrace') },
    h.pool && { icon: 'pool', value: h.pool === 'private' ? t('Private') : t('Shared'), label: t('Pool') },
    h.parking && { icon: 'parking', value: String(h.parking), label: t('Parking space|Parking spaces', { n: h.parking }) },
    /* Before the sizes are known, these say the most about a home. */
    !h.size && h.view && { icon: 'view', value: h.view, label: t('View') },
    !h.size && h.furnished && { icon: 'sofa', value: h.furnished, label: t('Furniture') },
    !h.size && h.delivery && { icon: 'key', value: h.delivery, label: t('Handover') },
  ];
  return list.filter(Boolean) as Fact[];
}
/** The outside space that matters most: land for a house, else a garden, else a terrace. */
export function outside(h: Sized, lang: Lang = 'en') {
  const t = translator(lang);
  return h.land ? t('{size} land', { size: m2(h.land, lang) }) : h.garden === true ? t('garden') : h.garden ? t('{size} garden', { size: m2(h.garden, lang) }) : h.terrace ? t('{size} terrace', { size: m2(h.terrace, lang) }) : '';
}
export const poolText = (h: Sized, lang: Lang = 'en') => (h.pool ? translator(lang)(h.pool === 'private' ? 'Private pool' : 'Shared pool') : '');
/** What a photo shows, for people who cannot see it: "Furnished villa in Shedwan, the villa and the pool" */
export const photoAlt = (title: string, room: string, lang: Lang = 'en') => joined([title, room && room.charAt(0).toLowerCase() + room.slice(1)].filter(Boolean), lang);
/** "4 bedrooms, 5 bathrooms", with only what is known. */
export const rooms = (h: Sized, lang: Lang = 'en') => [h.bedrooms !== null && beds(h.bedrooms, lang), h.bathrooms !== null && baths(h.bathrooms, lang)].filter((x): x is string => !!x);
export const statusText: Record<string, string> = { available: 'Available', reserved: 'Reserved', sold: 'Sold', hidden: 'Hidden' };

const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
};
export function longDate(d: string, lang: Lang = 'en') { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${months[lang][m - 1]} ${y}`; }
export function shortDate(d: string, lang: Lang = 'en') { const [, m, dd] = d.split('-').map(Number), month = months[lang][m - 1]; return `${dd} ${lang === 'ar' ? month : month.slice(0, 3)}`; }
export function range(a: string, b: string, lang: Lang = 'en') {
  const [ay, am, ad] = a.split('-').map(Number), [by, bm, bd] = b.split('-').map(Number), names = months[lang];
  return translator(lang)('{from} to {until}', { from: ay === by && am === bm ? ad : `${ad} ${names[am - 1]}`, until: `${bd} ${names[bm - 1]} ${by}` });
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
/** "8 AM to midnight" in the language of the page. Hours in any other form are looked up as they are. */
export function hoursText(h: string, lang: Lang = 'en') {
  const known = ifKnown(lang, h);
  if (lang === 'en' || known !== h) return known;
  const one = (s: string) => {
    if (/^noon$/i.test(s)) return '12 ظهرًا';
    if (/^midnight$/i.test(s)) return 'منتصف الليل';
    const m = s.match(/^([\d:]+)\s*(AM|PM)$/i);
    return m && `${m[1]} ${/am/i.test(m[2]) ? 'صباحًا' : 'مساءً'}`;
  };
  const [from, until] = h.split(' to ').map((s) => one(s.trim()));
  return from && until ? `من ${from} حتى ${until}` : h;
}
export const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const words = (s: string, max: number) => (s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,.;:]$/, '') + '…');
/** Bedrooms offered in the search. 1 to 4 mean exactly that number, 5+ means five or more. */
export const bedSteps = ['1', '2', '3', '4', '5+'];
/** Price limits offered in the search. They differ for buying and renting. */
export function priceSteps(lang: Lang = 'en'): Record<'sale' | 'rent', [number, string][]> {
  const t = translator(lang);
  return {
    sale: [15, 25, 35, 50, 75, 100, 150].map((m) => [m * 1e6, t('EGP {m} million', { m })]),
    rent: [30, 50, 75, 100, 150, 250].map((k) => [k * 1e3, t('{price} a month', { price: money(k * 1e3, lang) })]),
  };
}
