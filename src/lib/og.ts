import satori from 'satori';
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

/** A full picture with the words at its foot, where a soft shade keeps them readable. */
export async function card(o: { image: string; big: string; small: string; badge?: string }) {
  const size = o.big.length > 44 ? 56 : o.big.length > 30 ? 66 : 82;
  const svg = await satori(
    el({ boxSizing: 'border-box', width: W, height: H, flexDirection: 'column', justifyContent: 'flex-end', padding: `0 ${EDGE}px 48px`, backgroundImage: 'linear-gradient(180deg, rgba(6,22,44,.34) 0%, rgba(6,22,44,0) 34%, rgba(6,22,44,.12) 52%, rgba(6,22,44,.84) 100%)' }, [
      el({ fontFamily: 'Marcellus', fontSize: size, lineHeight: 1.08, letterSpacing: '-0.01em', color: '#fff', maxWidth: 1000 }, o.big),
      el({ fontFamily: 'Hanken, Hanken Ext', fontSize: 34, lineHeight: 1.3, color: '#fff', marginTop: 12 }, o.badge ? `${o.small}. ${o.badge}` : o.small),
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
