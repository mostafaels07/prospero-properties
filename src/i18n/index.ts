/**
 * The two languages of the site: English at / and Arabic at /ar/.
 * Text is written in English where it is used, and its Arabic is looked up here by the English sentence.
 * A sentence of ours with no Arabic stops the build, so a page is never half translated.
 * Homes, places and news typed into /admin/ fall back to the words as they were typed.
 */
import { pick } from './pick.js';
import ui from './ar/ui.json';
import areas from './ar/areas.json';
import places from './ar/places.json';
import names from './ar/names.json';
import homes from './ar/homes.json';

export type Lang = 'en' | 'ar';
export type Values = Record<string, string | number>;
type Book = Record<string, string>;
const book: Book = { ...homes, ...places, ...areas, ...ui };

export const langOf = (url: URL): Lang => (/^\/ar(\/|$)/.test(url.pathname) ? 'ar' : 'en');
/** The address of a page in a language, from its English address. */
export const to = (lang: Lang, path: string) => (lang === 'ar' ? `/ar${path}` : path);
export const bare = (path: string) => path.replace(/^\/ar(?=\/)/, '');
/** Link pictures: /og/mivida.jpg in English, /og/ar/mivida.jpg in Arabic. */
export const picture = (lang: Lang, path: string) => (lang === 'ar' ? path.replace(/^\/og\/(?!ar\/)/, '/og/ar/') : path);
/** For getStaticPaths in src/pages/[...lang]: every page once in English and once in Arabic. */
export const both = <P extends object>(paths: { params: Record<string, string>; props?: P }[] = [{ params: {} }]) =>
  ([undefined, 'ar'] as const).flatMap((lang) => paths.map((p) => ({ ...p, params: { ...p.params, lang } })));

/** The Arabic of an English sentence, with its {gaps} still open. */
export function arabic(s: string) {
  if (!(s in book)) throw new Error(`No Arabic for "${s}". Add it to src/i18n/ar/ui.json.`);
  return book[s];
}
export const translator = (lang: Lang) => (s: string, v?: Values) => pick(lang === 'ar' ? arabic(s) : s, v);
export type T = ReturnType<typeof translator>;
/** The Arabic where we have it, otherwise the text as it is. */
export const ifKnown = (lang: Lang, s: string) => (lang === 'ar' ? (book[s] ?? s) : s);
export const nameIn = (lang: Lang, s: string) => (lang === 'ar' ? ((names as Book)[s] ?? s) : s);
/** "Mivida, El Gouna or Villette" */
export const joined = (list: string[], lang: Lang) => list.join(lang === 'ar' ? '، ' : ', ');
