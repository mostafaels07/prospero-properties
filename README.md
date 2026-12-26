# Prospero Properties

The website for prosperoproperties.org. It is a static Astro site: no database, no server, no monthly bill.

## Day to day

Open `/admin/` on the live site to add or edit homes, places and news from a phone. Each save is one commit to `main`, and the host rebuilds the site.

- A home needs three things: photos, a header and a text. The price, place, bedrooms, sizes, pool and view are read from the text (`src/lib/listing-text.js`) and can be changed by hand. The facts a text does not give are left out.
- The first photo of a home is its cover and its WhatsApp picture. Photos are shown whole, as they were sent. They are never cropped.
- Built area, land, garden, terrace, pool, bedrooms, bathrooms and parking show as icons. Leave a field empty and its icon is left out.
- Sample homes stay on the site, marked as samples and after the real ones, while `samples` is `true` in `src/data/site.ts`. Set it to `false` before launch.
- Sample homes, `/admin/` and the embed are never shown to search engines.

### The same from a computer

Put the photos in a folder with a `text.txt`: the header on the first line, the text below it. Then:

    node scripts/add-home.mjs path/to/folder --dry

It prints the facts it read and what is still missing. Run it again without `--dry` to add the home. Photos keep the order of their file names, or of an `order.txt` with one file name a line. Any fact can be given by hand, such as `--price 35000000`, `--bedrooms 5` or `--area jefaira`. A price in dollars needs the day's rate: `--rate 53.98`.

## Settings

- `src/data/site.ts`: the WhatsApp number (digits only, with the country code), email, site address, the buyer’s fee and the owner’s fee. The owner’s fee shows only on the form at `/sell/`, never where a buyer reads.
- `src/data/areas.ts`: the area guides, facts and prices, each with its source. `hold: true` keeps a short page out of Google until it has more to say. `part` names the wider place around it: homes in Jefaira are also listed under the North Coast.
- `src/content/journal/*.md`: articles. Their Arabic is in `src/content/journal-ar/`, under the same file names.

## Two languages

English is at `/` and Arabic at `/ar/`, with the same addresses after that. Every page exists in both, and each names the other for search engines (`hreflang`).

- Pages live once, in `src/pages/[...lang]/`. Text is written in English, as `t('See homes')`, and its Arabic is looked up in `src/i18n/ar/ui.json`. If a sentence has no Arabic, the build stops and says which one.
- `areas.json`, `places.json`, `names.json` and `homes.json` in the same folder hold the Arabic of the guides, the places, their names and the choices in the listing manager.
- Homes, places and news have fields for Arabic in `/admin/`. Without them, a home gets an Arabic title made from its facts, and the rest shows as it was typed.
- Words that change with a number are written with bars: `{n} home|{n} homes` in English, and four forms in Arabic (one, two, 3 to 10, 11 and more). See `src/i18n/pick.js`.
- `site.js` says its words with `say('…')`. The Arabic for them travels with each Arabic page.
- The company's name in Arabic is `nameAr` in `src/data/site.ts`.
- El Messiri for Arabic headings, IBM Plex Sans Arabic for Arabic text. English pages do not load them, except an area guide, which shows the place's Arabic name. The fonts for the link pictures are Marcellus with El Messiri and Hanken Grotesk with IBM Plex Sans Arabic, joined into one file each (`src/assets/fonts/arabic-*.ttf`, SIL Open Font License).

## How it looks

- White page, ink text, thin lines, square corners. Gold is for the logo alone, and the pictures carry the colour. Everything is in `src/styles/global.css`.
- Marcellus for headings and large text, Hanken Grotesk for the rest and for every number, because Marcellus draws its zero like the letter O.
- Icons are thin lines on one grid, in `src/lib/icons.ts`. Facts go in icons, numbers and short lists, not in sentences.
- Owners are asked to list their home on the first screen, in the bar at the top of every page, in the list of homes and at `/sell/`, which writes the WhatsApp message for them.
- `public/light/` holds one house in 18 lights from dawn to night, tall (`p`), wide (`l`) and sky only (`s`). `src/scripts/light.js` picks the one that matches the sun in Cairo now, and keeps the last light of sunset through the night.
- A place whose pictures are photographs has `photos` in `src/data/areas.ts`. Without it, the page says that its pictures are illustrations. Photographs from Wikimedia Commons (CC BY-SA 4.0) name the photographer there: the name then shows on the picture and on `/photo-credits/`. Use only photographs that are ours, or that a licence or a written permission allows.
- Each place has three pictures in `src/assets/areas/`: `mivida.jpg` (tall, with clear sky at the top for the title), `mivida-wide.jpg` and `mivida-late.jpg`. Keep the names and shapes when real photos replace them.

## Work on it

```
npm install
npm run dev       # http://localhost:4321
npm run build     # writes dist/
npm run check     # links, titles, structured data, link pictures, both languages, what is hidden from search
```

`node scripts/preview.mjs <new folder>` packs the built site into a single shareable preview.

## Hosting

Any static host works. Build command `npm run build`, output folder `dist`, Node 22. `public/_headers` holds the caching and security headers in the format Cloudflare Pages and Netlify read.

After the first launch: add the domain in Google Search Console and Bing Webmaster Tools and submit `https://prosperoproperties.org/sitemap-index.xml`.
