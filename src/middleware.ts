import { defineMiddleware } from 'astro:middleware';
import { langOf } from './i18n';

/** On Arabic pages, links to other pages of the site lead to their Arabic version. A link with hreflang chooses its own language. */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (langOf(context.url) !== 'ar' || !response.headers.get('content-type')?.includes('text/html')) return response;
  const html = (await response.text())
    .replace(/<a\s[^>]*>/g, (tag) => (/\shreflang=/.test(tag) ? tag : tag.replace(/(\shref=")(\/(?!ar\/|admin\/)(?:[^"#?.]*\/)?)(?=["#?])/, '$1/ar$2')))
    .replace(/(<form\s[^>]*action=")(\/(?!ar\/))/g, '$1/ar$2');
  return new Response(html, { status: response.status, headers: response.headers });
});
