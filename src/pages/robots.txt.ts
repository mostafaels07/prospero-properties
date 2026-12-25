import { site } from '../data/site';
/** Search engines and AI assistants are both welcome: being quoted by them is part of the plan. */
const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'meta-externalagent', 'CCBot'];
export const GET = () => new Response(`User-agent: *\nAllow: /\n\n${ai.map((a) => `User-agent: ${a}`).join('\n')}\nAllow: /\n\nSitemap: ${site.url}/sitemap-index.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
