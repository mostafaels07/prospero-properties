import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const area = z.enum(['mivida', 'cairo-festival-city', 'el-gouna', 'villette', 'eastown', 'katameya-dunes', 'north-coast', 'jefaira']);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const source = z.object({ name: z.string(), url: z.url() });
const json = (name: string) => glob({ pattern: '*.json', base: `./src/content/${name}` });

const homes = defineCollection({
  loader: json('homes'),
  schema: z.object({
    sample: z.boolean().default(false),
    status: z.enum(['available', 'reserved', 'sold', 'hidden']).default('available'),
    ref: z.string(), title: z.string(), area, neighbourhood: z.string().default(''),
    type: z.enum(['Villa', 'Twin house', 'Townhouse', 'Apartment', 'Penthouse', 'Duplex', 'Chalet', 'Studio']),
    purpose: z.enum(['sale', 'rent']), price: z.number().positive().nullable().default(null),
    /** Empty means not known yet. The page then leads with the pool, the view and the furniture. */
    bedrooms: z.number().int().min(0).nullable().default(null), bathrooms: z.number().int().min(0).nullable().default(null),
    size: z.number().positive().nullable().default(null), land: z.number().positive().optional(), /** Its size in m², or true when there is one and its size is not known yet. */
    garden: z.union([z.number().positive(), z.literal(true)]).optional(), terrace: z.number().positive().optional(),
    pool: z.enum(['', 'private', 'shared']).default(''), view: z.string().default(''),
    floor: z.string().default(''), parking: z.number().int().default(0),
    finishing: z.string().default(''), furnished: z.string().default(''), delivery: z.string().default(''), payment: z.string().default(''),
    featured: z.boolean().default(false),
    headline: z.string().default(''), description: z.string().default(''),
    good: z.array(z.string()).default([]), know: z.array(z.string()).default([]), features: z.array(z.string()).default([]),
    /** Files live in src/assets/homes. The first photo is the cover and the WhatsApp picture. */
    photos: z.array(z.object({ file: z.string(), room: z.string().default(''), ar: z.string().optional() })).min(1),
    /** The Arabic page. Without it, the title is made from the facts and the English description is shown. */
    ar: z.object({ title: z.string().default(''), headline: z.string().default(''), description: z.string().default(''), good: z.array(z.string()).default([]), know: z.array(z.string()).default([]), features: z.array(z.string()).default([]) }).optional(),
    /** A point on the map, about a kilometre wide unless exact. Without one, the name of the place is used. */
    map: z.object({ lat: z.number().optional(), lng: z.number().optional(), link: z.url().optional(), exact: z.boolean().default(false) }).optional(),
    /** What is closest to this home, nearest first. A place that is not in our own guide needs its source. */
    nearby: z.array(z.object({ name: z.string(), kind: z.enum(['restaurant', 'cafe', 'shop', 'activity', 'school', 'health', 'transport']), where: z.string().default(''), ar: z.string().optional(), source: source.optional() })).default([]),
    plan: z.string().optional(), video: z.url().optional(),
    updated: day,
  }),
});

const places = defineCollection({
  loader: json('places'),
  schema: z.object({
    name: z.string(), area, kind: z.enum(['restaurant', 'cafe', 'shop', 'activity', 'school', 'health', 'transport']),
    type: z.string(), spot: z.string(), what: z.string(), ar: z.object({ what: z.string().optional() }).optional(), hours: z.string().optional(), bestFor: z.string().optional(),
    featured: z.boolean().optional(), isNew: z.boolean().optional(), status: z.enum(['opening', 'closed']).optional(), opens: z.string().optional(),
    source, checked: day, order: z.number().default(50),
  }),
});

const news = defineCollection({
  loader: json('news'),
  schema: z.object({
    title: z.string(), date: day, area, type: z.enum(['event', 'opening', 'coming', 'transport', 'property']),
    text: z.string(), ar: z.object({ title: z.string().optional(), text: z.string().optional() }).optional(), start: day.optional(), end: day.optional(), source,
  }),
});

const journal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string(), seo: z.string(), description: z.string(), answer: z.string(), date: day, updated: day,
    areas: z.array(area).default([]), image: area, order: z.number().default(50),
    faqs: z.array(z.tuple([z.string(), z.string()])).default([]), sources: z.array(source).default([]),
  }),
});

/** The same articles in Arabic, under the same file names. */
const journalAr = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/journal-ar' }),
  schema: z.object({ title: z.string(), seo: z.string(), description: z.string(), answer: z.string(), faqs: z.array(z.tuple([z.string(), z.string()])).default([]) }),
});

export const collections = { homes, places, news, journal, journalAr };
