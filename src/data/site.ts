/** Site-wide settings. The WhatsApp number is the only thing that must be set before launch. */
export const site = {
  name: 'Prospero Properties',
  /** How the name is written on the Arabic pages. */
  nameAr: 'بروسبيرو للعقارات',
  url: 'https://prosperoproperties.org',
  /** International format, digits only, e.g. '201001234567'. While empty, WhatsApp asks the visitor to choose a contact. */
  whatsapp: '',
  email: '',
  /** What a buyer pays Prospero, as a percentage of the price. */
  buyerFee: 1.5,
  /** What an owner pays Prospero when the home is sold. The 2.5% tax on the sale is separate. Shown only on the owners’ form, never where a buyer reads. */
  sellerFee: 2.5,
  /** Pounds to one dollar. Used only when a new home comes with a price in dollars and none in pounds. */
  dollar: { rate: 53.98, on: '2026-12-26' },
  /** Sample homes, always marked as samples and kept out of search. Set to false before launch, and only real homes are left. */
  samples: true,
  repo: 'mostafaels07/prospero-properties',
  description: 'Prospero Properties helps you find the right home in New Cairo, El Gouna and the North Coast, with honest local guides to every place we work.',
};
export const kinds: Record<string, { one: string; many: string; schema: string }> = {
  restaurant: { one: 'Restaurant', many: 'Restaurants', schema: 'Restaurant' },
  cafe: { one: 'Cafe', many: 'Cafes', schema: 'CafeOrCoffeeShop' },
  shop: { one: 'Shopping', many: 'Shopping', schema: 'Store' },
  activity: { one: 'Things to do', many: 'Things to do', schema: 'TouristAttraction' },
  school: { one: 'School', many: 'Schools', schema: 'School' },
  health: { one: 'Healthcare', many: 'Healthcare', schema: 'MedicalOrganization' },
  transport: { one: 'Transport', many: 'Getting around', schema: 'Place' },
};
