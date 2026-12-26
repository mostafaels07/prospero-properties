import { site } from '../data/site';
import { baths, beds, m2, outside, poolText, priceText } from './util';
import { areaName, type Home } from './data';

/** A wa.me link. With no number set yet, WhatsApp opens its contact list so the message can still be tested. */
export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const intents = [
  { id: 'interested', label: 'I’m interested', line: 'Hello Prospero, I’m interested in this home.' },
  { id: 'viewing', label: 'Book a viewing', line: 'Hello Prospero, I’d like to book a viewing of this home.' },
  { id: 'payment', label: 'Payment options', line: 'Hello Prospero, can you send me the payment options for this home?' },
  { id: 'photos', label: 'More photos', line: 'Hello Prospero, can you send me more photos and a video of this home?' },
];
/** The link goes last and on its own line: WhatsApp then turns it into the picture card. */
export function homeMessage(h: Home, line = intents[0].line) {
  return `${line}\n\n${h.title}, ${areaName(h.area)}\n${beds(h.bedrooms)}, ${baths(h.bathrooms)}\n${[`${m2(h.size)} built`, outside(h), poolText(h).toLowerCase()].filter(Boolean).join(', ')}\n${priceText(h)}\nRef ${h.ref}\n\n${site.url}${h.url}`;
}
export const hello = (about = '') => waLink(`Hello Prospero, ${about || 'I’m looking for a home and would like some help.'}`);
