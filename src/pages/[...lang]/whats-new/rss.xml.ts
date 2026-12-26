import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { areaName, getNews } from '../../../lib/data';
import { both, langOf, to, translator } from '../../../i18n';
export const getStaticPaths = () => both();
export async function GET(context: APIContext) {
  const lang = langOf(context.url), t = translator(lang), news = await getNews(undefined, lang);
  return rss({
    title: t('What’s new, by Prospero Properties'), description: t('Openings, events and changes in New Cairo, El Gouna and the North Coast.'), site: context.site!, customData: `<language>${lang}</language>`,
    items: news.map((n) => ({ title: n.title, description: n.text, pubDate: new Date(`${n.date}T09:00:00+02:00`), link: to(lang, `/whats-new/#${n.id}`), categories: [areaName(n.area, lang)] })),
  });
}
