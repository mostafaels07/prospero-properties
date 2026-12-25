// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import { areas } from './src/data/areas.ts';

/** Pages that must stay out of search: samples, admin, embeds and guide pages still on hold. Kept in step with the noindex tag in Base.astro. */
const dir = new URL('./src/content/homes/', import.meta.url);
const homes = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ slug: f.slice(0, -5), ...JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')) }));
const live = homes.filter((h) => !h.sample);
const hidden = [/\/admin\//, /\/embed\//, /\/404/, ...homes.filter((h) => h.sample).map((h) => new RegExp(`/homes/${h.slug}/$`))];
if (!live.length) hidden.push(/\/homes\/$/);
for (const a of areas) {
  if (!live.some((h) => h.area === a.slug)) hidden.push(new RegExp(`/${a.slug}/homes/$`));
  for (const t of a.topics) if (t.hold) hidden.push(new RegExp(`/${a.slug}/${t.slug}/$`));
}
const today = new Date().toISOString();

export default defineConfig({
  site: 'https://prosperoproperties.org',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [sitemap({ filter: (page) => !hidden.some((r) => r.test(page)), serialize: (item) => ({ ...item, lastmod: today }) })],
});
