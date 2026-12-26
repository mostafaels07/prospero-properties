import satori from 'satori';
import { icons } from './icons';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import type { Lang } from '../i18n';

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

const iconSvg = (name: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="92" height="92" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const symbol = (name: string) => ({ type: 'img', props: { width: 46, height: 46, src: `data:image/svg+xml;base64,${Buffer.from(iconSvg(name)).toString('base64')}` } });

const SHADE = [['0', '.5'], ['.28', '0'], ['.5', '.2'], ['1', '.84']];
type Card = { image: string; big: string; small: string; badge?: string; facts?: { icon: string; value: string }[]; lang?: Lang };
type Layer = { input: Buffer; left: number; top: number };

/** A full picture with the words at its foot, where a soft shade keeps them readable. */
export async function card(o: Card) {
  const rtl = o.lang === 'ar';
  const mark = await sharp(path.join(root, 'public/brand/prospero-logo-gold.png')).resize({ height: 76 }).png().toBuffer({ resolveWithObject: true });
  const photo = await sharp(o.image).resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
  return sharp(photo).composite([
    ...(rtl ? await arabicWords(o) : await englishWords(o)),
    { input: mark.data, left: rtl ? EDGE : W - EDGE - mark.info.width, top: 48 },
  ]).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

async function englishWords(o: Card): Promise<Layer[]> {
  const size = o.big.length > 44 ? 56 : o.big.length > 30 ? 66 : 82;
  const svg = await satori(
    el({ boxSizing: 'border-box', width: W, height: H, flexDirection: 'column', justifyContent: 'flex-end', padding: `0 ${EDGE}px 48px`, backgroundImage: `linear-gradient(180deg, ${SHADE.map(([at, a]) => `rgba(6,22,44,${a}) ${Number(at) * 100}%`).join(', ')})` }, [
      el({ fontFamily: o.facts ? 'Hanken, Hanken Ext' : 'Marcellus', fontSize: size, lineHeight: 1.08, letterSpacing: o.facts ? '-0.025em' : '-0.01em', color: '#fff', maxWidth: 1000 }, o.big),
      el({ fontFamily: 'Hanken, Hanken Ext', fontSize: 34, lineHeight: 1.3, color: '#fff', marginTop: 12 }, o.badge ? `${o.small}. ${o.badge}` : o.small),
      ...(o.facts ? [el({ marginTop: 20 }, o.facts.map((f) => el({ alignItems: 'center', marginRight: 40, fontFamily: 'Hanken, Hanken Ext', fontSize: 38, color: '#fff' }, [symbol(f.icon), el({ marginLeft: 14 }, f.value)])))] : []),
    ]) as any,
    { width: W, height: H, fonts },
  );
  return [{ input: await sharp(Buffer.from(svg)).png().toBuffer(), left: 0, top: 0 }];
}

/** Arabic letters change shape as they join, which satori cannot do. Pango, inside sharp, can. The words run from the right edge. */
async function arabicWords(o: Card): Promise<Layer[]> {
  const line = async (text: string, size: number, head = false, width?: number) => {
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const made = await sharp({ text: { text: `<span foreground="white">${safe}</span>`, font: `Prospero Arabic ${head ? 'Head' : 'Text'} ${size}`, fontfile: path.join(root, 'src/assets/fonts', `arabic-${head ? 'head' : 'text'}.ttf`), rgba: true, dpi: 72, ...(width && { width }) } }).png().toBuffer({ resolveWithObject: true });
    return { input: made.data, w: made.info.width, h: made.info.height };
  };
  const shade = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${SHADE.map(([at, a]) => `<stop offset="${at}" stop-color="#06162c" stop-opacity="${a}"/>`).join('')}</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  const layers: Layer[] = [{ input: Buffer.from(shade), left: 0, top: 0 }];
  let foot = H - 52;
  if (o.facts) {
    let right = W - EDGE;
    for (const f of o.facts) {
      const icon = await sharp(Buffer.from(iconSvg(f.icon))).resize(46, 46).png().toBuffer(), word = await line(f.value, 36);
      layers.push({ input: icon, left: right - 46, top: foot - 46 }, { input: word.input, left: right - 60 - word.w, top: Math.round(foot - 23 - word.h / 2) });
      right -= 60 + word.w + 42;
    }
    foot -= 46 + 24;
  }
  const small = await line(o.badge ? `${o.small}. ${o.badge}` : o.small, 34);
  layers.push({ input: small.input, left: W - EDGE - small.w, top: foot - small.h });
  foot -= small.h + 26;
  const big = await line(o.big, o.big.length > 38 ? 58 : o.big.length > 26 ? 68 : 82, !o.facts, W - EDGE * 2);
  layers.push({ input: big.input, left: W - EDGE - big.w, top: foot - big.h });
  return layers;
}
