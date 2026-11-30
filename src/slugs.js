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
  'soda-pineapple': 'pineapple-ginger-bug-soda',
  'soda-mango': 'mango-ginger-bug-soda',
  'soda-pomegranate': 'pomegranate-ginger-bug-soda',
  'soda-sweet-orange': 'sweet-orange-ginger-bug-soda',
  'soda-watermelon': 'watermelon-ginger-bug-soda',
  'soda-lime': 'lime-ginger-bug-soda',
  'peanuts-chocolate': 'chocolate-peanuts',
  'peanuts-kithul': 'kithul-glazed-peanuts',
  'peanuts-classic': 'classic-roasted-peanuts',
  'peanuts-spicy': 'spicy-peanuts',
  'peanut-butter': 'peanut-butter',
  'peanut-choc-spread': 'peanut-chocolate-spread',
}
export const productUrl = (id) => (SLUGS[id] ? `/products/${SLUGS[id]}/` : null)

// Collection pages at the site root.
export const COLLECTIONS = {
  sodas: '/ginger-bug-soda/',
  peanuts: '/flavoured-peanuts/',
  chocolates: '/christmas-chocolates/',
  hampers: '/hampers/',
}
