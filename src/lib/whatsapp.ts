import { site } from '../data/site';
import { baths, beds, m2, outside, poolText, priceText } from './util';
import { areaName, type Home } from './data';
import { joined, translator, type Lang, type Values } from '../i18n';

/** A wa.me link. With no number set yet, WhatsApp opens its contact list so the message can still be tested. */
export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const intents = [
  { id: 'interested', label: 'I’m interested', line: 'Hello Prospero, I’m interested in this home.' },
  { id: 'viewing', label: 'Book a viewing', line: 'Hello Prospero, I’d like to book a viewing of this home.' },
  { id: 'payment', label: 'Payment options', line: 'Hello Prospero, can you send me the payment options for this home?' },
  { id: 'photos', label: 'More photos', line: 'Hello Prospero, can you send me more photos and a video of this home?' },
];
/** "480 m² built, 720 m² land, private pool" */
export const sizes = (h: Home, lang: Lang = 'en') => joined([translator(lang)('{size} built', { size: m2(h.size, lang) }), outside(h, lang), poolText(h, lang).toLowerCase()].filter(Boolean), lang);
/** The link goes last and on its own line: WhatsApp then turns it into the picture card. */
export function homeMessage(h: Home, lang: Lang = 'en', line = intents[0].line) {
  const t = translator(lang);
  return `${t(line)}\n\n${joined([h.title, areaName(h.area, lang)], lang)}\n${joined([beds(h.bedrooms, lang), baths(h.bathrooms, lang)], lang)}\n${sizes(h, lang)}\n${priceText(h, lang)}\n${t('Ref {ref}', { ref: h.ref })}\n\n${site.url}${h.url}`;
}
/** Opens WhatsApp with "Hello Prospero, …". The sentence is written in English and translated here. */
export function hello(lang: Lang = 'en', about = 'I’m looking for a home and would like some help.', values?: Values) {
  const t = translator(lang);
  return waLink(t('Hello Prospero, {about}', { about: t(about, values) }));
}
