// Homepage FAQ, grouped into tabs. Shown on the site and sent to Google as FAQPage data.
// Keep answers short and true.
export const FAQ_GROUPS = [
  {
    id: 'kithul',
    label: 'Is it real kithul?',
    items: [
      {
        q: 'How are your kithul treacle and jaggery made?',
        a: 'Tappers in Lakshapana climb the kithul palm, cut the flower stalk and collect the sweet sap that drips from it. The same day, the sap is boiled slowly over a wood fire. Stopped at the right point it becomes treacle; cooked longer and stirred until thick, it is set into jaggery. There is no factory step and no cane sugar.',
      },
      {
        q: 'How can I tell real kithul from fake or blended products?',
        a: 'Real kithul has one ingredient: kithul palm sap. Many cheaper "treacle" and "jaggery" products are made or stretched with cane sugar. Real kithul tastes deep, smoky and caramel like rather than just sweet, the colour and thickness change a little from batch to batch, and real jaggery softens in humid weather. Read the label, and if the price looks too good to be true, it usually is.',
      },
      {
        q: 'Why does my kithul jaggery soften or melt?',
        a: 'Pure kithul jaggery naturally draws moisture from the air, especially in Sri Lanka\'s humidity, so it turns soft and sticky. That is a good sign: jaggery made with cane sugar or hardeners stays rock hard. Keep it wrapped in an airtight container, or in the fridge, to keep it firm.',
      },
      {
        q: 'Why does kithul treacle sometimes bubble or foam?',
        a: 'Kithul sap carries natural wild yeasts, and we add no preservatives. If treacle gets warm, or water gets in from a wet spoon, those yeasts can wake up and make it bubble. Keep it in the fridge after opening and always use a dry spoon. If it smells sour or alcoholic, it has fermented and should not be eaten.',
      },
      {
        q: 'What is wali hakuru, and why does it form?',
        a: 'Wali means sand. Wali hakuru is the grainy, sand like sugar that forms when the natural sugars in kithul crystallise, for example at the bottom of a treacle bottle over time or in cooler storage. It is completely natural and edible. To dissolve it, stand the bottle in warm water for a few minutes.',
      },
      {
        q: 'Why does every batch look a little different?',
        a: 'Each batch comes from different palms on different days and is cooked by hand over a wood fire, so colour, thickness and flavour vary slightly. Factory syrups look identical every time; real kithul does not.',
      },
      {
        q: 'Why does real kithul cost more?',
        a: 'Each palm gives only a small amount of sap a day, tappers climb every palm by hand, and the sap must be boiled for hours the same day it is collected. It is slow, skilled work, which is why pure kithul costs more than cane sugar blends.',
      },
    ],
  },
  {
    id: 'ordering',
    label: 'Ordering & delivery',
    items: [
      {
        q: 'How do I order from Tropicai?',
        a: 'Add products to your cart, fill in your name and delivery details, and tap "Send order on WhatsApp". Your order opens in WhatsApp ready to send. We reply to confirm availability, the delivery charge and payment before anything is sent out.',
      },
      {
        q: 'Do you deliver, and how much does it cost?',
        a: 'Yes. Delivery charges and timing depend on where you are, so we confirm them on WhatsApp before you pay. You can also pick up your order from our stall.',
      },
      {
        q: 'How do I pay?',
        a: 'There is no online payment on this website. When we confirm your order on WhatsApp, we share the payment options with you.',
      },
      {
        q: 'Where can I buy Tropicai products in person?',
        a: 'Find us every Saturday at Good Market, at other markets around Sri Lanka, and on the shelves of selected cafés. Follow us on Instagram, TikTok or Facebook to see where we will be next.',
      },
    ],
  },
  {
    id: 'products',
    label: 'Sourcing & storage',
    items: [
      {
        q: 'Where do your products come from?',
        a: 'Our kithul jaggery is made by family in Lakshapana, and our treacle and kithul flour come from tappers we know there. Our grains, herbal flowers, legumes and peanuts come from our own land and from farmers we know personally in Thanamalwila.',
      },
      {
        q: 'Do your products contain preservatives?',
        a: 'No. We add no preservatives, which is why we keep the time from farm to your kitchen as short as possible and pack in small batches.',
      },
      {
        q: 'How do I store kithul treacle and jaggery?',
        a: 'Keep treacle in a cool, dry place away from sunlight, refrigerate it after opening and always use a dry spoon. Wrap jaggery well and keep it in an airtight container; in humid weather the fridge is fine.',
      },
      {
        q: 'How do I store grains, legumes and herbal flowers?',
        a: 'Keep them in an airtight container in a cool, dry place, away from moisture and sunlight. Because nothing is added, they are best enjoyed within a few months of opening.',
      },
    ],
  },
  {
    id: 'sodas',
    label: 'Sodas & spreads',
    items: [
      {
        q: 'What is a ginger bug soda?',
        a: 'A ginger bug is a living starter made from fresh ginger. We ferment it with real fruit, and the fizz comes naturally from the fermentation instead of a carbonation machine. Our sodas have no sugar added and are sweetened with bee honey.',
      },
      {
        q: 'How should I store the ginger bug sodas?',
        a: 'Keep them in the fridge and enjoy them chilled. They are naturally fizzy, so open the bottle slowly over a sink.',
      },
      {
        q: 'What is in your peanut butter and chocolate spread?',
        a: 'Our own roasted Thanamalwila peanuts with a touch of bee honey; the chocolate spread adds cocoa. No sugar added. Natural peanut oil can rise to the top, so just stir it back in.',
      },
    ],
  },
  {
    id: 'wholesale',
    label: 'Wholesale & gifts',
    items: [
      {
        q: 'Do you supply cafés, shops or bulk orders?',
        a: 'Yes. Message us on WhatsApp with what you need and the quantities, and we will share wholesale prices and availability.',
      },
      {
        q: 'Do you make gift hampers?',
        a: 'Yes. In the Hampers section, tap "Start a hamper" or pick a ready made one, then tap "Add to hamper" on anything in the shop. Hampers come in our basic cardboard box (Rs 250); for something more special, switch to a cane box with lid (Rs 1,750), pan pettiya (Rs 1,350) or seasonal box (Rs 1,100). Ready made hampers are 5% off. Add a gift message, and add the hamper to your cart. The box price is included in your total.',
      },
    ],
  },
]

// Flat list for Google's FAQPage data.
export const FAQ = FAQ_GROUPS.flatMap((g) => g.items)
