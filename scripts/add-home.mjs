/**
 * Adds a home from a folder: the photos, and text.txt with the header on its first line and the text below it.
 *   node scripts/add-home.mjs <folder> [--price 35000000] [--rate 53.98] [--bedrooms 5] [--area mivida] [--id mivida-my-home] [--dry]
 * Photos go up whole, in the order of their names. Add order.txt (one file name or part of a name per line) for another order.
 * --rate turns a price in dollars into pounds. Any fact the text does not give can be passed by its name.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { readListing } from '../src/lib/listing-text.js';

const [folder, ...rest] = process.argv.slice(2);
if (!folder) { console.error('Which folder? node scripts/add-home.mjs <folder with photos and text.txt>'); process.exit(1); }
const flags = {};
for (let i = 0; i < rest.length; i += 1) if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[(i += 1)] : true;
const { rate, id: wanted, dry, ...given } = flags;
for (const k of ['price', 'bedrooms', 'bathrooms', 'size', 'land', 'garden', 'terrace', 'parking']) if (given[k] !== undefined) given[k] = Number(String(given[k]).replace(/,/g, ''));

const dir = 'src/content/homes', homes = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const source = fs.readFileSync('src/data/areas.ts', 'utf8');
const places = [...source.matchAll(/slug: '([^']+)', name: '([^']+)'/g)].map((m) => [m[1], m[2]]);
const quarters = [...source.matchAll(/slug: '([^']+)', name: '|neighbourhoods: \[\{\s*name: '([^']+)'/g)].reduce((o, m) => (m[1] ? { ...o, at: m[1] } : { ...o, list: [...o.list, [m[2], o.at]] }), { list: [] }).list;

const [title, ...body] = fs.readFileSync(path.join(folder, 'text.txt'), 'utf8').replace(/\r/g, '').trim().split('\n');
const description = body.join('\n').trim(), { usd, ...found } = readListing(title, description, { places, quarters });
if (usd && !found.price && rate) found.price = Math.round((usd * Number(rate)) / 100000) * 100000;
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const header = (s) => s.trim().replace(/\s*\|\s*/g, '\u00a0| '); // no line starts with a bar
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const ref = `PP-${Math.max(100, ...homes.map((h) => Number(String(h.ref).replace(/\D/g, '')) || 0)) + 1}`;
const home = { sample: false, status: 'available', ref, title: header(title), price: null, bedrooms: null, bathrooms: null, size: null, ...found, ...given, headline: '', description, good: [], know: [], features: [], updated: today, featured: true };
for (const k of ['area', 'type']) if (!home[k]) { console.error(`The text does not say the ${k}. Add --${k} "…"`); process.exit(1); }
const id = wanted ?? `${home.area}-${slug(home.title) || slug(`${home.type} ${ref}`)}`, file = path.join(dir, `${id}.json`);

let photos = fs.readdirSync(folder).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const orderFile = path.join(folder, 'order.txt');
if (fs.existsSync(orderFile)) { const first = fs.readFileSync(orderFile, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => photos.find((p) => p.includes(l)) ?? console.error(`order.txt: no photo called ${l}`)).filter(Boolean); photos = [...new Set([...first, ...photos])]; }
if (!photos.length) { console.error('There are no photos in this folder.'); process.exit(1); }

const { title: t, description: d, good, know, features, ...facts } = home;
console.log(id, facts, usd ? { usd } : '', `${photos.length} photos`);
const missing = ['price', 'bedrooms', 'bathrooms', 'size'].filter((k) => home[k] === null);
if (missing.length) console.log(`Still to ask: ${missing.join(', ')}`);
if (dry) process.exit(0);
if (fs.existsSync(file)) { console.error(`${file} is already there. Choose another --id.`); process.exit(1); }

fs.mkdirSync(`src/assets/homes/${id}`, { recursive: true });
home.photos = photos.map((p, i) => ({ from: p, file: `${id}/${String(i + 1).padStart(2, '0')}.jpg`, room: '' }));
/* Upright and in sRGB, 2,000 px at most. Never cropped, never recoloured. The hidden data, such as where it was taken, is left out. */
let next = 0;
await Promise.all([1, 2, 3, 4].map(async () => { while (next < home.photos.length) { const p = home.photos[next]; next += 1; await sharp(path.join(folder, p.from)).rotate().toColourspace('srgb').resize(2000, 2000, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(`src/assets/homes/${p.file}`); } }));
home.photos = home.photos.map(({ from, ...p }) => p);
fs.writeFileSync(file, `${JSON.stringify(home, null, 2)}\n`);
console.log(`Added ${file}. Now: npm run build && npm run check`);
