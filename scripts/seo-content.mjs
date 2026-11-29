// SEO copy for the static product pages at /products/<slug>/. Edit freely, then `npm run build`.
// Keep claims honest: traditional use is fine, medical promises are not.
export const SITE = 'https://tropicai.net'

export const BRAND = {
  name: 'Tropicai',
  tagline: "Nature's purest, delivered to your doorstep.",
  email: 'contacttropicai.lk@gmail.com',
}

// Keyed by the product id used in src/data.js. URL slugs live in src/slugs.js.
export const SEO = {
  'kithul-treacle': {
    title: 'Kithul Treacle (Kithul Pani) | Pure Sri Lankan Palm Syrup | Tropicai',
    desc: 'Pure kithul treacle from Lakshapana, Sri Lanka. Wild kithul palm sap slow cooked over a wood fire. No sugar added. Order on WhatsApp from Tropicai.',
    also: 'Also called kithul pani, kitul treacle or kithul syrup.',
    intro:
      "Kithul treacle is a rich, golden brown syrup made from the sap of the wild kithul palm (Caryota urens). It is Sri Lanka's own natural sweetener, older than cane sugar on the island, and the classic partner for buffalo curd.",
    origin:
      'Our treacle comes from the hills around Lakshapana. Village tappers we know personally climb the kithul palms, slice the flower stalk and collect the sweet sap. The same day, the sap is cooked slowly over a wood fire until it thickens into treacle. Nothing is added: no sugar, no preservatives.',
    uses: ["Pour over buffalo curd (kiri pani), Sri Lanka's favourite dessert", 'Drizzle on pancakes, hoppers, waffles and ice cream', 'Sweeten tea, coffee and smoothies instead of sugar', 'Use in watalappan, kavum and other traditional sweets'],
    good: ['Single ingredient: kithul palm sap', 'Unrefined, nothing added', 'Wood fire cooked in small batches', 'A vegan alternative to honey'],
    faqs: [
      ['What is kithul treacle made of?', 'Only the sap of the kithul palm, cooked down over a wood fire. Our treacle has no added sugar, colouring or preservatives.'],
      ['How do I store kithul treacle?', 'Keep it in a cool, dry place away from sunlight. Refrigerate after opening and always use a dry spoon.'],
      ['Is kithul treacle the same as jaggery?', 'Both come from the same sap. Treacle is cooked to a pourable syrup; jaggery is cooked longer and set into solid slabs.'],
    ],
  },
  'kithul-jaggery': {
    title: 'Kithul Jaggery (Kithul Hakuru) | Handmade in Lakshapana | Tropicai',
    desc: 'Handmade kithul jaggery from Lakshapana, Sri Lanka. Wild palm sap cooked over a wood fire and set by hand. Unrefined, nothing added.',
    also: 'Also called kithul hakuru or kitul jaggery.',
    intro:
      'Kithul jaggery is a natural block sweetener made from the sap of the wild kithul palm. It has a deep, smoky caramel taste and has been part of Sri Lankan kitchens for generations.',
    origin:
      'Our jaggery is made by family in Lakshapana. The fresh kithul sap is cooked over a wood fire and stirred until it turns thick like fudge, then set by hand to cool. Every slab is unrefined and made without additives.',
    uses: ['Take a small bite with a cup of plain tea, the traditional way', 'Grate into cakes, kavum and kiribath', 'Melt into curries, sauces and marinades for depth', 'Shave over porridge or yoghurt'],
    good: ['Single ingredient: kithul palm sap', 'Unrefined, nothing added', 'Handmade in small batches', 'Vegan and gluten free'],
    faqs: [
      ['How is kithul jaggery different from cane jaggery?', 'Kithul jaggery is made from kithul palm sap, not sugarcane. It has a darker, smokier flavour and a softer, crumbly texture.'],
      ['How do I store kithul jaggery?', 'Wrap it well and keep it in an airtight container in a cool, dry place. In humid weather it can soften, so the fridge is fine too.'],
    ],
  },
  'kithul-flour': {
    title: 'Kithul Flour (Kithul Piti) | Traditional Palm Flour | Tropicai',
    desc: 'Kithul flour from Lakshapana, Sri Lanka. Starch from the kithul palm pith, washed and sun dried. Naturally gluten free. Perfect for kithul kanda porridge.',
    also: 'Also called kithul piti or kitul flour.',
    intro:
      'Kithul flour is a fine starch drawn from the soft inner pith of the kithul palm. Cooked into kithul kanda, a smooth porridge, it has long been a gentle, comforting food in Sri Lankan homes.',
    origin:
      'Our kithul flour comes from Lakshapana. The pith of the palm is pounded by hand, washed to release the fine starch, then dried in the sun. That is all.',
    uses: ['Kithul kanda: stir into water or coconut milk over low heat until thick', 'Sweeten with kithul treacle or jaggery', 'Thicken puddings and traditional sweets like halapa and thalapa'],
    good: ['Naturally gluten free (palm flour, not wheat)', 'Single ingredient', "Considered a 'cooling' food in Sri Lankan tradition"],
    faqs: [
      ['Is kithul flour gluten free?', 'Yes. It comes from the kithul palm, not from wheat or barley.'],
      ['How do I make kithul kanda?', 'Mix two tablespoons of flour with a little cold water, add a cup of water or coconut milk, and stir over low heat until thick and glossy. Sweeten to taste.'],
    ],
  },
  'water-lily-rice': {
    h1: 'Olu Haal (Water Lily Rice)',
    title: 'Olu Haal (Water Lily Rice) | Sri Lankan Heritage Grain | Tropicai',
    desc: 'Olu haal, the seeds of the water lily, hand gathered from village tanks in Thanamalwila, Sri Lanka. A rare heritage grain and a light alternative to rice.',
    also: 'Also called olu hal, olu rice, water lily rice or water lily seeds.',
    intro:
      "Olu haal are the tiny seeds of the water lily (olu) that blooms across Sri Lanka's ancient village tanks. Once an everyday village food, olu haal is now a rare heritage grain that few people outside the island have tasted.",
    origin:
      'Ours comes from the tanks around Thanamalwila. Villagers gather the ripe seed pods from the water by hand, then dry and husk the seeds. It is slow, careful work, which is why olu haal is so rare.',
    uses: ['Soak for 3 to 4 hours, then cook like rice until soft', 'Serve as rice with Sri Lankan curries', 'Use in grain salads and bowls', 'Cook into porridge or mix half and half with rice'],
    good: ['A traditional alternative to white rice', 'Naturally gluten free: a seed, not a grain', 'Light yet filling', 'Hand gathered from village tanks'],
    faqs: [
      ['What does olu haal taste like?', 'Mild and slightly nutty, with a soft, pleasant bite once cooked.'],
      ['Do I need to soak olu haal?', 'Soaking for 3 to 4 hours, or overnight, makes it cook faster and softer.'],
    ],
  },
  'meneri-rice': {
    h1: 'Meneri (Sri Lankan Millet)',
    title: 'Meneri (Sri Lankan Millet) | Gluten Free Heritage Grain | Tropicai',
    desc: 'Meneri, an ancient Sri Lankan millet grown on rain fed farms in Thanamalwila. Light and fluffy like couscous, high in fibre and naturally gluten free.',
    also: 'Also called meneri haal or meneri rice.',
    intro:
      "Meneri is one of Sri Lanka's oldest grains: a small, golden millet that dry zone farmers have grown for centuries on rainfall alone. Once cooked, the tiny grains turn light and fluffy, much like couscous.",
    origin:
      'Our meneri is grown on rain fed farms around Thanamalwila, including our own land and farmers we know personally. It is harvested, sun dried and husked, with no chemical treatment in storage.',
    uses: ['Rinse, then simmer 15 minutes in 2 cups of water per cup of meneri', 'Use in place of couscous, rice or quinoa', 'Toss into salads and grain bowls', 'Cook into a sweet porridge with coconut milk and kithul treacle'],
    good: ['Whole grain, high in dietary fibre', 'Lower glycaemic index than white rice', 'Naturally gluten free', 'A source of plant protein'],
    faqs: [
      ['Is meneri gluten free?', 'Yes. Like all millets, meneri is naturally gluten free.'],
      ['How do I cook meneri?', 'Rinse well, then simmer one cup of meneri in two cups of water for about 15 minutes. Let it rest, then fluff with a fork.'],
    ],
  },
  'bael-flower': {
    h1: 'Beli Mal (Bael Flower Tea)',
    title: 'Beli Mal (Bael Flower Tea) | Caffeine Free Herbal Tea | Tropicai',
    desc: 'Beli mal, sun dried bael flowers from Thanamalwila, Sri Lanka. A fragrant, caffeine free herbal tea traditionally drunk to cool the body. Hot or iced.',
    also: 'Also called bael flower tea, beli flowers or beli mal tea.',
    intro:
      'Beli mal are the dried flowers of the bael tree. Sri Lankans have brewed beli mal for generations, and on full moon Poya days villages still hand out free cups to refresh travellers.',
    origin: 'Our beli mal is hand picked in Thanamalwila and dried in the sun to keep its sweet, fragrant aroma.',
    uses: ['Boil a few flowers in water for about 5 minutes, then strain', 'Sip hot with a bite of kithul jaggery, the traditional way', 'Chill and serve over ice on hot days'],
    good: ['Naturally caffeine free', "Considered a 'cooling' drink in Sri Lankan tradition", 'Traditionally enjoyed after meals', 'A calming evening cup'],
    faqs: [
      ['Does beli mal contain caffeine?', 'No. Beli mal is a flower tea and is naturally caffeine free.'],
      ['How much beli mal should I use?', 'A small handful of flowers is enough for two to three cups. Adjust to taste.'],
    ],
  },
  ranawara: {
    h1: 'Ranawara Tea',
    title: 'Ranawara Tea (Avaram Flowers) | Sri Lankan Herbal Tea | Tropicai',
    desc: 'Ranawara, whole dried avaram flowers from Thanamalwila, Sri Lanka. A caffeine free village herbal tea with a gentle, earthy sweetness. Hot or iced.',
    also: 'Also called ranawara tea, avaram or avarai flowers (Senna auriculata).',
    intro:
      "Ranawara is a hardy shrub with bright golden flowers that grows across Sri Lanka's dry zone. For generations islanders have brewed the flowers as an everyday drink, and you still find ranawara tea at roadside tea stalls on hot afternoons.",
    origin: 'Our ranawara flowers are hand picked in Thanamalwila and dried whole in the sun.',
    uses: ['Boil the flowers in water for 5 to 10 minutes, then strain', 'Enjoy with a piece of kithul jaggery', 'Serve hot, or chilled as an iced tea'],
    good: ['Naturally caffeine free', "Considered a 'cooling' herb in Sri Lankan tradition", 'A traditional after meal tea', 'Whole flowers, nothing added'],
    faqs: [
      ['What does ranawara tea taste like?', 'Light, golden and gently earthy, with a natural sweetness.'],
      ['Is ranawara caffeine free?', 'Yes. It is a flower tea with no caffeine.'],
    ],
  },
  'beli-pieces': {
    h1: 'Beli Pieces (Dried Bael Fruit)',
    title: 'Beli Pieces (Dried Bael Fruit) | Sri Lankan Beli Tea | Tropicai',
    desc: 'Sun dried bael fruit slices from Thanamalwila, Sri Lanka. Simmer for a soothing, naturally sweet beli tea. Caffeine free.',
    also: 'Also called beli pethi or dried bael fruit.',
    intro:
      'Beli pieces are sun dried slices of bael fruit. Simmered in water they make beli tea, a naturally sweet, soothing drink that Sri Lankans have long enjoyed after a heavy meal.',
    origin: 'Our bael fruit is harvested in Thanamalwila, sliced and dried in the sun.',
    uses: ['Simmer a few slices in water for 10 to 15 minutes', 'Sweeten lightly with kithul jaggery if you like', 'Serve warm, or chilled'],
    good: ['Naturally caffeine free', 'A traditional after meal drink', 'Sun dried, nothing added'],
    faqs: [['How do I make beli tea?', 'Simmer three or four slices in two cups of water for 10 to 15 minutes, then strain.']],
  },
  'finger-millet': {
    h1: 'Kurakkan (Finger Millet)',
    title: 'Kurakkan (Finger Millet) | Sri Lankan Dry Zone Grain | Tropicai',
    desc: 'Kurakkan finger millet from Thanamalwila, Sri Lanka. A gluten free heritage grain for kurakkan roti, pittu, halapa and porridge.',
    also: 'Also called finger millet, ragi or kurakkan.',
    intro:
      "Kurakkan, or finger millet, has fed Sri Lanka's dry zone farmers for generations. This tiny red grain turns into roti, pittu, halapa and warm porridge.",
    origin: 'Our kurakkan is grown on rain fed land around Thanamalwila, harvested by hand and sun dried.',
    uses: ['Grind into flour for kurakkan roti and pittu', 'Steam into halapa with coconut and jaggery', 'Cook into a warm porridge'],
    good: ['A natural source of calcium and iron', 'High in fibre', 'Naturally gluten free'],
    faqs: [['Is kurakkan gluten free?', 'Yes. Finger millet is naturally gluten free.']],
  },
  peanuts: {
    h1: 'Red Skin Peanuts',
    title: 'Red Skin Peanuts from Thanamalwila | Tropicai',
    desc: 'Raw red skinned peanuts straight from Thanamalwila farms in Sri Lanka. Roast, boil or blend into your own peanut butter.',
    also: 'Also called rata kaju.',
    intro: 'Red skinned peanuts grown on dry zone farms in Thanamalwila, sold raw and farm fresh.',
    origin: 'Grown on our own land and by farmers we know personally in Thanamalwila, then sun dried.',
    uses: ['Dry roast for a crunchy snack', 'Boil with salt, the Sri Lankan way', 'Blend into homemade peanut butter', 'Add to curries and sweets'],
    good: ['Farm fresh and raw', 'A natural source of plant protein'],
    faqs: [['Do you sell flavoured peanuts too?', 'Yes. Our roasted peanuts come in jars in Classic, Classic Salted, Chocolate, Kithul and Spicy. We also make peanut butter and a peanut chocolate spread in 250g jars, with no sugar added and sweetened with bee honey.']],
  },
  'mung-beans': {
    h1: 'Green Mung Beans',
    title: 'Green Mung Beans (Mung Ata) | Thanamalwila | Tropicai',
    desc: 'Green mung beans from Thanamalwila, Sri Lanka. For mung ata kiribath, curries, sprouts and sweet mung kavum.',
    also: 'Also called mung ata or green gram.',
    intro: "Whole green mung beans from Sri Lanka's dry zone, a staple for kiribath, curries and sweets.",
    origin: 'Grown around Thanamalwila by farmers we know personally.',
    uses: ['Mung ata kiribath', 'Boiled with fresh coconut', 'Curries and sprouts', 'Mung kavum and sweets'],
    good: ['A source of plant protein and fibre', 'Farm fresh'],
    faqs: [['How do I sprout mung beans?', 'Soak overnight, drain, then keep them covered with a damp cloth for a day or two, rinsing once or twice a day.']],
  },
  'horse-gram': {
    h1: 'Horse Gram (Kollu)',
    title: 'Horse Gram (Kollu) | Sri Lankan Village Legume | Tropicai',
    desc: 'Kollu horse gram from Thanamalwila, Sri Lanka. A hardy village legume for kollu kanda, soups and spicy tempered dishes.',
    also: 'Also called kollu or horse gram.',
    intro: "Kollu, or horse gram, is a hardy legume that has long been a village staple in Sri Lanka's dry zone.",
    origin: 'Grown around Thanamalwila by farmers we know personally.',
    uses: ['Kollu kanda porridge', 'Soups and rasam', 'Spicy tempered kollu'],
    good: ['A source of plant protein and fibre', 'A traditional village staple'],
    faqs: [['Do I need to soak horse gram?', 'Yes. Soak it overnight, or for at least 6 hours, before cooking.']],
  },
}

// Order used for internal links and the sitemap (hero products first).
export const ORDER = ['kithul-jaggery', 'kithul-treacle', 'bael-flower', 'ranawara', 'water-lily-rice', 'meneri-rice', 'kithul-flour', 'finger-millet', 'beli-pieces', 'peanuts', 'mung-beans', 'horse-gram']
