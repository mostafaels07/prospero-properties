import { site, kinds } from '../data/site';
import type { Area, Home, News, Place } from './data';
import { areaName } from './data';
import { picture, to, type Lang } from '../i18n';
import { opening } from './listing-text.js';

const abs = (p: string) => new URL(p, site.url).href;
export const orgId = `${site.url}/#company`;
export const organization = {
  '@type': 'RealEstateAgent', '@id': orgId, name: site.name, alternateName: site.nameAr, url: `${site.url}/`, description: site.description,
  logo: { '@type': 'ImageObject', url: abs('/icon-512.png'), width: 512, height: 512 }, image: abs('/og/home.jpg'),
  ...(site.whatsapp && { telephone: `+${site.whatsapp}` }), ...(site.email && { email: site.email }),
  address: { '@type': 'PostalAddress', addressCountry: 'EG', addressRegion: 'Cairo' },
  areaServed: ['New Cairo', 'El Gouna', 'North Coast, Egypt', 'New Heliopolis'].map((name) => ({ '@type': 'Place', name })),
};
export const website = { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: ['en', 'ar'], publisher: { '@id': orgId } };
export const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(url) })),
});
export const faqPage = (faqs: [string, string][]) => ({
  '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
export const areaPlace = (a: Area, lang: Lang = 'en') => ({
  '@type': 'Place', '@id': `${site.url}/${a.slug}/#place`, name: a.name, alternateName: lang === 'ar' ? areaName(a.slug) : a.ar, description: a.answer, url: abs(to(lang, `/${a.slug}/`)),
  ...(!a.roughly && { geo: { '@type': 'GeoCoordinates', latitude: a.lat, longitude: a.lng } }), address: { '@type': 'PostalAddress', addressLocality: a.region, addressCountry: 'EG' },
});
export const article = (o: { lang: Lang; headline: string; description: string; url: string; image: string; published: string; modified: string; about?: object[]; citations?: { name: string; url: string }[] }) => ({
  '@type': 'Article', headline: o.headline, description: o.description, mainEntityOfPage: abs(to(o.lang, o.url)), image: abs(picture(o.lang, o.image)), inLanguage: o.lang,
  datePublished: o.published, dateModified: o.modified, author: { '@id': orgId }, publisher: { '@id': orgId },
  ...(o.about && { about: o.about }), ...(o.citations?.length && { citation: o.citations.map((c) => ({ '@type': 'CreativeWork', name: c.name, url: c.url })) }),
});
export const placeList = (name: string, places: Place[], a: Area, url: string, lang: Lang = 'en') => ({
  '@type': 'ItemList', name, numberOfItems: places.length,
  itemListElement: places.map((p, i) => ({
    '@type': 'ListItem', position: i + 1, url: abs(to(lang, `${url}#${p.id}`)),
    item: {
      '@type': kinds[p.kind].schema, name: p.name, description: p.what,
      ...(['restaurant', 'cafe'].includes(p.kind) && { servesCuisine: p.type }),
      address: { '@type': 'PostalAddress', streetAddress: `${p.spot}, ${a.name}`, addressLocality: a.region, addressCountry: 'EG' },
    },
  })),
});
export const eventItem = (n: News, a: Area) => ({
  '@type': 'Event', name: n.title, description: n.text, startDate: n.start, endDate: n.end, eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', url: n.source.url, image: abs(`/og/${a.slug}.jpg`),
  location: { '@type': 'Place', name: a.name, address: { '@type': 'PostalAddress', addressLocality: a.name, addressCountry: 'EG' } },
});
export const homeListing = (h: Home, a: Area, images: string[], lang: Lang = 'en') => ({
  '@type': 'RealEstateListing', name: h.title, description: opening(h.description) || h.headline || h.title, url: abs(h.url), inLanguage: lang, image: images.map(abs), dateModified: h.updated,
  mainEntity: {
    '@type': ['Villa', 'Townhouse', 'Twin house'].includes(h.type) ? 'SingleFamilyResidence' : 'Apartment', name: h.title,
    ...(h.bedrooms !== null && { numberOfBedrooms: h.bedrooms }), ...(h.bathrooms !== null && { numberOfBathroomsTotal: h.bathrooms }), ...(h.size && { floorSize: { '@type': 'QuantitativeValue', value: h.size, unitCode: 'MTK' } }),
    ...(h.neighbourhood && { address: { '@type': 'PostalAddress', streetAddress: h.neighbourhood, addressLocality: a.name, addressRegion: a.region, addressCountry: 'EG' } }),
    amenityFeature: h.features.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })), containedInPlace: { '@id': `${site.url}/${a.slug}/#place` },
  },
  ...(h.price && {
    offers: {
      '@type': 'Offer', price: h.price, priceCurrency: 'EGP', offeredBy: { '@id': orgId }, url: abs(h.url),
      businessFunction: h.purpose === 'rent' ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell',
      availability: h.status === 'available' ? 'https://schema.org/InStock' : h.status === 'reserved' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/SoldOut',
      ...(h.purpose === 'rent' && { priceSpecification: { '@type': 'UnitPriceSpecification', price: h.price, priceCurrency: 'EGP', unitCode: 'MON' } }),
    },
  }),
});
