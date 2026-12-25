import satori from 'satori';
import fs from 'node:fs';
import { areas, type Area } from '../../data/areas';
import { fonts } from '../../lib/og';

/** A small badge that a cafe or shop in a guide can put on its own site, linking back to the guide. */
export const getStaticPaths = () => areas.map((a) => ({ params: { area: a.slug }, props: { a } }));
export async function GET({ props }: { props: { a: Area } }) {
  const mark = `data:image/svg+xml;base64,${fs.readFileSync('public/favicon.svg').toString('base64')}`;
  const svg = await satori({ type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', width: '100%', height: '100%', background: '#071A33', alignItems: 'center', padding: '0 14px', gap: 10 }, children: [
    { type: 'img', props: { src: mark, width: 44, height: 44 } },
    { type: 'div', props: { style: { display: 'flex', flexDirection: 'column' }, children: [
      { type: 'div', props: { style: { fontFamily: 'Hanken', fontSize: 12.5, color: '#fff' }, children: 'In the Prospero guide to' } },
      { type: 'div', props: { style: { fontFamily: 'Marcellus', fontSize: props.a.name.length > 14 ? 17 : 22, color: '#fff', marginTop: 3, lineHeight: 1.1 }, children: props.a.name } }] } }] } } as any, { width: 220, height: 72, fonts });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
