// Edit prices here. Each product has one or more size variants.
// Set a variant's price to null to show "Price on request".
export const WHATSAPP_NUMBER = '94711583293'
export const WHATSAPP_DISPLAY = '+94 71 158 3293'

export const SOCIAL = {
  instagram: { url: 'https://www.instagram.com/tropicai_sl/', handle: '@tropicai_sl' },
  tiktok: { url: 'https://www.tiktok.com/@tropicai5', handle: '@tropicai5' },
  facebook: { url: 'https://www.facebook.com/people/Tropicai-Purely-Sourced/61586343067315/', handle: 'Tropicai Purely Sourced' },
}
export const GOOD_MARKET_URL = 'https://www.goodmarket.global/tropicai'
export const REVIEW_URL = 'https://g.page/r/CZKwlhyC5fwbEAI/review'

const m = (f) => `./media/${f}`

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'kithul', label: 'Kithul' },
  { id: 'grains', label: 'Rice & Grains' },
  { id: 'herbal', label: 'Herbal Teas' },
  { id: 'nuts', label: 'Nuts & Legumes' },
]

export const PRODUCTS = [
  {
    id: 'kithul-treacle', name: 'Kithul Treacle', sinhala: 'කිතුල් පැණි', variants: [{ label: '450g jar', price: 1850 }, { label: '250g jar', price: 1000 }],
    category: 'kithul', origin: 'Lakshapana', image: m('kithul-treacle.jpg'),
    blurb: 'Golden sap from the kithul palm, slow boiled over wood fire into a rich, smoky treacle. Pour it over curd, pancakes or into your tea.',
    tags: ['Wood fire boiled', 'No additives'],
  },
  {
    id: 'kithul-jaggery', name: 'Kithul Jaggery', sinhala: 'කිතුල් හකුරු', variants: [{ label: '2 slabs', price: 1850 }],
    category: 'kithul', origin: 'Lakshapana', image: m('kithul-jaggery.jpg'),
    blurb: 'Traditional kithul jaggery set in slabs, with deep caramel notes. A natural sweetener for kiribath, sweets and a bite with plain tea.',
    tags: ['Handmade', 'Unrefined'],
  },
  {
    id: 'kithul-flour', name: 'Kithul Flour', sinhala: 'කිතුල් පිටි', variants: [{ label: '500g', price: 1000 }, { label: '250g', price: 500 }],
    category: 'kithul', origin: 'Lakshapana', image: m('kithul-flour.jpg'),
    blurb: 'Starch drawn from the pith of the kithul palm and sun dried. Use it for kithul thalapa, porridge and traditional sweets.',
    tags: ['Traditional', 'Sun dried'],
  },
  {
    id: 'water-lily-rice', name: 'Water Lily Rice', sinhala: 'ඕලු හාල්', variants: [{ label: '1kg', price: 2200 }, { label: '500g', price: 1200 }, { label: '250g', price: 700 }],
    category: 'grains', origin: 'Thanamalwila', image: m('water-lily-rice.jpg'),
    blurb: 'Olu haal, the rare seed of the water lily, gathered from village tanks. A heritage grain prized for its nutty bite in kanda and sweets.',
    tags: ['Rare heritage grain', 'Tank harvested'],
  },
  {
    id: 'meneri-rice', name: 'Meneri Rice', sinhala: 'මෙනේරි', variants: [{ label: '1kg', price: 2350 }, { label: '500g', price: 1350 }, { label: '250g', price: 750 }],
    category: 'grains', origin: 'Thanamalwila', image: m('meneri-rice.jpg'),
    blurb: 'Little millet grown in the dry zone. Light, fluffy and naturally gluten free. Cook it like rice or as a warm porridge.',
    tags: ['Gluten free', 'Dry zone millet'],
  },
  {
    id: 'peanuts', name: 'Peanuts', sinhala: 'රට කජු', variants: [{ label: '500g', price: 800 }, { label: '250g', price: 400 }],
    category: 'nuts', origin: 'Thanamalwila', image: m('peanuts.jpg'),
    blurb: 'Red skinned peanuts straight from Thanamalwila farms. Roast them, boil them, or blend into your own peanut butter.',
    tags: ['Farm fresh', 'Raw'],
  },
  {
    id: 'beli-pieces', name: 'Beli Pieces', sinhala: 'බෙලි පෙති', variants: [{ label: '100g', price: 350 }],
    category: 'herbal', origin: 'Thanamalwila', image: m('beli-pieces.jpg'),
    blurb: 'Sun dried slices of bael fruit. Simmer for a soothing, naturally sweet beli tea, a Sri Lankan favourite for the stomach.',
    tags: ['Sun dried', 'Caffeine free'],
  },
  {
    id: 'bael-flower', name: 'Beli Mal', sinhala: 'බෙලි මල්', variants: [{ label: '100g', price: 800 }, { label: '200g', price: 1500 }],
    category: 'herbal', origin: 'Thanamalwila', image: m('beli.jpg'), focus: '68% 55%',
    blurb: 'Dried bael flowers from the beli tree. Brew a fragrant, calming golden tea, hot or iced.',
    tags: ['Hand picked', 'Caffeine free'],
  },
  {
    id: 'ranawara', name: 'Ranawara', sinhala: 'රණවරා', variants: [{ label: '50g', price: 400 }, { label: '100g', price: 750 }],
    category: 'herbal', origin: 'Thanamalwila', image: m('ranawara.jpg'),
    blurb: 'Golden avaram flowers, dried whole. Ranawara tea is a traditional village brew with a gentle, earthy sweetness.',
    tags: ['Whole flowers', 'Caffeine free'],
  },
  {
    id: 'finger-millet', name: 'Kurakkan', sinhala: 'කුරක්කන්', variants: [{ label: '500g', price: 500 }],
    category: 'grains', origin: 'Thanamalwila', image: m('finger-millet.jpg'),
    blurb: 'Finger millet from the dry zone. A wholesome favourite for kurakkan roti, pittu and warm porridge.',
    tags: ['Finger millet', 'Dry zone grown'],
  },
  {
    id: 'mung-beans', name: 'Mung Beans', sinhala: 'මුං ඇට', variants: [{ label: '1kg', price: 1000 }, { label: '500g', price: 500 }, { label: '250g', price: 250 }],
    category: 'nuts', origin: 'Thanamalwila', image: m('mung-beans.jpg'),
    blurb: 'Green mung beans for mung ata kiribath, curries, sprouts and sweet mung kevum.',
    tags: ['Legume', 'Farm fresh'],
  },
  {
    id: 'horse-gram', name: 'Horse Gram', sinhala: 'කොල්ලු', variants: [{ label: '500g', price: 700 }, { label: '250g', price: 400 }],
    category: 'nuts', origin: 'Thanamalwila', image: m('horse-gram.jpg'),
    blurb: 'Kollu, a hardy village legume. Lovely in kollu kanda, soups and spicy tempered dishes.',
    tags: ['Legume', 'Village staple'],
  },
]

// Products without photos yet; customers can add them as enquiries.
export const MORE_PRODUCTS = []

// Fizzy Corner: naturally sparkling ginger bug sodas.
// Prices not set yet (null shows "Price on request").
const f = (x) => `./media/fizzy/${x}`
export const DRINKS = [
  {
    id: 'soda-pineapple', name: 'Pineapple Soda', short: 'Pineapple', accent: '#f6a21e',
    variants: [{ label: '375ml', price: 750 }, { label: '200ml', price: 490 }],
    image: f('bottle-pineapple.jpg'), fruit: f('fruit-pineapple.jpg'), shot: f('shot-pineapple.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Ripe pineapple and fresh ginger, slowly fermented into a bright, tangy sparkle. Tropical sunshine in a bottle.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
  {
    id: 'soda-mango', name: 'Mango Soda', short: 'Mango', accent: '#f2862a',
    variants: [{ label: '375ml', price: 650 }],
    image: f('bottle-mango.jpg'), fruit: f('fruit-mango.jpg'), shot: f('shot-mango.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Juicy ripe mango meets a gentle ginger fizz. Smooth, golden and lightly tangy.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
  {
    id: 'soda-pomegranate', name: 'Pomegranate Soda', short: 'Pomegranate', accent: '#e8336f',
    variants: [{ label: '200ml', price: 600 }],
    image: f('bottle-pomegranate.jpg'), fruit: f('fruit-pomegranate.jpg'), shot: f('shot-pomegranate.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Ruby pomegranate with a crisp ginger finish. Tart, elegant and beautifully pink.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
  {
    id: 'soda-sweet-orange', name: 'Sweet Orange Soda', short: 'Sweet Orange', accent: '#f4b632',
    variants: [{ label: '375ml', price: 700 }],
    image: f('bottle-sweet-orange.jpg'), fruit: f('fruit-sweet-orange.jpg'), shot: f('shot-sweet-orange.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Green skinned Sri Lankan sweet orange, zesty and refreshing, with a lively ginger kick.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
  {
    id: 'soda-watermelon', name: 'Watermelon Soda', short: 'Watermelon', accent: '#f0608f',
    variants: [{ label: '375ml', price: 650 }],
    image: f('bottle-watermelon.jpg'), fruit: f('fruit-watermelon.jpg'), shot: f('shot-watermelon.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Fresh watermelon, light and thirst quenching, with a soft natural fizz. A hot day essential.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
  {
    id: 'soda-lime', name: 'Lime Soda', short: 'Lime', accent: '#8cc63f',
    variants: [{ label: '375ml', price: 650 }],
    image: f('bottle-lime.jpg'), fruit: f('shot-lime.jpg'), shot: f('shot-lime.jpg'), category: 'fizzy', origin: 'Ginger bug soda',
    blurb: 'Zesty Sri Lankan lime and fresh ginger, sharp, bright and naturally fizzy.',
    tags: ['Naturally sparkling', 'Sweetened with bee honey'],
  },
]

// Assorted flavoured peanuts, in jars.
const pn = (x) => `./media/peanuts/${x}`
export const PEANUTS = [
  {
    id: 'peanuts-chocolate', name: 'Chocolate Peanuts', short: 'Chocolate', emoji: '🍫', taste: 'Sweet',
    variants: [{ label: '100g jar', price: 550 }], image: pn('jar-chocolate.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Roasted Thanamalwila peanuts coated in rich chocolate. A sweet treat for kids and grown ups alike.',
    tags: ['Sweet', 'Roasted peanuts'],
  },
  {
    id: 'peanuts-kithul', name: 'Kithul Peanuts', short: 'Kithul', emoji: '🍯', taste: 'Sweet',
    variants: [{ label: '100g jar', price: 550 }], image: pn('jar-kithul.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Glazed with our own Lakshapana kithul treacle for a smoky, caramel crunch.',
    tags: ['Sweet', 'Kithul glazed'],
  },
  {
    id: 'peanuts-classic', name: 'Classic Roasted Peanuts', short: 'Classic', emoji: '🥜', taste: 'Plain',
    variants: [{ label: '100g jar', price: 550 }], image: pn('jar-classic.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Simply roasted, nothing else. Pure Thanamalwila peanut flavour for purists.',
    tags: ['Unflavoured', 'Roasted peanuts'],
  },
  {
    id: 'peanuts-spicy', name: 'Spicy Peanuts', short: 'Spicy', sinhala: 'දැවෙන', emoji: '🌶️', taste: 'Savoury',
    variants: [{ label: '100g jar', price: 550 }], image: pn('jar-spicy.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Tossed in Sri Lankan chilli spices. Hot, crunchy and seriously addictive.',
    tags: ['Savoury', 'Chilli spiced'],
  },
]

// Peanut spreads, 250g jars. No sugar added, sweetened with bee honey.
export const SPREADS = [
  {
    id: 'peanut-butter', name: 'Peanut Butter', short: 'Peanut Butter', emoji: '🥜', taste: 'Spread',
    variants: [{ label: '250g jar', price: 1050 }], image: pn('jar-peanut-butter.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Our own roasted Thanamalwila peanuts with a touch of bee honey. No sugar added. Spread it on toast, roti or apples.',
    tags: ['No sugar added', 'Sweetened with bee honey'],
  },
  {
    id: 'peanut-choc-spread', name: 'Peanut Chocolate Spread', short: 'Chocolate Spread', emoji: '🍫', taste: 'Spread',
    variants: [{ label: '250g jar', price: 1250 }], image: pn('jar-choc-spread.jpg'), category: 'peanuts', origin: 'Thanamalwila',
    blurb: 'Roasted peanuts, cocoa and bee honey, blended smooth. No sugar added. Perfect on pancakes, bread and fruit.',
    tags: ['No sugar added', 'Sweetened with bee honey'],
  },
]

const ch = (x) => `./media/chocolates/${x}`
const piece = [{ label: '1 piece', price: 100 }]
export const CHOCOLATES = [
  { id: 'choc-kithul-treacle', name: 'Kithul Treacle Chocolate', short: 'Kithul Treacle', emoji: '🍯', taste: 'Centered',
    variants: piece, image: ch('kithul-treacle.jpg'), category: 'chocolates', origin: 'Lakshapana',
    blurb: 'Dark chocolate with a soft centre of our Lakshapana kithul treacle.', tags: ['Kithul centre', 'Handmade'] },
  { id: 'choc-kithul-jaggery', name: 'Kithul Jaggery Chocolate', short: 'Kithul Jaggery', emoji: '🍫', taste: 'Centered',
    variants: piece, image: ch('kithul-jaggery.jpg'), category: 'chocolates', origin: 'Lakshapana',
    blurb: 'Dark chocolate filled with handmade kithul jaggery. Smoky, caramel sweet.', tags: ['Jaggery centre', 'Handmade'] },
  { id: 'choc-cardamom', name: 'Cardamom Chocolate', short: 'Cardamom', emoji: '🌿', taste: 'Centered',
    variants: piece, image: ch('cardamom.jpg'), category: 'chocolates',
    blurb: 'Dark chocolate with a fragrant Sri Lankan cardamom centre.', tags: ['Cardamom centre', 'Handmade'] },
  { id: 'choc-peanut', name: 'Peanut Chocolate', short: 'Peanut', emoji: '🥜', taste: 'Coated',
    variants: piece, image: ch('peanut.jpg'), category: 'chocolates', origin: 'Thanamalwila',
    blurb: 'Thanamalwila peanuts coated in dark chocolate.', tags: ['Peanut coated', 'Handmade'] },
  { id: 'choc-shapes', name: 'Christmas Shape Chocolate', short: 'Christmas Shapes', emoji: '🎄', taste: 'Dark',
    variants: piece, image: ch('shapes.jpg'), category: 'chocolates',
    blurb: 'Pure dark chocolate moulded as Santa, snowman, tree, stocking, candy cane or gift. Tell us your pick on WhatsApp.', tags: ['Dark chocolate', 'Christmas'] },
]
export const CHOCOLATE_BOXES = [
  { id: 'choc-box-6', name: 'Christmas Chocolate Box of 6', short: 'Box of 6', emoji: '🎁', taste: 'Save Rs 100',
    variants: [{ label: 'box of 6', price: 500 }], image: ch('shapes.jpg'), category: 'chocolates',
    blurb: 'A festive mix of our flavours and Christmas shapes.', tags: ['Mixed box'] },
  { id: 'choc-box-12', name: 'Christmas Chocolate Box of 12', short: 'Box of 12', emoji: '🎁', taste: 'Save Rs 200',
    variants: [{ label: 'box of 12', price: 1000 }], image: ch('mix.jpg'), category: 'chocolates',
    blurb: 'A bigger mix, no more than 2 of any kind.', tags: ['Mixed box'] },
]
// Sold out switch: put a product id ('soda-mango') or one size ('kithul-treacle|250g jar') here to show it as sold out
// everywhere on the site without removing it. Remove the id when it is back in stock.
export const SOLD_OUT = []
// Live sold out list from the "Tropicai stock" Google Sheet (Website feed tab), loaded in the browser.
// Tick Sold out = Yes in the sheet and the shop shows it within minutes, no deploy needed.
export const STOCK_SHEET_ID = '112z1o0R4RnLduxy0iLk11Ohc9-0UN6gFGFleAH6SlDI'
const LIVE_SOLD = new Set()
export const setLiveSoldOut = (ids) => { LIVE_SOLD.clear(); ids.forEach((i) => LIVE_SOLD.add(i)) }
const soldKey = (k) => SOLD_OUT.includes(k) || LIVE_SOLD.has(k)
// A size is sold out when the whole product is ('kithul-treacle') or that size is ('kithul-treacle|450g jar').
// On/off switches from the Features tab of the same sheet. Defaults apply when the tab cannot be read.
export const FEATURES = { hampers: true, cardPayments: false, sodas: true, chocolates: true }
const FEATURE_NAMES = { hampers: 'hampers', 'card payments': 'cardPayments', 'ginger bug sodas': 'sodas', sodas: 'sodas', 'christmas chocolates': 'chocolates', chocolates: 'chocolates' }
export function setFeatures(rows) {
  for (const r of rows || []) {
    const k = FEATURE_NAMES[String(r.feature || '').trim().toLowerCase()]
    if (k) FEATURES[k] = /^y/i.test(String(r.on || '').trim())
  }
}
const featureOff = (id) => (!FEATURES.sodas && DRINKS.some((p) => p.id === id)) || (!FEATURES.chocolates && (CHOCOLATES.some((p) => p.id === id) || CHOCOLATE_BOXES.some((p) => p.id === id)))
export const isSizeSoldOut = (id, vi = 0) => {
  if (soldKey(id) || featureOff(id)) return true
  const item = ALL_ITEMS.find((p) => p.id === id)
  const v = item && item.variants[vi]
  return !!(v && v.label && soldKey(`${id}|${v.label}`))
}
// A product is sold out when every size is.
export const isSoldOut = (id) => {
  if (soldKey(id) || featureOff(id)) return true
  const item = ALL_ITEMS.find((p) => p.id === id)
  return !!item && item.variants.every((_, i) => isSizeSoldOut(id, i))
}
export const someSizesSoldOut = (id) => {
  const item = ALL_ITEMS.find((p) => p.id === id)
  return !!item && !isSoldOut(id) && item.variants.some((_, i) => isSizeSoldOut(id, i))
}

// Google Analytics 4 measurement ID (looks like 'G-XXXXXXXXXX'). Empty = no tracking.
export const GA_ID = ''

export const ALL_ITEMS = [...PRODUCTS, ...MORE_PRODUCTS, ...PEANUTS, ...SPREADS, ...CHOCOLATES, ...CHOCOLATE_BOXES, ...DRINKS]

export const fmt = (n) => 'Rs ' + n.toLocaleString('en-LK')
export const fmtPrice = (n) => (n == null ? 'Price on request' : fmt(n))

// Health benefits shown in the product popup. Keyed by product id.
const b = (title, points) => ({ title, points })
export const BENEFITS = {
  'kithul-jaggery': { infographic: m('benefits/kithul-jaggery.jpg'), subtitle: 'Kithul jaggery, a traditional Sri Lankan sweetener', items: [] },
  'kithul-flour': { infographic: m('benefits/kithul-flour.jpg'), subtitle: 'Kithul flour, a traditional Sri Lankan starch', items: [] },
  peanuts: { infographic: m('benefits/peanuts.jpg'), subtitle: 'Peanuts, a nutritious legume', items: [] },
  'horse-gram': { infographic: m('benefits/horse-gram.jpg'), subtitle: 'Horse gram (kollu), a Sri Lankan village legume', items: [] },
  'finger-millet': {
    infographic: m('benefits/kurakkan.jpg'),
    subtitle: 'Kurakkan, a traditional Sri Lankan grain',
    items: [
      b('Naturally rich in calcium', ['One of the richest plant sources of calcium', 'Part of a diet for strong bones and teeth']),
      b('A source of iron', ['Contains plant iron', 'A traditional energy giving food']),
      b('High in fibre', ['Fibre supports healthy digestion', 'Filling and satisfying']),
      b('Steady energy', ['A whole grain that releases energy slowly']),
      b('Naturally gluten free', ['A millet, not wheat']),
      b('Whole grain goodness', ['Minimally processed', 'Sun dried the traditional way']),
    ],
  },
  'mung-beans': {
    infographic: m('benefits/mung-beans.jpg'),
    subtitle: 'Mung ata, a traditional Sri Lankan legume',
    items: [
      b('Nutrient dense', ['Rich in plant protein and fibre', 'A source of folate, magnesium and manganese']),
      b('Heart friendly choice', ['Naturally low in fat', 'Fits well in a balanced, heart friendly diet']),
      b('Steady energy', ['Protein and fibre release energy slowly']),
      b('Digestive wellness', ['Fibre supports healthy digestion']),
      b('Keeps you satisfied', ['Protein and fibre help you feel full']),
      b('Easy to enjoy', ['Mung ata kiribath, curries, sprouts and kavum']),
    ],
  },
  'beli-pieces': {
    infographic: m('benefits/beli-pieces.jpg'),
    subtitle: 'Dried bael fruit (Aegle marmelos), a traditional Sri Lankan drink',
    items: [
      b('Traditional stomach soother', ['Traditionally taken to settle the stomach', 'A long time after meal favourite']),
      b('Valued in Ayurveda', ['Used in traditional Ayurvedic practice for generations']),
      b('Natural goodness', ['Bael fruit naturally contains vitamin C and minerals']),
      b('Naturally caffeine free', ['Enjoy any time of day, hot or chilled']),
      b('Cooling drink', ["Considered a 'cooling' drink in Sri Lankan tradition"]),
      b('Nothing added', ['Sun dried slices, no sugar or preservatives']),
    ],
  },
  'meneri-rice': {
    subtitle: 'Little millet, a traditional Sri Lankan superfood',
    infographic: m('benefits/meneri.jpg'),
    items: [
      b('Steady energy', ['Lower glycemic index than white rice', 'Releases energy slowly', 'A popular swap for white rice']),
      b('Naturally nutritious', ['A source of iron and other minerals', 'Whole grain goodness']),
      b('Digestive wellness', ['High in dietary fibre', 'Fibre supports healthy digestion']),
      b('Heart friendly choice', ['Fibre rich whole grain', 'Fits well in a balanced, heart friendly diet']),
      b('Keeps you satisfied', ['Fibre and plant protein', 'A filling, light meal base']),
      b('Gluten free', ['Naturally gluten free, as a millet']),
      b('Whole grain goodness', ['Minimally processed', 'Sun dried and husked the traditional way']),
    ],
  },
  'bael-flower': {
    subtitle: 'Bael flower tea, a traditional Sri Lankan herbal infusion',
    infographic: m('benefits/beli-mal.jpg'),
    items: [
      b('After meal tea', ['Traditionally enjoyed after meals', 'Gentle and soothing']),
      b('Cooling drink', ["Considered a 'cooling' drink in Sri Lankan tradition", 'Refreshing iced on hot days']),
      b('Traditional cleanser', ['Traditionally taken as a gentle cleansing tea', 'A long time village favourite']),
      b('Calming cup', ['A soothing, relaxing brew', 'Lovely to wind down with']),
      b('Naturally caffeine free', ['Enjoy any time of day', 'Hot or iced']),
      b('Comforting warmth', ['A warm cup traditionally enjoyed during the cool, rainy months']),
    ],
  },
  ranawara: {
    subtitle: 'Cassia auriculata, a traditional Sri Lankan herbal tea',
    infographic: m('benefits/ranawara.jpg'),
    items: [
      b('Traditional wellness tea', ['A time honoured village herbal brew', 'Naturally caffeine free']),
      b('Known for beauty', ["Traditionally called a 'beauty herb' in Sri Lanka", 'Part of village beauty rituals for generations']),
      b('Hydrating brew', ['A refreshing way to drink more fluids', 'Traditionally enjoyed as a light, cleansing tea']),
      b('Cooling drink', ["Considered a 'cooling' drink in Sri Lankan tradition", 'Refreshing on hot days']),
      b('Rich golden colour', ['Whole dried flowers brew a bright golden tea']),
      b('Gentle everyday tea', ['Mild, earthy and naturally sweet']),
    ],
  },
  'water-lily-rice': {
    subtitle: 'Olu haal, a traditional Sri Lankan heritage food',
    infographic: m('benefits/water-lily.jpg'),
    items: [
      b('A wholesome rice swap', ['A traditional alternative to white rice', 'Light yet filling']),
      b('Traditional food', ['A treasured dry zone food for generations']),
      b('Village heritage', ['Gathered by hand from ancient village tanks', 'A rare, treasured dry zone food']),
      b('Light on the stomach', ['Light yet filling', 'Easy to cook']),
      b('Easy to enjoy', ['Cook like rice or add to salads', 'A nutty, satisfying bite']),
      b('Naturally gluten free', ['A seed, not a grain', 'Suits gluten free cooking']),
    ],
  },
  'kithul-treacle': {
    subtitle: 'Caryota urens syrup, an authentic Sri Lankan artisanal product',
    infographic: m('benefits/kithul-treacle.jpg'),
    items: [
      b('Natural sweetness', ['An unrefined alternative to white sugar', 'Rich, smoky caramel flavour']),
      b('Naturally contains minerals', ['Unrefined, so it keeps more of the palm sap\'s natural minerals than white sugar']),
      b('Traditional favourite', ['A Sri Lankan staple with curd and sweets for generations']),
      b('Natural energy', ['A natural source of energy for your day']),
      b('Handmade', ['Wood fire boiled the traditional way', 'No additives']),
      b('Cooling nature', ["Considered a 'cooling' food in Sri Lankan tradition"]),
    ],
    uses: [
      b('With curd', ['The most traditional Sri Lankan dessert or breakfast, a perfect flavour combination.']),
      b('Natural sweetener', ['A direct substitute for refined sugar, honey or maple syrup in tea, coffee and juices.']),
      b('Baking and desserts', ['Adds deep caramel flavour to cakes, pancakes, waffles and traditional sweets like kavum and watalappan.']),
      b('With herbal drinks', ['Traditionally stirred into herbal drinks to sweeten them.']),
      b('Porridge', ['Drizzled into traditional grain or herbal porridges for flavour and a quick energy boost.']),
    ],
  },
}

// Back labels shown in the product popup. Keyed by product id.
export const LABELS = {
  'water-lily-rice': m('labels/olu-haal.jpg'),
  'meneri-rice': m('labels/meneri.jpg'),
  'bael-flower': m('labels/beli-mal.jpg'),
  'kithul-flour': m('labels/kithul-flour.jpg'),
  ranawara: m('labels/ranawara.jpg'),
  'finger-millet': m('labels/kurakkan.jpg'),
  peanuts: m('labels/peanuts.jpg'),
  'beli-pieces': m('labels/beli-pieces.jpg'),
  'mung-beans': m('labels/mung-beans.jpg'),
  'horse-gram': m('labels/horse-gram.jpg'),
}

// Hamper builder. Box prices (Rs) are added to each hamper's total.
export const HAMPER_BOXES = [
  { id: 'cardboard', name: 'Cardboard box', blurb: 'Simple white box. Our basic box.', price: 250, image: m('boxes/cardboard.jpg') },
  { id: 'cane-lid', name: 'Cane box with lid', blurb: 'Woven cane box with a lid. Our most giftable box.', price: 1750, image: m('boxes/cane-lid.jpg') },
  { id: 'pan-pettiya', name: 'Pan pettiya', blurb: 'Traditional hand woven pan reed box with a lid.', price: 1350, image: m('boxes/pan-pettiya.jpg') },
  { id: 'seasonal', name: 'Seasonal box', blurb: 'Smart black gift box with a lid.', price: 1100, image: m('boxes/seasonal.jpg') },
  ]
export const MIN_BOX_PRICE = Math.min(...HAMPER_BOXES.map((b) => b.price))

// Ready made hampers. items: [product id, size index, quantity]
export const HAMPER_PRESETS = [
  // Listed by price, lowest first.
  {
    id: 'healthy-rehearsal', tagline: 'A gentle start to healthier swaps.', contents: 'Olu haal 250g · Meneri 500g · Beli mal tea 100g · Kithul jaggery. A gentle week of healthier swaps, no pressure.', name: 'Basic Healthy Starter', emoji: '🌿',
    blurb: 'Try it, no pressure: beli mal tea with jaggery in the morning, olu haal kiribath, meneri instead of white rice.',
    // Jaggery is 2 slabs (450g) until a 250g jaggery size is on the site.
    items: [['water-lily-rice', 2, 1], ['meneri-rice', 1, 1], ['bael-flower', 0, 1], ['kithul-jaggery', 0, 1]],
    image: m('hampers/healthy-starter.jpg'),
  },
  {
    id: 'santas-sweet-box', tagline: 'For everyone with a sweet tooth.', contents: '12 Christmas chocolates · Spicy, chocolate & kithul peanuts · Peanut butter · Peanut chocolate spread · 2 pineapple ginger bug sodas', name: "Santa's Sweet Box", emoji: '🎅',
    blurb: 'A box of 12 Christmas chocolates, three flavoured peanut jars, both spreads and two pineapple ginger bug sodas.',
    items: [['choc-box-12', 0, 1], ['peanuts-spicy', 0, 1], ['peanuts-chocolate', 0, 1], ['peanuts-kithul', 0, 1], ['peanut-butter', 0, 1], ['peanut-choc-spread', 0, 1], ['soda-pineapple', 0, 2]],
    image: m('hampers/santas-sweet-box-2.jpg'),
  },
  {
    id: 'grand-tropicai', tagline: 'Sweet treats plus kithul from Lakshapana.', contents: '12 Christmas chocolates · Spicy, chocolate & kithul peanuts · Peanut butter · Peanut chocolate spread · Pineapple ginger bug soda · Kithul treacle 450g · Kithul jaggery 450g', name: 'The Grand Tropicai Christmas', emoji: '🎄',
    blurb: 'Christmas chocolates, flavoured peanuts, both spreads and a pineapple ginger bug soda, plus kithul treacle and kithul jaggery from Lakshapana.',
    items: [['choc-box-12', 0, 1], ['peanuts-spicy', 0, 1], ['peanuts-chocolate', 0, 1], ['peanuts-kithul', 0, 1], ['peanut-butter', 0, 1], ['peanut-choc-spread', 0, 1], ['soda-pineapple', 0, 1], ['kithul-treacle', 0, 1], ['kithul-jaggery', 0, 1]],
    image: m('hampers/grand-tropicai-2.jpg'),
  },
  {
    id: 'ultimate-tropicai', tagline: 'Our biggest hamper: a taste of everything we make.', contents: '12 Christmas chocolates · Kithul, chocolate & spicy peanuts · Peanut butter · Peanut chocolate spread · Pineapple & watermelon ginger bug sodas · Kithul treacle 450g · Kithul jaggery · Beli mal tea 100g · Peanuts 500g · Olu haal 500g · Meneri 500g', name: 'The Ultimate Tropicai Christmas', emoji: '🧺',
    blurb: 'Our biggest hamper: Christmas chocolates, flavoured peanuts, both spreads, two ginger bug sodas, kithul treacle and jaggery, beli mal tea, peanuts, olu haal and meneri.',
    items: [['choc-box-12', 0, 1], ['peanuts-kithul', 0, 1], ['peanuts-chocolate', 0, 1], ['peanuts-spicy', 0, 1], ['peanut-butter', 0, 1], ['peanut-choc-spread', 0, 1], ['soda-pineapple', 0, 1], ['soda-watermelon', 0, 1], ['kithul-treacle', 0, 1], ['kithul-jaggery', 0, 1], ['bael-flower', 0, 1], ['peanuts', 0, 1], ['water-lily-rice', 1, 1], ['meneri-rice', 1, 1]],
    image: m('hampers/ultimate-tropicai.jpg'),
  },
]
// Ready made hampers get this discount on their own contents (box not included), while all of them stay in the hamper.
export const PRESET_DISCOUNT = 0.05
// Discount for one ready made hamper (the sheet can set its own %).
export const presetDisc = (pr) => (pr && typeof pr.discount === 'number' ? pr.discount : PRESET_DISCOUNT)

// The Hampers tab of the stock sheet can replace the built in list above (src/stock.js reads it).
// Rows are turned into presets here; a row with an unknown product or size is skipped so the page never breaks.
export const BUILT_IN_PRESETS = HAMPER_PRESETS.slice()
const cell = (v) => String(v == null ? '' : v).trim()
const slug = (v) => cell(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export function presetsFromRows(rows) {
  const out = []
  for (const r of rows || []) {
    const name = cell(r.name)
    if (!name || !/^y/i.test(cell(r.show))) continue
    const items = []
    let bad = false
    for (const part of cell(r.items).split(/[\n;,]+/).map((x) => x.trim()).filter(Boolean)) {
      const [id, size, qty] = part.split('|').map((x) => x.trim())
      const it = ALL_ITEMS.find((x) => x.id === id)
      const vi = it ? (size ? it.variants.findIndex((v) => v.label.toLowerCase() === size.toLowerCase()) : 0) : -1
      const q = qty ? parseInt(qty, 10) : 1
      if (!it || vi < 0 || !(q > 0)) { bad = true; if (typeof console !== 'undefined') console.warn('[hampers sheet] skipped', name, 'unknown item:', part); break }
      items.push([id, vi, q])
    }
    if (bad || !items.length) continue
    const photo = cell(r.photo)
    const image = !photo ? m('hamper-sample.jpg') : /^https?:/.test(photo) ? photo : m('hampers/' + (/\.[a-z]{3,4}$/i.test(photo) ? photo : photo + '.jpg'))
    const box = HAMPER_BOXES.find((b) => b.id === slug(r.box) || b.name.toLowerCase() === cell(r.box).toLowerCase())
    const pct = parseFloat(cell(r.discount).replace('%', ''))
    const contents = cell(r.contents)
    out.push({
      id: slug(r.id) || slug(name), name, emoji: cell(r.emoji) || '🎁', tagline: cell(r.tagline), contents,
      blurb: contents || cell(r.tagline), items, image,
      box: box && box.id !== HAMPER_BOXES[0].id ? box.id : undefined, discount: Number.isFinite(pct) ? Math.max(0, Math.min(pct, 90)) / 100 : undefined,
      order: parseFloat(cell(r.order)) || 999,
    })
  }
  return out.sort((a, b) => a.order - b.order)
}
// Replace the list in place, so every import sees the new hampers. An empty or broken sheet keeps the built in list.
export function setLivePresets(list) {
  const next = list && list.length ? list : BUILT_IN_PRESETS
  HAMPER_PRESETS.splice(0, HAMPER_PRESETS.length, ...next)
}
