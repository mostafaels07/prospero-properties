/** Area guides. Places, news and homes live in src/content and can be edited from /admin/. */
export type Src = { name: string; url: string };
export type PriceRow = { type: string; size: string; price: string; per?: string };
export type Topic = {
  slug: string; label: string; h1: string; title: string; description: string; intro: string;
  kinds?: string[]; faqs?: [string, string][];
  /** Open to visitors but kept out of Google until it has more to say than the area page. Remove to release it. */
  hold?: boolean;
};
/** Photographs of a place: the cover, and the second view in its guide. Those from Wikimedia Commons are CC BY-SA 4.0, which asks for the photographer, the source and the licence to be named. Ours have no credit, only where they were taken. */
export type Shot = { by?: string; url?: string };
export type Photos = { at?: string; cover: Shot; late: Shot & { alt: string } };
export const licence = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };
export type Area = {
  slug: string; name: string; ar: string; region: string; lat: number; lng: number; developer: string;
  /** A longer name for menus and cards, when people know the place by something else too. */
  label?: string;
  /** The wider place it lies in, by slug. Its homes are listed there too. */
  part?: string;
  /** Set when the three pictures are photographs, not illustrations. */
  photos?: Photos;
  /** The position is close enough for sunset times but has no published source, so search engines are not told it. */
  roughly?: boolean;
  title: string; description: string; h1: string; answer: string; alt: string; card: string;
  facts: { label: string; value: string; src: Src }[];
  why: { head: string; text: string }[];
  suits: string[]; think: string[];
  prices?: { note: string; checked: string; src: Src; rows: PriceRow[]; extra?: { text: string; src: Src }[]; more?: Src[] };
  /** Parts of a town. A home that names one in `neighbourhood` shows its facts. */
  neighbourhoods?: { name: string; text: string; facts: { icon: string; value: string; label: string }[]; src: Src; also?: Src }[];
  topics: Topic[]; faqs: [string, string][]; near: string[]; hubKinds?: string[];
};

const emaar: Src = { name: 'Emaar Misr', url: 'https://www.emaarmisr.com/our-communities/mivida-new-cairo/' };
const brochure: Src = { name: 'Emaar Misr brochure, 2026', url: 'https://www.emaarmisr.com/wp-content/uploads/2025/10/Emaar-Misr-Mivida-New-Cairo-Brochures-APR26-Blue-Views-Residences.pdf' };
const tpp: Src = { name: 'The Point Property', url: 'https://www.thepointproperty.com/compounds/mivida' };
const d5: Src = { name: 'D5 Realty', url: 'https://d5realty.com/mivida-vs-uptown-cairo-d5realty/' };
const cfcm: Src = { name: 'Cairo Festival City Mall', url: 'https://www.festivalcitymallcairo.com/home/aboutus' };
const cfcl: Src = { name: 'Cairo Festival City', url: 'https://www.cairofestivalcity.com/live/' };
const wcfc: Src = { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cairo_Festival_City' };
const alf: Src = { name: 'Al-Futtaim', url: 'https://www.alfuttaim.com/en/articles/dwight-school-cairo/' };
const vres: Src = { name: 'SODIC', url: 'https://www.sodic.com/our-developments/v-residences' };
const r1: Src = { name: 'R1 Properties', url: 'https://r1-properties.com/villette-new-cairo/' };
const ure: Src = { name: 'URE', url: 'https://ureeg.com/en/compound/villette' };
const et: Src = { name: 'Egypt Today', url: 'https://www.egypttoday.com/Article/6/135104/SODIC-Launches-EDNC-in-New-Cairo-Setting-a-New-Standard' };
const ena: Src = { name: 'Nawy', url: 'https://nawy.com/compound/925-eastown' };
const enr: Src = { name: 'Nawy', url: 'https://nawy.com/compound/22-eastown-residence' };
const eba: Src = { name: 'Bayut Egypt', url: 'https://www.bayut.eg/en/property/details-504243954.html' };
const kdn: Src = { name: 'Nawy', url: 'https://nawy.com/compound/50-katameya-dunes' };
const kdc: Src = { name: 'Katameya Dunes', url: 'https://katameyadunes.com/our-club/' };
const kdh: Src = { name: 'Hospitality Net', url: 'https://www.hospitalitynet.org/news/4078941/westin-hotels-resorts-debuts-in-cairo' };
const kdm: Src = { name: 'Marriott', url: 'https://www.marriott.com/en-us/hotels/caiwi-the-westin-cairo-golf-resort-and-spa-katameya-dunes/overview/' };
const kdr: Src = { name: 'Realestate.eg', url: 'https://realestate.eg/en/807-katameya-dunes-compound-in-new-cairo' };
const eg: Src = { name: 'This is Egypt', url: 'https://thisis-egypt.com/guides/el-gouna-guide' };
const gr: Src = { name: 'Gouna Realty', url: 'https://gounarealty.com/guides/things-to-do-el-gouna' };
const gv: Src = { name: 'Gouna Realty', url: 'https://gouna-realty.vercel.app/guides/el-gouna-vs-hurghada' };
const ges: Src = { name: 'El Gouna, in Enterprise', url: 'https://enterpriseam.com/egypt/2026/12/23/from-holiday-homes-to-a-hometown/' };
const ing: Src = { name: 'Invest-Gate, February 2017', url: 'https://invest-gate.me/news/emaar-to-launch-crescent-parkside-residences-in-new-cairo/' };
const asg: Src = { name: 'ASGC', url: 'https://www.asgcgroup.com/projects/residential/crescent-egypt' };
const shn: Src = { name: 'Nawy', url: 'https://www.nawy.com/compound/417-shedwan' };
const mar: Src = { name: 'Nawy', url: 'https://nawy.com/blog/3788-marassi-everything-you-need-to-know/amp' };
const bay: Src = { name: 'Bayut Egypt', url: 'https://www.bayut.eg/mybayut/en/top-compounds-in-the-north-coast-for-your-summer-house/' };
const jna: Src = { name: 'Nawy', url: 'https://www.nawy.com/compound/165-jefaira' };
const jpf: Src = { name: 'Property Finder', url: 'https://www.propertyfinder.eg/en/new-projects/inertia/jefaira-by-inertia' };
const jdn: Src = { name: 'Daily News Egypt', url: 'https://www.dailynewsegypt.com/2024/09/02/inertia-egypt-to-deliver-500-units-in-2024/' };
const jre: Src = { name: 'Realestate.eg', url: 'https://realestate.eg/en/186-vacation-in-north-coast-jefaira-resort-compound' };
const bnc: Src = { name: 'Bayut Egypt', url: 'https://www.bayut.eg/mybayut/en/north-coast-egypt/' };

export const areas: Area[] = [
  {
    slug: 'mivida', name: 'Mivida', ar: 'ميفيدا', region: 'New Cairo', lat: 30.0102834, lng: 31.5353318, developer: 'Emaar Misr',
    title: 'Mivida New Cairo: restaurants, cafes, schools, prices and homes',
    description: 'A complete local guide to Mivida by Emaar in New Cairo: where to eat, the best cafes, shops, schools, things to do, home prices and what is new.',
    h1: 'Mivida, New Cairo',
    answer: 'Mivida is Emaar Misr’s 890-acre gated community on Road 90 in New Cairo, next to the American University in Cairo. It has its own shopping street, a lake with places to eat, three clubhouses, a sports club, two international schools and a business park, so most of daily life happens inside the gates.',
    alt: 'Illustration of Mediterranean-style houses and cafe tables along a lake, inspired by Mivida',
    card: 'A lake, a boulevard of bakeries and two schools inside the gates.',
    facts: [
      { label: 'Size', value: '890 acres', src: brochure }, { label: 'Gates', value: '8', src: brochure },
      { label: 'Clubhouses', value: '3', src: brochure }, { label: 'To AUC', value: '5 min', src: emaar },
      { label: 'To Cairo Airport', value: '25 min', src: brochure }, { label: 'To the New Capital', value: '30 min', src: brochure },
    ],
    why: [
      { head: 'You can walk to dinner', text: 'The Boulevard, the Lake District, Mivida Walk and My Park spread restaurants, bakeries and clinics across the compound. Few New Cairo communities have this much inside the gates.' },
      { head: 'School is inside too', text: 'Repton Cairo teaches the British curriculum from age 3 to 18, and Europa-Schule Neu Kairo teaches in German and English. Both have their campuses in Mivida.' },
      { head: 'The monorail stops outside', text: 'Golden Square station on the East Nile Monorail has been open since May 2026. It connects Mivida to the New Administrative Capital without a car.' },
      { head: 'It is finished and lived in', text: 'Handovers began in the early 2010s, so the trees are tall and the neighbours have moved in. Most homes on the market are resales, which means you can see exactly what you are buying.' },
    ],
    suits: ['Families who want school, sport and dinner inside one compound', 'AUC staff, parents and students', 'Buyers who prefer a mature community to a building site'],
    think: ['It is a resale market, so condition and finishing vary from home to home', 'There is no golf course inside, but Katameya Dunes is across the road', 'Service charges are not published, so ask the seller for the latest statement'],
    prices: {
      note: 'Resale asking prices, not final sale prices.', checked: 'November 2026', src: tpp,
      rows: [
        { type: 'Apartment, 1 to 3 bedrooms', size: '85–289 m²', price: 'EGP 12M – 52M' }, { type: 'Townhouse', size: '158–300 m²', price: 'EGP 28M – 38.2M' },
        { type: 'Twin house', size: '190–360 m²', price: 'EGP 32M – 52.5M' }, { type: 'Villa', size: '228–500 m²', price: 'EGP 42.9M – 120M' }, { type: 'Office', size: '70–528 m²', price: 'EGP 14.5M – 150M' },
      ],
      extra: [
        { text: 'Rents were listed from about EGP 40,000 a month in October 2026.', src: { name: 'URE', url: 'https://ureeg.com/en/compound/mivida' } },
      ],
    },
    topics: [
      { slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants in Mivida', title: 'Best restaurants in Mivida, New Cairo (2026–27 guide)', description: 'Where to eat in Mivida, New Cairo: Apri, Salmontini Le Bistro, Pattini and more, with the right gate, opening hours and what to order.',
        intro: 'Mivida’s restaurants sit in four clusters: The Boulevard, the Lake District, Mivida Walk by Gate 8, and the business park. For a first visit, book Apri for Egyptian food, Salmontini Le Bistro for a long lunch or Pattini for pizza.',
        faqs: [['Can visitors eat in Mivida?', 'Yes. The commercial areas serve the public. Tell gate security which restaurant you are visiting and use the gate listed beside each place.'], ['Which gate is best for The Boulevard?', 'SceneEats recommends Gate 6 or Gate 7 for Apri on the promenade. For Mivida Walk, use Gate 8. For the Lake District, JJ’s lists Gate 1.'], ['Where can I take children?', 'The Lake District is the easiest choice, with open space beside the tables and burgers at JJ’s and Mario’s.']] },
      { slug: 'cafes', label: 'Cafes', kinds: ['cafe'], h1: 'The best cafes in Mivida', title: 'Best cafes and bakeries in Mivida, New Cairo', description: 'The best coffee, croissants and desserts in Mivida: Bouchée, bäxters, TBS, Dolato and the cafes opening next.',
        intro: 'Start on The Boulevard, where Bouchée opens at 7 in the morning and bäxters is a short walk away. For something sweet with a view, head to the Lake District.',
        faqs: [['Which Mivida cafe opens earliest?', 'Bouchée and Dolato both list a 7 AM opening.'], ['What is opening next?', 'MYA, the Dubai dining brand, has announced an all-day cafe in Mivida for April 2027.']] },
      { slug: 'shopping', label: 'Shopping', kinds: ['shop'], h1: 'Shopping in Mivida', title: 'Shopping in Mivida, New Cairo: The Boulevard, Downtown and more', description: 'Where to shop in Mivida: The Boulevard, Downtown Mivida, Mivida Walk, My Park, the supermarket and electronics.',
        intro: 'The Boulevard is for strolling, Downtown Mivida is for errands and Mivida Walk mixes clinics with dining. For big fashion brands, Cairo Festival City Mall is the nearest full-size choice.', faqs: [['Is there a supermarket in Mivida?', 'Yes. Carrefour has a branch listed for Mivida.'], ['Where do Mivida residents go for fashion?', 'Mostly to Cairo Festival City Mall, which has more than 300 stores, about 10 minutes away.']] },
      { slug: 'things-to-do', label: 'Things to do', kinds: ['activity'], h1: 'Things to do in Mivida', title: 'Things to do in Mivida: the lake, sports club and clubhouses', description: 'How to spend a day in Mivida: walk the Lake District, play at the sports club, and find the clubhouses, trails and parks.',
        intro: 'Walk the lake before sunset, play a match at the sports club, then have dinner on The Boulevard. That is a good Mivida day in three steps.', faqs: [['Is Mivida open to visitors?', 'The restaurants, shops and clinics are. The clubhouses are for residents and their guests, and the sports club has its own membership.']] },
      { slug: 'living', label: 'Schools and daily life', kinds: ['school', 'health', 'transport'], h1: 'Living in Mivida: schools, health and transport', title: 'Living in Mivida: schools, healthcare and the monorail', description: 'Schools in Mivida, healthcare, the Golden Square monorail station and how long it takes to get around.',
        intro: 'Two international schools, a healthcare complex and a monorail station make Mivida one of the easiest places in New Cairo to live without long drives.', faqs: [['Which schools are inside Mivida?', 'Repton Cairo (British, ages 3 to 18) and Europa-Schule Neu Kairo (German and English).'], ['Which monorail station serves Mivida?', 'Golden Square, on the East Nile Monorail.'], ['How far is Mivida from the airport?', 'About 25 minutes by car, according to Emaar Misr.']] },
      { slug: 'prices', label: 'Prices', h1: 'Mivida home prices', title: 'Mivida prices 2026: apartments, townhouses, twin houses and villas', description: 'What homes cost in Mivida, New Cairo, by type and size, with the source and date of every figure.',
        intro: 'Apartments in Mivida were listed from about EGP 12 million and villas from about EGP 43 million in November 2026. Finishing, view and position inside the compound explain most of the spread.', faqs: [['Can I still buy from Emaar in Mivida?', 'Most homes on the market are resales from private owners. Emaar’s new launches are at Mivida Gardens, which is a different community.'], ['What should I check before buying a resale?', 'Ask for the ownership documents, the latest maintenance statement, the finishing date and what stays in the home.']] },
    ],
    faqs: [
      ['Is Mivida the same as Mivida Gardens?', 'No. Mivida is the established 890-acre community on Road 90 beside AUC. Mivida Gardens is a separate 500-acre project that Emaar Misr launched with MIDAR in February 2025 on the Cairo–Suez Road.'],
      ['Who built Mivida?', 'Emaar Misr, the Egyptian arm of Emaar Properties, the developer of Burj Khalifa and Dubai Mall.'],
      ['Where is Mivida?', 'On Road 90 in the Fifth Settlement, New Cairo, beside the American University in Cairo.'],
      ['How much does a home in Mivida cost?', 'Asking prices in November 2026 ran from about EGP 12 million for an apartment to EGP 120 million for a large villa.'],
      ['What is The Crescent in Mivida?', 'The Crescent is a group of 13 apartment buildings by Emaar Misr, set in a crescent along Mivida’s 33-acre Central Park. It was launched in 2017 as Crescent Parkside Residences, with homes of 205 to 244 m².'],
      ['Is Mivida good for families?', 'Yes. It has two international schools, a sports club, three clubhouses, a lake with open lawns and places to eat, all inside the gates.'],
    ],
    neighbourhoods: [{
      name: 'The Crescent', src: ing, also: asg,
      text: 'Apartment buildings in a crescent along Mivida’s Central Park, close to Downtown Boulevard, the Lake District and the sports club. Emaar Misr launched it as Crescent Parkside Residences.',
      facts: [{ icon: 'garden', value: '33 acres', label: 'Central Park' }, { icon: 'building', value: '13', label: 'Buildings' }, { icon: 'area', value: '205–244 m²', label: 'Homes at launch' }, { icon: 'key', value: '2017', label: 'Launched' }],
    }],
    near: ['eastown', 'katameya-dunes', 'cairo-festival-city'],
  },
  {
    slug: 'cairo-festival-city', name: 'Cairo Festival City', ar: 'كايرو فيستيفال سيتي', region: 'New Cairo', lat: 30.0270, lng: 31.4118, developer: 'Al-Futtaim',
    title: 'Cairo Festival City guide: restaurants, shops, things to do and homes',
    description: 'Everything in Cairo Festival City: the best restaurants in The Village, shops, KidZania, the dancing fountain, schools, apartments and villas.',
    h1: 'Cairo Festival City',
    answer: 'Cairo Festival City is Al-Futtaim’s 700-acre mixed-use district on the Ring Road at the entrance to New Cairo. It is best known for its mall, with more than 300 stores, Egypt’s only IKEA and about 95 restaurants and cafes, but people also live here, in the Oriana villas and the Aura and Festival Living apartments.',
    alt: 'Illustration of a fountain in an open-air square with palms and lit shopfronts, inspired by The Village at Cairo Festival City',
    card: 'More than 300 shops, 95 places to eat, and homes a walk away.',
    facts: [
      { label: 'Size', value: '700 acres', src: wcfc }, { label: 'Stores', value: '300+', src: cfcm }, { label: 'Places to eat', value: '95', src: cfcm },
      { label: 'Oriana villas', value: '750+', src: cfcl }, { label: 'Mall opened', value: '2013', src: { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cairo_Festival_City_Mall' } }, { label: 'New school', value: '2026', src: alf },
    ],
    why: [
      { head: 'The city’s best evening out', text: 'The Village gathers around 50 restaurants and cafes around a musical fountain and an open-air theatre. In spring and autumn it is hard to beat.' },
      { head: 'Everything on one trip', text: 'IKEA, Carrefour, Marks & Spencer, a cinema and KidZania share one car park. Residents can do the week’s errands on foot.' },
      { head: 'First off the Ring Road', text: 'It sits at the western edge of New Cairo, so it is the quickest of these communities to reach from Maadi, Nasr City and Heliopolis.' },
      { head: 'A new American school', text: 'Dwight School Cairo opened here in September 2026, from Pre-K to Grade 5, with older grades to follow.' },
    ],
    suits: ['People who like the city at their door', 'Families with young children', 'Landlords, thanks to the offices and shops next door'],
    think: ['Weekend evenings bring traffic around the mall', 'It feels urban, so look at Mivida or Villette if you want quiet green space'],
    prices: {
      note: 'Asking prices from listings.', checked: 'November 2026', src: { name: 'Emeralds Edition', url: 'https://emeraldsedition.com/cairo-festival-city-compound/' },
      rows: [{ type: 'Apartment (Aura, Festival Living)', size: '135–210 m²', price: 'EGP 14M – 30M' }, { type: 'Townhouse', size: '287 m²', price: 'From EGP 27.6M' }, { type: 'Villa (Oriana)', size: '282–700 m²', price: 'EGP 28M – 125M' }],
    },
    topics: [
      { slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants in Cairo Festival City', title: 'Best restaurants in Cairo Festival City and The Village (2026–27)', description: 'Where to eat in Cairo Festival City: fountain-view tables, Turkish, Lebanese, sushi, burgers and brunch, with opening hours.',
        intro: 'For the fountain view, choose Julia’s Kitchen or Bosporus. For dinner above the crowd, go up to Stove. For a quick family meal, the IKEA restaurant is hard to argue with.', faqs: [['Which restaurants overlook the dancing fountain?', 'Julia’s Kitchen and Bosporus both face it. Stove is one floor up in The Village.'], ['How late are the restaurants open?', 'Most list midnight closing. The Village runs until about 1 AM at weekends.'], ['Where can I have breakfast?', 'Paul and Desoky & Soda open at 8 AM. Nişantaşi serves a Turkish breakfast until 1 PM.']] },
      { slug: 'cafes', label: 'Cafes', kinds: ['cafe'], h1: 'The best cafes in Cairo Festival City', title: 'Best cafes in Cairo Festival City: coffee, dessert and bakeries', description: 'Coffee and dessert in Cairo Festival City: illy, Espresso Lab, Dipndip, PappaRoti and more.', intro: 'For serious coffee, try illy or Espresso Lab. For dessert, Dipndip and PappaRoti are the usual answers.' },
      { slug: 'shopping', label: 'Shopping', kinds: ['shop'], h1: 'Shopping at Cairo Festival City Mall', title: 'Cairo Festival City Mall shops: fashion, IKEA, beauty and more', description: 'The shops worth the trip at Cairo Festival City Mall: IKEA, Zara, Massimo Dutti, Furla, JD Sports and Carrefour.', intro: 'This is New Cairo’s main fashion address. IKEA, Furla and JD Sports each chose it for their first store in Egypt.', faqs: [['What time does the mall open?', 'Shops open at 10 AM. Closing times differ by day and by store, so check before a late visit.'], ['Is there an IKEA in Cairo?', 'Yes. Egypt’s only IKEA is at Cairo Festival City Mall.']] },
      { slug: 'things-to-do', label: 'Things to do', kinds: ['activity'], h1: 'Things to do in Cairo Festival City', title: 'Things to do in Cairo Festival City: fountain, KidZania, cinema', description: 'The dancing fountain, KidZania, Scene Cinemas, Bounce and Magic Planet: what to do at Cairo Festival City with children or friends.', intro: 'With children, give KidZania a full afternoon. With friends, plan dinner around the evening fountain show and finish with a film.' },
      { hold: true, slug: 'prices', label: 'Prices', h1: 'Cairo Festival City home prices', title: 'Cairo Festival City prices 2026: apartments and Oriana villas', description: 'What apartments, townhouses and villas cost in Cairo Festival City, with source and date.', intro: 'Apartments were listed from about EGP 14 million and Oriana villas from about EGP 28 million in November 2026.' },
    ],
    faqs: [
      ['Can you live in Cairo Festival City?', 'Yes. Oriana has more than 750 villas, and Aura and Festival Living are gated apartment communities within the same development.'],
      ['Where is Cairo Festival City?', 'On the Ring Road at the entrance to New Cairo, in the North Investors area.'],
      ['Is the dancing fountain free?', 'Yes. The show is in the open square at The Village.'],
      ['Is there a school in Cairo Festival City?', 'Dwight School Cairo opened in September 2026 with Pre-K to Grade 5.'],
    ],
    near: ['mivida', 'villette'], hubKinds: ['school'],
  },
  {
    slug: 'el-gouna', name: 'El Gouna', ar: 'الجونة', region: 'Red Sea', lat: 27.3949, lng: 33.6782, developer: 'Orascom Development',
    title: 'El Gouna guide: restaurants, beaches, kitesurfing, prices and homes',
    description: 'A local guide to El Gouna on the Red Sea: where to eat, beach clubs, kitesurfing, golf, schools, neighbourhoods, prices and what is on.',
    h1: 'El Gouna',
    answer: 'El Gouna is a Red Sea town built across lagoons and islands about 25 km north of Hurghada Airport. Orascom Development started it in 1989. Today it has three schools, a 24-hour hospital, four marinas, two 18-hole golf courses and more than 100 restaurants and bars, which is why many people live here all year.',
    alt: 'Homes along a lagoon in El Gouna, with a fishing boat at the jetty',
    photos: { cover: { by: 'Marc Ryckaert', url: 'https://commons.wikimedia.org/wiki/File:El_Gouna_R38.jpg' }, late: { alt: 'The waterfront walk at the New Marina in El Gouna', by: 'Marc Ryckaert', url: 'https://commons.wikimedia.org/wiki/File:El_Gouna_New_Marina_R13.jpg' } },
    card: 'Lagoons, kites and a town that stays awake all year.',
    facts: [
      { label: 'Founded', value: '1989', src: gv }, { label: 'From the airport', value: '25 km', src: gr }, { label: 'Marinas', value: '4', src: ges },
      { label: 'Golf courses', value: '2', src: { name: 'El Gouna', url: 'https://www.elgouna.com/things-to-do/golf' } }, { label: 'Restaurants and bars', value: '100+', src: eg }, { label: 'Best kite wind', value: 'Mar–Oct', src: eg },
    ],
    why: [
      { head: 'Water at the end of the garden', text: 'The town is laid out around lagoons, so a large share of homes have water views, and many have their own steps into it.' },
      { head: 'A real town', text: 'El Gouna International School has been open since 1998 and the hospital runs around the clock. People raise children here.' },
      { head: 'Kites, golf and boats', text: 'Mangroovy’s shallow lagoon is one of the easiest places to learn to kitesurf. Two championship golf courses and four marinas fill the other days.' },
      { head: 'You can leave the car', text: 'Tuk-tuks, shuttle buses, boats and bicycles cover the whole town.' },
    ],
    suits: ['Buyers who want a second home they will use', 'Remote workers and divers', 'Owners who plan to rent for part of the year'],
    think: ['Summer days are hot, often close to 40°C', 'Every home pays a community service fee, so ask for the current figure', 'Complex medical care usually means a trip to Cairo'],
    prices: {
      note: 'Asking prices from listings, not final sale prices.', checked: 'December 2026', src: { name: 'Property Sorted', url: 'https://www.propertysorted.com/buy/el-gouna/apartment' },
      rows: [{ type: 'Apartment, 2 bedrooms', size: '84–121 m²', price: 'EGP 16M – 33.3M' }, { type: 'Apartment, 3 bedrooms', size: '150–200 m²', price: 'EGP 20M – 41.5M' }, { type: 'Apartment, 4 bedrooms', size: '165–179 m²', price: 'EGP 40.4M – 49.4M' }],
      extra: [{ text: 'Townhouses and twin houses were put at about EGP 22 million to 39 million in 2026, and separate villas at EGP 45 million and up.', src: { name: 'International Property Directory', url: 'https://internationalpropertydirectory.com/egypt/el-gouna/' } }, { text: 'A two-bedroom apartment rented long term for about $600 to $1,800 a month.', src: gv }],
    },
    topics: [
      { slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants in El Gouna', title: 'Best restaurants in El Gouna (2026–27): marina, Fanadir and Downtown', description: 'Where to eat in El Gouna, area by area: Villa Caracas, White & Blue, Chicha, Andina, Zia Amelia and more, with hours.',
        intro: 'El Gouna eats in three places. Fanadir Marina is for a slow, dressed-up dinner. Abu Tig Marina is for people-watching. Downtown is casual and better value.', faqs: [['Where should I go for a special dinner?', 'Fanadir Marina, where Villa Caracas, Andina, Megumi, Char and White & Blue are close together.'], ['Where do families eat?', 'Downtown. Zia Amelia, Zooba and Chicha are a short walk apart.'], ['Do I need to book?', 'At weekends and during the film festival in October, yes.']] },
      { slug: 'cafes', label: 'Cafes', kinds: ['cafe'], h1: 'The best cafes in El Gouna', title: 'Best cafes in El Gouna: coffee, breakfast and bakeries', description: 'Coffee, breakfast and bakeries in El Gouna: Daily Dose, Fornalia, The Bagel Tree, Nicole’s Greenhouse and La Focacceria.', intro: 'Daily Dose roasts its own coffee on Abu Tig Marina. Fornalia bakes on Fanadir. Nicole’s Greenhouse is the best stop for plant-based food.' },
      { slug: 'things-to-do', label: 'Beaches and activities', kinds: ['activity'], h1: 'Things to do in El Gouna', title: 'Things to do in El Gouna: beaches, kitesurfing, golf and boat trips', description: 'The best beaches, beach clubs, kitesurf schools, golf courses and events in El Gouna, with hours.', intro: 'If you have one day, take a kitesurf lesson at Mangroovy, eat lunch at Moods and finish with a walk along Abu Tig Marina.', faqs: [['When is the best time to visit El Gouna?', 'March to May and September to November are warm without being too hot. June to August has the strongest wind for kitesurfing.'], ['Can beginners learn to kitesurf here?', 'Yes. The lagoon at Mangroovy is shallow enough to stand in, and there are several schools.'], ['When is the El Gouna Film Festival?', 'It takes place every October. The ninth edition ran from 15 to 23 October 2026.']] },
      { hold: true, slug: 'shopping', label: 'Shopping', kinds: ['shop'], h1: 'Shopping in El Gouna', title: 'Shopping in El Gouna: Abu Tig Marina and Downtown', description: 'Where to shop in El Gouna, from marina boutiques to home furniture and jewellery Downtown.', intro: 'Boutiques line Abu Tig Marina. Downtown is better for homeware, jewellery and everyday needs.' },
      { hold: true, slug: 'living', label: 'Living here', kinds: ['school', 'health'], h1: 'Living in El Gouna all year', title: 'Living in El Gouna: school, hospital, transport and daily life', description: 'What it is like to live in El Gouna all year: the international school, the hospital, getting around and the seasons.', intro: 'El Gouna works as a year-round home because the basics are here: a school, a hospital, supermarkets, banks and an international airport 25 km away.', faqs: [['Is there a hospital in El Gouna?', 'Yes. El Gouna Hospital is open 24 hours. Complex cases are usually referred to Cairo.'], ['Is there an international school?', 'El Gouna International School opened in 1998 and has more than 700 students.']] },
      { slug: 'prices', label: 'Prices', h1: 'El Gouna home prices', title: 'El Gouna property prices 2026: apartments, townhouses and villas', description: 'What homes cost in El Gouna: apartments by bedrooms and size, townhouses, twin houses and villas, with the source and date of every figure.', intro: 'Two-bedroom apartments were listed from about EGP 16 million to EGP 33 million in December 2026. Separate villas start near EGP 45 million.', faqs: [['Can foreigners buy in El Gouna?', 'Yes, foreigners can own homes here, subject to Egypt’s rules on foreign ownership. See our buying guide for the limits and the bank-transfer rules.']] },
    ],
    faqs: [
      ['How do I get to El Gouna?', 'Fly to Hurghada International Airport, then drive about 25 km north. The trip usually takes 30 to 45 minutes.'],
      ['Do people live in El Gouna all year?', 'Yes. The town counts more than 25,000 residents from over 50 nationalities, and it has three schools and a 24-hour hospital.'],
      ['What is El Gouna famous for?', 'Lagoons, kitesurfing, its marinas and the El Gouna Film Festival, held every October.'],
      ['Which part of El Gouna is best?', 'Abu Tig Marina for walking to everything, Fanadir for quiet evenings, West Golf for space and gardens, and Downtown for value.'],
      ['What is Shedwan in El Gouna?', 'Shedwan is a neighbourhood of villas, townhouses and apartments by Orascom Development. It is built around a lake of 125,000 m², with a park of 22,000 m² and a 3.1 km cycling track, a short drive from Abu Tig Marina.'],
    ],
    neighbourhoods: [{
      name: 'Shedwan', src: shn,
      text: 'A gated neighbourhood of El Gouna, set around its own lake. A path for walking and cycling runs around it, and there is a park with a playground and an outdoor gym.',
      facts: [{ icon: 'land', value: '419,000 m²', label: 'Neighbourhood' }, { icon: 'lake', value: '125,000 m²', label: 'Lake' }, { icon: 'garden', value: '22,000 m²', label: 'Park' }, { icon: 'bike', value: '3.1 km', label: 'Cycling track' }],
    }],
    near: ['north-coast', 'mivida'],
  },
  {
    slug: 'villette', name: 'Villette', ar: 'فيليت', region: 'New Cairo', lat: 30.0202, lng: 31.5451, developer: 'SODIC',
    title: 'Villette New Cairo guide: Sky Condos, V Residences and prices',
    description: 'A guide to Villette by SODIC in New Cairo: Sky Condos and V Residences, Club S, and the restaurants and shops at nearby EDNC, including Nobu.',
    h1: 'Villette, New Cairo',
    answer: 'Villette is SODIC’s 301-acre community in New Cairo’s Golden Square, with villas, townhouses and two apartment districts, Sky Condos and V Residences. Residents have Club S inside the compound and EDNC, SODIC’s open-air dining and shopping district with Cairo’s first Nobu, about five minutes away.',
    alt: 'Illustration of contemporary stepped houses facing a planted park, inspired by Villette',
    card: 'Contemporary homes, with Nobu and EDNC five minutes away.',
    facts: [
      { label: 'Size', value: '301 acres', src: r1 }, { label: 'Developer', value: 'SODIC', src: vres }, { label: 'To EDNC', value: '5 min', src: vres },
      { label: 'To AUC', value: '10 min', src: vres }, { label: 'To Cairo Airport', value: '25 min', src: vres }, { label: 'First deliveries', value: '2018', src: ure },
    ],
    why: [
      { head: 'The best new dining is next door', text: 'EDNC opened beside AUC in September 2024 and Nobu joined it in June 2026. Turkish, brunch, patisserie and burgers share the same open-air district.' },
      { head: 'Sport without leaving home', text: 'Club S covers CrossFit, yoga and fitness, and V Residences connects to it directly.' },
      { head: 'Apartments with outdoor space', text: 'Sky Condos steps back floor by floor, so upper homes get deep terraces.' },
      { head: 'Newer than its neighbours', text: 'The first homes were handed over in 2018, and apartments are still being delivered, so you can choose between resale and new.' },
    ],
    suits: ['Couples and young families who like contemporary architecture', 'Buyers who want a terrace without a garden to maintain', 'People who eat out often'],
    think: ['Parts of the community are still being finished', 'Restaurants are at EDNC, a short drive rather than a walk'],
    prices: {
      note: 'Resale asking prices, with SODIC’s own starting price where it is shown.', checked: 'December 2026', src: ure,
      rows: [{ type: 'Apartment, resale', size: '–', price: 'EGP 10M – 17M' }, { type: 'V Residences, from SODIC', size: '109–290 m²', price: 'From EGP 23.1M' }, { type: 'Penthouse, resale', size: '–', price: 'EGP 18M – 23M' }, { type: 'Villa, resale', size: '362 m²', price: 'About EGP 40M' }, { type: 'Twin house, resale', size: '313 m²', price: 'About EGP 45M' }],
      extra: [{ text: 'SODIC lists V Residences from EGP 23,094,000.', src: vres }, { text: 'Smaller apartments were listed to rent from about EGP 35,000 a month.', src: ure }],
    },
    topics: [
      { hold: true, slug: 'prices', label: 'Prices', h1: 'Villette home prices', title: 'Villette New Cairo prices 2026: Sky Condos, V Residences and villas', description: 'What homes cost in Villette by SODIC: resale apartments, V Residences, penthouses, twin houses and villas.', intro: 'Resale apartments were listed from about EGP 10 million in 2026, while SODIC’s own V Residences start from about EGP 23 million.' },
    ],
    faqs: [
      ['Where do people eat near Villette?', 'Mostly at EDNC in Eastown, SODIC’s open-air dining district on Road 90, about five minutes away. Nobu opened there in June 2026.'],
      ['What is Club S?', 'The sports and wellness club inside Villette, with CrossFit, yoga and fitness.'],
      ['Which is better, Sky Condos or V Residences?', 'Sky Condos gives you stepped terraces and larger apartments. V Residences starts smaller and has direct access to Club S.'],
      ['How far is Villette from AUC?', 'About 10 minutes, according to SODIC.'],
    ],
    near: ['eastown', 'mivida'],
  },
  {
    slug: 'eastown', name: 'Eastown', ar: 'إيستاون', region: 'New Cairo', lat: 30.018, lng: 31.51, roughly: true, developer: 'SODIC',
    title: 'Eastown New Cairo guide: EDNC, Nobu, restaurants, prices and homes',
    description: 'A local guide to Eastown by SODIC in New Cairo: EDNC and Nobu, cafes, shops, things to do, what apartments cost and who it suits.',
    h1: 'Eastown, New Cairo',
    answer: 'Eastown is SODIC’s 204-acre district on Road 90 in New Cairo, directly beside the American University in Cairo, with Mivida and Katameya Dunes as neighbours. It mixes apartments and penthouses with offices and EDNC, the open-air dining district where Cairo’s first Nobu opened in June 2026.',
    alt: 'Illustration of a tree-lined walk beside water with modern homes on both sides, inspired by Eastown',
    card: 'Apartments beside AUC, with Nobu and EDNC in the district.',
    facts: [
      { label: 'Size', value: '204 acres', src: ena }, { label: 'To AUC', value: '2 min', src: eba }, { label: 'To the New Capital', value: '20 min', src: enr },
      { label: 'To Cairo Airport', value: '25 min', src: enr }, { label: 'EDNC opened', value: '2024', src: et }, { label: 'EDNC shops and dining', value: '14,765 m²', src: et },
    ],
    why: [
      { head: 'Dinner is in the district', text: 'EDNC has Nobu, Izmir, Bascota, Gigi Burger Bar and a row of bakeries around one open-air square, with a supermarket and a pharmacy beside them.' },
      { head: 'AUC is next door', text: 'The university is about two minutes away, which suits students, staff and owners who want to rent to them.' },
      { head: 'Parks and sport on site', text: 'Pocket parks, football and basketball courts and a Club S for residents.' },
      { head: 'Easy to look after', text: 'Homes are apartments, duplexes and penthouses, and some on the ground floor have their own garden.' },
    ],
    suits: ['AUC students, staff and their families', 'Owners who plan to rent out', 'People who eat out often'],
    think: ['There are no villas here, so look at Mivida or Katameya Dunes for one', 'Road 90 is busy at rush hour'],
    prices: {
      note: 'Single resale listings, shown as examples.', checked: 'April to December 2026', src: eba,
      rows: [
        { type: 'Apartment', size: '156 m²', price: 'EGP 14M' }, { type: 'Apartment', size: '210 m²', price: 'EGP 16M' }, { type: 'Apartment, furnished', size: '194 m²', price: 'EGP 23.5M' },
        { type: 'With a 50 m² garden', size: '200 m²', price: 'EGP 18.2M' }, { type: 'With a 130 m² garden', size: '208 m²', price: 'EGP 20.5M' },
      ],
      more: [503825569, 503549597, 503076682, 503474235].map((n) => ({ name: 'Bayut Egypt', url: `https://www.bayut.eg/en/property/details-${n}.html` })),
    },
    topics: [
      { slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants in Eastown', title: 'Best restaurants at EDNC in Eastown, New Cairo (2026–27)', description: 'Where to eat at EDNC in Eastown, New Cairo: Nobu, Izmir, Bascota, Gigi Burger Bar, brunch at OLA’s and more on Road 90.',
        intro: 'Eastown’s restaurants are all at EDNC, on Road 90 beside AUC. Nobu is the headline. Izmir, Gigi and OLA’s are the everyday choices.', faqs: [['Is Nobu open in Cairo?', 'Yes. Nobu New Cairo opened at EDNC on 24 June 2026.'], ['What is EDNC?', 'Eastown District New Cairo, SODIC’s open-air shopping and dining district. It opened in September 2024.']] },
      { hold: true, slug: 'cafes', label: 'Cafes', kinds: ['cafe'], h1: 'The best cafes in Eastown', title: 'Best cafes at EDNC in Eastown, New Cairo', description: 'Coffee and pastry at EDNC in Eastown: Canelé, Coffee Fellows, Mulliri and Muchido, a short walk from AUC.', intro: 'Canelé for pastry, Coffee Fellows for laptop hours and Muchido for mochi donuts. All three are at EDNC.' },
      { slug: 'things-to-do', label: 'Things to do', kinds: ['activity', 'shop'], h1: 'Things to do in Eastown', title: 'Things to do in Eastown and EDNC: theatre, spa and shops', description: 'What to do at EDNC in Eastown, New Cairo: dinner theatre, a spa, fashion shops, the supermarket and the pharmacy.', intro: 'See a show over dinner at The Grand Theatre, book Nev Spa, or walk the shops at EDNC on the way to a table.' },
      { hold: true, slug: 'prices', label: 'Prices', h1: 'Eastown home prices', title: 'Eastown New Cairo prices 2026: apartments and garden homes', description: 'What apartments cost in Eastown by SODIC, New Cairo, with the size, price and source of each example.', intro: 'Resale apartments in Eastown were listed from about EGP 14 million for 156 m² in 2026.' },
    ],
    faqs: [
      ['Where is Eastown?', 'On Road 90 in New Cairo, directly beside the American University in Cairo. Mivida and Katameya Dunes are its neighbours.'],
      ['Is EDNC part of Eastown?', 'Yes. EDNC stands for Eastown District New Cairo. It is the open-air shopping and dining part of the project.'],
      ['Are there villas in Eastown?', 'No. Homes are apartments, duplexes and penthouses. Some ground-floor homes have a private garden.'],
      ['How much does an apartment in Eastown cost?', 'Resale listings in 2026 ran from about EGP 14 million for 156 m² to EGP 23.5 million for a furnished 194 m² home.'],
    ],
    near: ['mivida', 'katameya-dunes', 'villette'],
  },
  {
    slug: 'katameya-dunes', name: 'Katameya Dunes', label: 'The Westin, Katameya Dunes', ar: 'قطامية ديونز', region: 'New Cairo', lat: 30.0024, lng: 31.5264, developer: '',
    title: 'Katameya Dunes guide: The Westin Cairo, golf, villas and prices',
    description: 'A local guide to Katameya Dunes and The Westin Cairo, opposite Mivida: 27 holes of golf, restaurants, the spa and what villas cost.',
    h1: 'The Westin and Katameya Dunes',
    answer: 'Katameya Dunes is a 170-acre golf community on Road 90 in New Cairo, opposite Mivida, and home to The Westin Cairo hotel. About 80% of it is greenery and water. Its homes are villas, twin houses and town houses around a 27-hole course designed by Sir Nick Faldo.',
    alt: 'The golf course at The Westin in Katameya Dunes, with a lake and tall palms',
    photos: { cover: { by: 'Slyronit', url: 'https://commons.wikimedia.org/wiki/File:Golf_Course_of_The_Westin_Cairo_Golf_Resort,_Katameya_Dunes.jpg' }, late: { alt: 'Palms at dusk at The Westin in Katameya Dunes', by: 'Slyronit', url: 'https://commons.wikimedia.org/wiki/File:Dusk_at_Westin_Cairo_Golf_Resort,_Katameya_Dunes.jpg' } },
    card: 'Golf villas around The Westin, right across from Mivida.',
    facts: [
      { label: 'Size', value: '170 acres', src: kdn }, { label: 'Green and water', value: '80%', src: kdn }, { label: 'Golf', value: '27 holes', src: kdc },
      { label: 'The Westin opened', value: '2016', src: kdh }, { label: 'Hotel rooms', value: '135', src: kdh }, { label: 'To Cairo Airport', value: '26 km', src: kdm },
    ],
    why: [
      { head: 'Golf at the end of the garden', text: 'Three nines designed by Sir Nick Faldo with Schmidt-Curley, a PGA academy and a 300-yard driving range.' },
      { head: 'A hotel as your neighbour', text: 'The Westin brings two restaurants, a bar, a spa with ten treatment rooms, and indoor and outdoor pools.' },
      { head: 'Room to breathe', text: 'Villas sit on large plots. One resale villa listed in late 2025 had 850 m² of house on 1,000 m² of land.' },
      { head: 'Everything is across the road', text: 'Mivida’s bakeries and schools, AUC and EDNC’s restaurants are all on the same stretch of Road 90.' },
    ],
    suits: ['Golfers', 'Families who want a large villa with a garden', 'People who like hotel services close to home'],
    think: ['Homes are large, so prices start high', 'Listings name different developers, so have the ownership papers checked early', 'Ask what golf club membership costs and what it includes'],
    prices: {
      note: 'Asking prices from listings.', checked: 'December 2026', src: kdr,
      rows: [{ type: 'Town house', size: '370–600 m²', price: 'From EGP 76.2M' }, { type: 'Twin house', size: '370–453 m²', price: 'From EGP 78.4M' }, { type: 'Villa', size: '1,150–1,500 m²', price: 'About EGP 220M' }],
      extra: [
        { text: 'A 500 m² golf-front villa on 1,200 m² of land, not yet finished inside, was listed at EGP 145 million.', src: { name: 'Bayut Egypt', url: 'https://www.bayut.eg/en/property/details-503667814.html' } },
        { text: 'Rents ran from about EGP 83,000 a month for a furnished two-bedroom home to EGP 550,000 for a seven-bedroom villa.', src: { name: 'URE', url: 'https://ureeg.com/en/compound/katameya-dunes' } },
      ],
    },
    topics: [
      { slug: 'golf', label: 'Golf and spa', kinds: ['activity'], h1: 'Golf and spa at Katameya Dunes', title: 'Katameya Dunes golf: the courses, academy, visitors and spa', description: 'Golf at Katameya Dunes in New Cairo: 27 holes by Sir Nick Faldo, the academy, whether visitors can play, and The Westin’s spa.',
        intro: 'There are 27 holes, an academy and a driving range, and visitors can play. The Westin’s spa is the other reason to spend a day here.',
        faqs: [['Can visitors play golf at Katameya Dunes?', 'Yes. GolfPass lists the course as open to the public, and visitor tee times for nine holes were on sale from USD 50 on GreenFee365.'], ['Who designed the golf course?', 'Sir Nick Faldo, with the American firm Schmidt-Curley.'], ['How long are the courses?', 'The club lists the Lakes Course at 7,435 yards and the Palms Course at 7,315 yards.']] },
      { hold: true, slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants at The Westin, Katameya Dunes', title: 'Restaurants at The Westin Cairo, Katameya Dunes', description: 'Where to eat at The Westin Cairo in Katameya Dunes: Paloma, Maré Social and Dunes Bar, with their opening hours.', intro: 'Paloma for breakfast, Maré Social for dinner and Dunes Bar after a round of golf.' },
      { hold: true, slug: 'prices', label: 'Prices', h1: 'Katameya Dunes home prices', title: 'Katameya Dunes prices 2026: town houses, twin houses and villas', description: 'What homes cost in Katameya Dunes, New Cairo: town houses, twin houses, villas and rents, with sources.', intro: 'Town houses in Katameya Dunes were listed from about EGP 76 million in 2026, and large villas at about EGP 220 million.' },
    ],
    faqs: [
      ['Is The Westin Cairo inside Katameya Dunes?', 'Yes. The Westin Cairo Golf Resort & Spa opened inside the community in October 2016, with 135 rooms.'],
      ['Where is Katameya Dunes?', 'On Road 90 in New Cairo, opposite Mivida and close to the American University in Cairo.'],
      ['Can anyone play golf there?', 'Yes. GolfPass lists the course as open to the public, and visitor tee times are sold online.'],
      ['How much does a villa in Katameya Dunes cost?', 'Large villas were listed at about EGP 220 million in 2026. Smaller resale villas have been listed from EGP 120 million.'],
    ],
    near: ['mivida', 'eastown'],
  },
  {
    slug: 'north-coast', name: 'North Coast', ar: 'الساحل الشمالي', region: 'Mediterranean', lat: 30.9667, lng: 28.7667, developer: 'Several developers',
    title: 'North Coast Egypt (Sahel) guide: compounds, restaurants and beaches',
    description: 'A guide to Egypt’s North Coast: Marassi, Hacienda, Almaza Bay and Ras El Hekma compared, plus restaurants, beach clubs and things to do.',
    h1: 'The North Coast',
    answer: 'The North Coast, known as Sahel, is Egypt’s Mediterranean summer shoreline, running west from Alexandria past New Alamein to Ras El Hekma. The season is June to September, when Cairo’s restaurants move to the sea. Sidi Abdel Rahman is the established centre, and Ras El Hekma is where much of the new building is.',
    alt: 'Waves on the beach at Jefaira, on the North Coast',
    photos: { at: 'Jefaira', cover: {}, late: { alt: 'White villas at Jefaira with the sea behind them' } },
    card: 'White sand, summer restaurants and the places everyone returns to.',
    facts: [
      { label: 'Season', value: 'Jun–Sep', src: bnc }, { label: 'Summer days', value: '26–32°C', src: bnc }, { label: 'Marassi', value: 'Km 125', src: mar },
      { label: 'SouthMed', value: 'Km 167', src: bay }, { label: 'June by SODIC', value: 'Km 193', src: bay }, { label: 'Almaza Bay', value: 'Km 250', src: bay },
    ],
    why: [
      { head: 'The water', text: 'Fine white sand and clear, pale turquoise sea. The bays around Sidi Abdel Rahman and Almaza are among the most sheltered.' },
      { head: 'A season with a pulse', text: 'Sachi, Reif Kushiyaki, Pier 88 and The Lemon Tree all run summer addresses, usually from June to early September.' },
      { head: 'A choice of distance', text: 'Kilometre marks tell you a lot. Closer to Alexandria means shorter drives. Further west means newer, quieter bays.' },
    ],
    suits: ['Families who spend whole summers at the sea', 'Owners who want to rent by the week in high season'],
    think: ['Most restaurants close from September', 'Winter is very quiet, so plan for a home you will use in summer', 'August traffic is real, and Thursday nights are the worst'],
    topics: [
      { slug: 'restaurants', label: 'Restaurants', kinds: ['restaurant'], h1: 'The best restaurants on the North Coast', title: 'Best restaurants in Sahel, North Coast Egypt (summer guide)', description: 'Where to eat on Egypt’s North Coast: Sachi by the Sea, Reif Kushiyaki, Izakaya SHL, Pier 88, White & Blue and more.', intro: 'Marassi Marina and Almaza Bay hold most of the best tables. This list reflects the summer 2026 season. Restaurants usually confirm the next season’s locations in May.', faqs: [['When do North Coast restaurants open?', 'Most run from late May or June to early September.'], ['Do I need a reservation?', 'In July and August, yes. The best-known places fill up well ahead.']] },
      { slug: 'things-to-do', label: 'Things to do', kinds: ['activity'], h1: 'Things to do on the North Coast', title: 'Things to do in Sahel: beach clubs, water parks, golf and history', description: 'Beach clubs, water sports, golf, Marassi’s water park and the El Alamein memorials.', intro: 'Beach clubs fill the days. For a change of pace, visit the El Alamein memorials or play a round of golf at Marassi.' },
      { slug: 'compounds', label: 'Compounds', h1: 'North Coast compounds compared', title: 'North Coast compounds by kilometre: Marassi, SouthMed, June, Almaza', description: 'Major North Coast compounds with developer, kilometre mark, size and what each is known for.', intro: 'People on the coast navigate by kilometre. This table puts the main compounds in order from east to west, with the developer and what each one offers.' },
    ],
    faqs: [
      ['When is the North Coast season?', 'June to September. May, October and early November are quieter and still pleasant.'],
      ['How far is Marassi from Cairo?', 'About two to three hours by car, depending on where you start and the traffic. It is at kilometre 125 on the Alexandria–Marsa Matrouh road.'],
      ['Which compound is best for families?', 'Marassi has the widest choice, with a water park, golf, a marina and several beaches.'],
    ],
    near: ['jefaira', 'el-gouna'],
  },
  {
    slug: 'jefaira', name: 'Jefaira', ar: 'جيفيرا', region: 'Ras El Hekma, North Coast', part: 'north-coast', lat: 31.1, lng: 28.0, roughly: true, developer: 'Inertia',
    title: 'Jefaira, North Coast: beaches, prices, homes and how to get there',
    description: 'A guide to Jefaira by Inertia in Ras El Hekma, on Egypt’s North Coast: the beach, what is open now, home prices and how far it is from Cairo.',
    h1: 'Jefaira, Ras El Hekma',
    answer: 'Jefaira is a seaside town that Inertia is building on Ras El Hekma Bay, on Egypt’s North Coast. The plan covers 5.5 million m² and 3.6 km of beach. Homes have been handed over since 2024 and the beach is open, while other parts are still being built.',
    alt: 'The beach at Jefaira, with clear sea and a straw umbrella',
    photos: { at: 'Jefaira', cover: {}, late: { alt: 'Palms on the way to the beach at Jefaira' } },
    card: 'A new white town on 3.6 km of beach.',
    facts: [
      { label: 'Size', value: '5.5 million m²', src: jna }, { label: 'Beach', value: '3.6 km', src: jna }, { label: 'On the coast road', value: 'Km 200', src: jpf },
      { label: 'From Cairo', value: 'About 300 km', src: jna }, { label: 'El Alamein airport', value: 'About 30 min', src: jna }, { label: 'Beach opened', value: 'Summer 2024', src: jdn },
    ],
    why: [
      { head: 'Five beaches', text: 'Park Beach, Marina, Terrace Beach, Central Beach and Cove Beach share 3.6 km of coast.' },
      { head: 'White walls, blue doors', text: 'The houses near the sea have thick white walls, curved steps, arches and pale blue front doors.' },
      { head: 'Planned for all year', text: 'Inertia wants a town that stays open after summer, with a central park of 140,000 m², a school, medical centres and a convention centre.' },
    ],
    suits: ['Families who spend whole summers at the sea', 'Buyers who want a new house close to the beach', 'People who like to finish a home their own way'],
    think: ['Building is still going on, so visit before you choose a street', 'Much of the town centre is planned, not open yet. Ask what is running today', 'Cairo is about 300 km away, so it suits long stays better than day trips'],
    prices: {
      note: 'Starting prices from listings.', checked: 'first half of 2026', src: jre,
      rows: [{ type: 'Studio', size: '35–40 m²', price: 'From EGP 8.3M' }, { type: 'Chalet', size: '55–203 m²', price: 'From EGP 8.3M' }, { type: 'Apartment', size: '105 m²', price: 'From EGP 14.5M' }, { type: 'Twin house', size: '166–251 m²', price: 'From EGP 23.0M' }, { type: 'Villa', size: '427–510 m²', price: 'From EGP 66.2M' }],
      extra: [{ text: 'A three-bedroom villa of 149 m² on 169 m² of land, due in 2029, was listed at EGP 15.0 million in December 2026.', src: { name: 'Bayut Egypt', url: 'https://www.bayut.eg/en/property/details-502406375.html' } }],
    },
    topics: [
      { hold: true, slug: 'prices', label: 'Prices', h1: 'Jefaira home prices', title: 'Jefaira prices 2026: chalets, apartments, twin houses and villas', description: 'What homes cost in Jefaira, Ras El Hekma: studios, chalets, apartments, twin houses and villas, with size, source and date.', intro: 'Chalets in Jefaira started from about EGP 8.3 million in the first half of 2026, and large villas from about EGP 66 million.' },
    ],
    faqs: [
      ['Where is Jefaira?', 'On Ras El Hekma Bay, at about kilometre 200 of the Alexandria–Marsa Matrouh road. It is about 300 km from Cairo and about 30 minutes from El Alamein airport.'],
      ['Is Jefaira finished?', 'No. Inertia began handing over homes in 2024 and opened the beach that summer, but building continues in other parts.'],
      ['How long is the beach?', 'About 3.6 km, planned as five beaches.'],
      ['Who is building Jefaira?', 'Inertia, an Egyptian developer founded in 2007. The master plan is by the architects 10 Design.'],
      ['How much does a villa in Jefaira cost?', 'Villas of 427 to 510 m² started from about EGP 66 million in the first half of 2026. A smaller villa, due in 2029, was listed at about EGP 15 million.'],
    ],
    near: ['north-coast', 'el-gouna'],
  },
];
export const areaBySlug = (s: string) => areas.find((a) => a.slug === s)!;

/** North Coast compounds, east to west. Kilometre marks as published by Bayut Egypt, Nawy and Property Finder. */
export const coast = [
  { name: 'Marassi', dev: 'Emaar Misr', where: 'Sidi Abdel Rahman', km: 125, size: '1,544 acres', known: 'Marina, golf course, hotels and several beaches' },
  { name: 'Amwaj', dev: 'Al Ahly Sabbour', where: 'Sidi Abdel Rahman', km: 136, size: 'Size not published', known: '1.5 km of beachfront and an active summer community' },
  { name: 'SouthMed', dev: 'Talaat Moustafa Group', where: 'West of New Alamein', km: 167, size: '23 million m²', known: 'A new city by the sea, with a marina, golf and hotels' },
  { name: 'Salt', dev: 'Tatweer Misr', where: 'Ras El Hekma', km: 185, size: '294 acres', known: 'Lagoons, restaurants and a clubhouse' },
  { name: 'June', dev: 'SODIC', where: 'Ras El Hekma', km: 193, size: 'Size not published', known: 'Club S clubhouse, pools and wellness' },
  { name: 'Solare', dev: 'Misr Italia Properties', where: 'Ras El Hekma', km: 199, size: '386 acres', known: 'Boutique hotels, shops and 18 pools' },
  { name: 'Jefaira', dev: 'Inertia', where: 'Ras El Hekma', km: 200, size: '5.5 million m²', known: 'Five beaches along 3.6 km of coast' },
  { name: 'Mountain View', dev: 'Mountain View', where: 'Ras El Hekma', km: 200, size: 'Size not published', known: 'Beachfront hotel, clubhouse and a ladies’ beach' },
  { name: 'Silversands', dev: 'Ora Developers', where: 'Sidi Heneish', km: 247, size: '506 acres', known: 'Open-air cinema, sports, spa and clinics' },
  { name: 'Almaza Bay', dev: 'Travco Properties', where: 'Near Marsa Matrouh', km: 250, size: '6.5 million m²', known: 'A sheltered bay and some of the coast’s best dining' },
];
export const coastSrc: Src[] = [bay, mar, jpf];
