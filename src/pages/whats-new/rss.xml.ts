import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { areaName, getNews } from '../../lib/data';
export async function GET(context: APIContext) {
  const news = await getNews();
  return rss({
    title: 'What’s new, by Prospero Properties', description: 'Openings, events and changes in New Cairo, El Gouna and the North Coast.', site: context.site!,
    items: news.map((n) => ({ title: n.title, description: n.text, pubDate: new Date(`${n.date}T09:00:00+02:00`), link: `/whats-new/#${n.id}`, categories: [areaName(n.area)] })),
  });
}
