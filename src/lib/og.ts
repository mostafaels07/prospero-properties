import satori from 'satori';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/** Link pictures, 1200 x 630 JPEG. WhatsApp, Facebook, LinkedIn and X all show this when a link is shared. */
const root = process.cwd();
const font = (p: string) => fs.readFileSync(path.join(root, 'node_modules/@fontsource', p));
const fonts = [
  { name: 'League Spartan', data: font('league-spartan/files/league-spartan-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
  { name: 'Figtree', data: font('figtree/files/figtree-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  { name: 'Figtree Ext', data: font('figtree/files/figtree-latin-ext-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
];
const W = 1200, H = 630, BAR = 190;
const el = (style: Record<string, unknown>, children?: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export async function card(o: { image: string; big: string; small: string; badge?: string }) {
  const logo = sharp(path.join(root, 'public/brand/prospero-logo-gold.png')).resize({ height: 84 });
  const size = o.big.length > 44 ? 44 : o.big.length > 30 ? 52 : 62;
  const svg = await satori(
    el({ width: W, height: BAR, background: '#0B3A40', padding: '0 48px', alignItems: 'center', justifyContent: 'space-between' }, [
      el({ flexDirection: 'column', width: 800 }, [
        el({ fontFamily: 'League Spartan', fontSize: size, lineHeight: 1.02, color: '#FFFFFF', paddingTop: 8 }, o.big),
        el({ fontFamily: 'Figtree, Figtree Ext', fontSize: 31, lineHeight: 1.25, color: '#F6D281', marginTop: 6 }, o.small),
      ]),
      el({ width: 240 }),
    ]) as any,
    { width: W, height: BAR, fonts },
  );
  const { data: mark, info } = await logo.png().toBuffer({ resolveWithObject: true });
  const layers: sharp.OverlayOptions[] = [
    { input: await sharp(Buffer.from(svg)).png().toBuffer(), left: 0, top: H - BAR },
    { input: mark, left: W - 48 - info.width, top: H - BAR + Math.round((BAR - info.height) / 2) },
  ];
  if (o.badge) {
    const w = 60 + o.badge.length * 17;
    const b = await satori(el({ width: w, height: 60, background: '#B4235A', color: '#fff', borderRadius: 8, alignItems: 'center', justifyContent: 'center', fontFamily: 'Figtree', fontSize: 30 }, o.badge) as any, { width: w, height: 60, fonts });
    layers.push({ input: await sharp(Buffer.from(b)).png().toBuffer(), left: 40, top: 40 });
  }
  const photo = await sharp(o.image).resize(W, H - BAR, { fit: 'cover', position: 'centre' }).toBuffer();
  return sharp({ create: { width: W, height: H, channels: 3, background: '#0B3A40' } })
    .composite([{ input: photo, left: 0, top: 0 }, ...layers]).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}
