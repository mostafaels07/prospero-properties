import satori from 'satori';
import { icons } from './icons';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/** Link pictures, 1200 x 630 JPEG. WhatsApp, Facebook, LinkedIn and X all show this when a link is shared. */
const root = process.cwd();
export const ttf = (name: string) => fs.readFileSync(path.join(root, 'src/assets/fonts', `${name}.ttf`));
export const fonts = [
  { name: 'Marcellus', data: ttf('marcellus'), weight: 400 as const, style: 'normal' as const },
  { name: 'Hanken', data: ttf('hanken-grotesk'), weight: 400 as const, style: 'normal' as const },
  { name: 'Hanken Ext', data: ttf('hanken-grotesk-ext'), weight: 400 as const, style: 'normal' as const },
];
const W = 1200, H = 630, EDGE = 56;
const el = (style: Record<string, unknown>, children?: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

const symbol = (name: string) => ({ type: 'img', props: { width: 46, height: 46, src: `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="92" height="92" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`).toString('base64')}` } });

/** A full picture with the words at its foot, where a soft shade keeps them readable. */
export async function card(o: { image: string; big: string; small: string; badge?: string; facts?: { icon: string; value: string }[] }) {
  const size = o.big.length > 44 ? 56 : o.big.length > 30 ? 66 : 82;
  const svg = await satori(
    el({ boxSizing: 'border-box', width: W, height: H, flexDirection: 'column', justifyContent: 'flex-end', padding: `0 ${EDGE}px 48px`, backgroundImage: 'linear-gradient(180deg, rgba(6,22,44,.5) 0%, rgba(6,22,44,0) 28%, rgba(6,22,44,.2) 50%, rgba(6,22,44,.84) 100%)' }, [
      el({ fontFamily: o.facts ? 'Hanken, Hanken Ext' : 'Marcellus', fontSize: size, lineHeight: 1.08, letterSpacing: o.facts ? '-0.025em' : '-0.01em', color: '#fff', maxWidth: 1000 }, o.big),
      el({ fontFamily: 'Hanken, Hanken Ext', fontSize: 34, lineHeight: 1.3, color: '#fff', marginTop: 12 }, o.badge ? `${o.small}. ${o.badge}` : o.small),
      ...(o.facts ? [el({ marginTop: 20 }, o.facts.map((f) => el({ alignItems: 'center', marginRight: 40, fontFamily: 'Hanken, Hanken Ext', fontSize: 38, color: '#fff' }, [symbol(f.icon), el({ marginLeft: 14 }, f.value)])))] : []),
    ]) as any,
    { width: W, height: H, fonts },
  );
  const mark = await sharp(path.join(root, 'public/brand/prospero-logo-gold.png')).resize({ height: 76 }).png().toBuffer({ resolveWithObject: true });
  const photo = await sharp(o.image).resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
  return sharp(photo).composite([
    { input: await sharp(Buffer.from(svg)).png().toBuffer(), left: 0, top: 0 },
    { input: mark.data, left: W - EDGE - mark.info.width, top: 48 },
  ]).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}
