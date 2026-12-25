import satori from 'satori';
import fs from 'node:fs';
import { areas, type Area } from '../../data/areas';
const f = (p: string) => fs.readFileSync(`${process.cwd()}/node_modules/@fontsource/${p}`);
const fonts = [{ name: 'S', data: f('league-spartan/files/league-spartan-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const }, { name: 'F', data: f('figtree/files/figtree-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const }];
export const getStaticPaths = () => areas.map((a) => ({ params: { area: a.slug }, props: { a } }));
export async function GET({ props }: { props: { a: Area } }) {
  const mark = `data:image/svg+xml;base64,${fs.readFileSync('public/favicon.svg').toString('base64')}`;
  const svg = await satori({ type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', width: '100%', height: '100%', background: '#0B3A40', borderRadius: 8, alignItems: 'center', padding: '0 14px', gap: 12 }, children: [
    { type: 'img', props: { src: mark, width: 40, height: 40 } },
    { type: 'div', props: { style: { display: 'flex', flexDirection: 'column' }, children: [
      { type: 'div', props: { style: { fontFamily: 'F', fontSize: 12.5, color: '#F6D281' }, children: 'In the Prospero guide to' } },
      { type: 'div', props: { style: { fontFamily: 'S', fontSize: props.a.name.length > 14 ? 16 : 21, color: '#fff', marginTop: 4, lineHeight: 1 }, children: props.a.name } }] } }] } } as any, { width: 220, height: 72, fonts });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
