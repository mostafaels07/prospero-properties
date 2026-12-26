/**
 * Reads a home's facts out of the text an owner or agent writes, so nobody fills in a form twice.
 * Used by the listing manager in the browser, by scripts/add-home.mjs and by the page itself. Plain JavaScript, no dependencies.
 */

/** Other ways people write the places on the site. The names in src/data/areas.ts are added by the caller. */
const alsoCalled = {
  mivida: ['mivida', 'mevida', 'ميفيدا'],
  'cairo-festival-city': ['cairo festival', 'festival city', 'cfc', 'كايرو فيستيفال'],
  'el-gouna': ['gouna', 'guna', 'الجونة'],
  villette: ['villette', 'villete', 'فيليت'],
  eastown: ['eastown', 'east town', 'إيستاون', 'ايستاون'],
  'katameya-dunes': ['katameya dunes', 'westin', 'قطامية ديونز', 'ويستن'],
  jefaira: ['jefaira', 'jefeira', 'جيفيرا'],
  'north-coast': ['north coast', 'sahel', 'ras el hekma', 'الساحل الشمالي'],
};
const types = [
  ['Twin house', /twin[\s-]?(?:house|villa)|توين/i], ['Townhouse', /town[\s-]?house|تاون\s?هاوس/i], ['Penthouse', /pent[\s-]?house|بنتهاوس/i], ['Duplex', /duplex|دوبلكس/i],
  ['Chalet', /chalet|شاليه/i], ['Villa', /villa|فيلا/i], ['Studio', /studio|استوديو/i], ['Apartment', /apartment|\bflat\b|\bapt\b|شقة/i],
];
const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const N = '(\\d[\\d,]*(?:\\.\\d+)?)', M2 = '\\s*(?:m\\s?2|m²|sq\\.?\\s?m(?:eters?|etres?)?|sqm|square met(?:er|re)s?|met(?:er|re)s?|متر|م2|م²|م\\b)';
const num = (s) => Number(String(s).replace(/,/g, ''));
const western = (s) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/٬/g, ',').replace(/٫/g, '.');

/** The first pattern that finds a believable number. */
function first(text, patterns, ok = () => true) {
  for (const p of patterns) for (const m of text.matchAll(new RegExp(p, 'gi'))) { const n = num(m[1]); if (n > 0 && ok(n)) return n; }
  return undefined;
}
function money(text) {
  const scale = { million: 1e6, millions: 1e6, mln: 1e6, mn: 1e6, m: 1e6, 'مليون': 1e6, thousand: 1e3, k: 1e3, 'ألف': 1e3 };
  const many = '(million|millions|mln|mn|m|مليون|thousand|k|ألف)?(?![\\w²])';
  const find = (sign) => {
    for (const [p, a, b] of [[`(?:${sign})\\s*:?\\s*${N}\\s*${many}`, 1, 2], [`${N}\\s*${many}\\s*(?:${sign})`, 1, 2]])
      for (const m of text.matchAll(new RegExp(p, 'gi'))) { const n = num(m[a]) * (scale[(m[b] ?? '').toLowerCase()] ?? 1); if (n >= 1000) return Math.round(n); }
    return undefined;
  };
  const usd = find('\\$|us\\s?\\$|usd|us dollars?|dollars?|دولار');
  const egp = find('\\begp|\\bl\\.?e\\.?(?![a-z])|egyptian pounds?|pounds?|جنيه');
  const bare = usd || egp ? undefined : [...text.matchAll(new RegExp(`(?:price|asking|السعر)[^\\n\\d]{0,20}${N}\\s*${many}`, 'gi'))].map((m) => num(m[1]) * (scale[(m[2] ?? '').toLowerCase()] ?? 1)).find((n) => n >= 1000);
  return { price: egp ?? (bare && Math.round(bare)), usd: egp ? undefined : usd };
}

/**
 * header and text are what the person wrote. places: [[slug, name], ...], quarters: [[name, slug], ...] for neighbourhoods inside a place.
 * Only what the text really says comes back; everything else is left out.
 */
export function readListing(header = '', text = '', { places = [], quarters = [] } = {}) {
  const head = western(header), all = western(`${header}\n${text}`), lines = all.split('\n').map((l) => l.trim()).filter(Boolean), out = {};
  /* Sentences about what could be built one day say nothing about what is there. */
  const real = lines.flatMap((l) => l.split(/(?<=[.!?])\s+/)).filter((l) => !/\b(?:to (?:build|design|add|create)|room for|space for|potential|possib|could|you can)\b/i.test(l)).join('\n');
  const low = all.toLowerCase(), topLow = head.toLowerCase();

  const quarter = quarters.find(([n]) => low.includes(n.toLowerCase()));
  const named = Object.entries(alsoCalled).map(([slug, names]) => [slug, [...names, ...places.filter(([s]) => s === slug).map(([, n]) => n.toLowerCase())]]);
  const place = (where) => named.find(([, names]) => names.some((n) => where.includes(n)))?.[0];
  out.area = quarter?.[1] ?? place(topLow) ?? place(low);
  if (quarter) out.neighbourhood = quarter[0];

  out.type = (types.find(([, r]) => r.test(head)) ?? types.find(([, r]) => r.test(lines.find((l) => /type\s*:/i.test(l)) ?? '')) ?? types.find(([, r]) => r.test(all)))?.[0];
  out.purpose = /for rent|to rent|rental price|\bper month\b|monthly rent|\ba month\b|للإيجار|للايجار/i.test(all) ? 'rent' : 'sale';
  const { price, usd } = money(all);
  out.price = price; out.usd = usd;

  const spelled = real.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)(?=[\s-]+(?:master |main |large )?(?:bed|bath))/gi, (w) => words[w.toLowerCase()]);
  out.bedrooms = first(spelled, [`bed\\s?rooms?\\s*[:=–-]\\s*${N}`, `${N}[\\s-]*(?:master |main |large )?bed(?:\\s?rooms?|s)?\\b`, `${N}\\s?(?:br|bdr|bhk)\\b`, `${N}\\s*(?:غرف|غرفة)`, 'غرف(?:\\s+(?:ال)?نوم)?\\s*:?\\s*(\\d+)'], (n) => n < 21);
  if (!out.bedrooms && out.type === 'Studio') out.bedrooms = 0;
  out.bathrooms = first(spelled, [`bath\\s?rooms?\\s*[:=–-]\\s*${N}`, `${N}[\\s-]*bath(?:\\s?rooms?|s)?\\b`, `${N}\\s*(?:حمامات|حمام)`, 'حمامات?\\s*:?\\s*(\\d+)'], (n) => n < 21);

  /* Figures for the whole resort can be huge, so a home's own area has to look like one. */
  const area = (n) => n >= 15 && n <= 20000;
  out.land = first(all, [`(?:plot|land)(?:\\s+(?:size|area))?\\s*(?::|=|–|-|of|is)?\\s*${N}${M2}`, `${N}${M2}\\s*(?:of\\s+)?(?:seafront |lakefront |corner |private )?(?:plot|land)`, `مساحة الأرض\\s*:?\\s*${N}`], area);
  out.size = first(all, [`(?:built[\\s-]*up(?:\\s+area)?|bua|built(?:\\s+area)?|internal area|unit (?:size|area)|living area)\\s*(?::|=|–|-|of|is)?\\s*${N}${M2}`, `${N}${M2}\\s*(?:built|bua|of living)`, `مساحة (?:المباني|البناء)\\s*:?\\s*${N}`], area);
  out.garden = first(all, [`garden(?:\\s+(?:size|area))?\\s*(?::|=|–|-|of)?\\s*${N}${M2}`, `${N}${M2}\\s*(?:private |landscaped )?garden`], area);
  if (!out.garden && /\b(?:private|own|landscaped)\s+(?:\w+\s+)?garden\b(?!\s+views?)|\bgarden\s+(?:apartment|apt|flat|duplex)\b|\bwith (?:a |its )?garden\b(?!\s+views?)|حديقة خاصة|بحديقة/i.test(real)) out.garden = true;
  out.terrace = first(all, [`(?:roof|terrace)(?:\\s+(?:size|area))?\\s*(?::|=|–|-|of)?\\s*${N}${M2}`, `${N}${M2}\\s*(?:private |open )?(?:roof|terrace)`], area);
  /* One figure in the header with no word beside it: the plot of a house, the inside of a flat. */
  const lone = first(head, [`${N}${M2}`], area);
  if (lone && lone !== out.size && lone !== out.land && lone !== out.garden && lone !== out.terrace) { const k = ['Villa', 'Twin house', 'Townhouse'].includes(out.type) ? 'land' : 'size'; out[k] ??= lone; }

  /* The same for a single figure in the text, when it is the only one that could be a home. */
  const others = out.size || out.land ? [] : [...new Set([...real.matchAll(new RegExp(`${N}${M2}`, 'gi'))].map((m) => num(m[1])).filter((n) => n >= 20 && n <= 3000 && n !== out.garden && n !== out.terrace))];
  if (others.length === 1) out[['Villa', 'Twin house', 'Townhouse'].includes(out.type) ? 'land' : 'size'] = others[0];

  out.pool = /private\s+(?:swimming\s+|infinity\s+|heated\s+)*pool|own pool|حمام سباحة خاص/i.test(real) ? 'private' : /(?:shared|communal)\s+(?:swimming\s+)?pool/i.test(real) ? 'shared' : undefined;
  const views = [['Sea', 'sea|beach|mediterranean|red sea|بحر|البحر'], ['Lake', 'lake|بحيرة|البحيرة'], ['Lagoon', 'lagoons?'], ['Golf course', 'golf(?: course)?'], ['Marina', 'marina'], ['Pool', 'pool'], ['Park', 'park'], ['Garden', 'garden|landscape|greenery']];
  const seen = (where, r) => views.map(([v, w]) => [v, where.search(new RegExp(r(w), 'i'))]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0]?.[0];
  out.view = seen(head, (w) => `(?:^|\\|)\\s*(?:direct |full |open )?(?:${w})(?:[\\s-]*(?:front|view|views))?\\s*(?:\\||$)|\\b(?:${w})[\\s-]*(?:front|views?)|\\brow\\s+(?:from the\\s+)?(?:${w})\\b`) ?? seen(real, (w) => `(?:${w})[\\s-]*views?\\b|views? (?:of|over|across|to) (?:the )?(?:\\w+ )?(?:${w})\\b|overlook(?:s|ing)? (?:the |a )?(?:\\w+ )?(?:${w})\\b|(?:إطلالة على|يطل على) (?:${w})`);

  out.furnished = /un[\s-]?furnished|not furnished|غير مفروش/i.test(all) ? 'Unfurnished' : /(?:semi|part(?:ly|ially))[\s-]+furnished/i.test(all) ? 'Partly furnished' : /furnished|furnishing\s*:\s*full|مفروش/i.test(all) ? 'Furnished' : undefined;
  out.finishing = /core\s*(?:and|&|\+)?\s*shell|red brick|طوب أحمر/i.test(all) ? 'Core and shell' : /semi[\s-]?finished|نصف تشطيب/i.test(all) ? 'Semi-finished' : /(?:fully|super lux|ultra[\s-]super lux|luxur\w+)?\s*finished|turn[\s-]?key|تشطيب/i.test(all) || out.furnished === 'Furnished' ? 'Fully finished' : undefined;
  const later = all.match(/(?:delivery|handover|hand over|delivered)\s*(?:date|in|by|:|–|-)*\s*((?:q[1-4]\s*)?20[2-4]\d|(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+20[2-4]\d)/i)?.[1];
  out.delivery = /ready to move|move[\s-]?in[\s-]?ready|immediate (?:delivery|handover)|ready for (?:delivery|handover)|استلام فوري/i.test(all) ? 'Ready to move' : later;
  out.parking = first(all, ['(\\d+)\\s*(?:covered |underground |private )?(?:parking|garage|car)\\b', '(?:parking|garage)(?:\\s+(?:spaces?|spots?))?\\s*:\\s*(\\d+)'], (n) => n < 11);

  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined));
}

const bullet = /^\s*(?:[-–—•*·▪●○►➤✓✔✅☑]\uFE0F?|\d{1,2}[.)])\s+/;
const small = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
/** "LIFE IN EL GOUNA" becomes "Life in El Gouna". Anything else stays as it was typed. */
const calm = (s) => (/[a-z]/.test(s) || !/[A-Z]{3}/.test(s) ? s : s.toLowerCase().split(' ').map((w, i) => (i && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' '));

/** A line that only gives the price. The page shows the price by itself, so an old one never stays behind in the text. */
const onlyPrice = /^(?:asking |the )?price\b.{0,12}\d[^.]{0,30}\.?$/i;
/** The text as it was written, cut into headings, paragraphs and lists. */
export function textBlocks(text = '') {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()), out = [];
  let gap = true;
  for (const [i, l] of lines.entries()) {
    if (!l || onlyPrice.test(l.replace(bullet, ''))) { gap = true; continue; }
    const last = out.at(-1), next = lines.slice(i + 1).find(Boolean) ?? '';
    if (bullet.test(l)) { const item = l.replace(bullet, ''); if (last?.list) last.list.push(item); else out.push({ list: [item] }); }
    else if (l.length <= 60 && !/[.!?,;،؟]$/.test(l) && next && (l.endsWith(':') || (/[A-Z]{3}/.test(l) && !/[a-z]/.test(l)) || (gap && bullet.test(next)))) out.push({ head: calm(l.replace(/\s*:$/, '')) });
    else if (last?.text && !gap) last.text += ` ${l}`;
    else out.push({ text: l });
    gap = false;
  }
  return out;
}
/** The first paragraph in plain words, for search results and link previews. */
export const opening = (text = '') => textBlocks(text).find((b) => b.text)?.text ?? text.replace(/\s+/g, ' ').trim();
