// URL slugs for the static product pages at /products/<slug>/. Keyed by product id in data.js.
export const SLUGS = {
  'kithul-jaggery': 'kithul-jaggery',
  'kithul-treacle': 'kithul-treacle',
  'bael-flower': 'beli-mal-bael-flower-tea',
  ranawara: 'ranawara-tea',
  'water-lily-rice': 'olu-haal-water-lily-rice',
  'meneri-rice': 'meneri-millet',
  'kithul-flour': 'kithul-flour',
  'finger-millet': 'kurakkan-finger-millet',
  'beli-pieces': 'beli-pieces-dried-bael-fruit',
  peanuts: 'peanuts',
  'mung-beans': 'mung-beans',
  'horse-gram': 'horse-gram-kollu',
}
export const productUrl = (id) => (SLUGS[id] ? `/products/${SLUGS[id]}/` : null)
