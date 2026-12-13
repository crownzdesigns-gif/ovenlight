// Every word and every data item on the page lives here.

export type Ingredient =
  | 'bun-bottom'
  | 'bun-top'
  | 'patty'
  | 'chicken'
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'onion'
  | 'pickles'
  | 'bacon'

export const brand = { name: 'Ovenlight', sub: 'Smash Burgers · Lagos' }

export const nav = [
  { label: 'Menu', href: '#menu' },
  { label: 'Build a burger', href: '#builder' },
  { label: 'The grill', href: '#grill' },
  { label: 'Find us', href: '#find-us' },
]

export const hero = {
  eyebrow: 'Smash burgers · Lagos',
  title: ['Hot off', 'the', 'grill.'],
  sub: 'Crisp-edged beef, melted cheddar and a butter-toasted bun. Meet the Ovenlight Classic.',
  scroll: 'See what goes in',
}

/** The scroll story: each step drops one ingredient and swaps the copy + background. */
export const story: { layer: Ingredient; kicker: string; title: string; body: string; bg: string; ink: string }[] = [
  { layer: 'bun-bottom', kicker: '01 — The bun', title: 'Brioche, toasted in butter.', body: 'Baked fresh in Yaba and toasted on the grill. Soft in the middle, golden at the edges.', bg: '#f1e4d0', ink: '#2a1a10' },
  { layer: 'patty', kicker: '02 — The smash', title: 'Beef with a proper crust.', body: 'Chuck and brisket, ground in-house and smashed onto a hot grill for crisp, browned edges.', bg: '#3a2117', ink: '#f8ead8' },
  { layer: 'cheese', kicker: '03 — The melt', title: 'Melted cheddar.', body: 'A slice of aged cheddar, melted over the patty while it is still on the grill.', bg: '#e8a23a', ink: '#2a1a10' },
  { layer: 'lettuce', kicker: '04 — The crunch', title: 'A little crunch.', body: 'Fresh lettuce adds a cool, crisp bite between the beef and the bun.', bg: '#4f6d33', ink: '#f6f3e6' },
  { layer: 'tomato', kicker: '05 — The bite', title: 'Thick slices of tomato.', body: 'Ripe tomatoes, sliced to order and finished with a pinch of salt.', bg: '#b3302a', ink: '#fff1e6' },
  { layer: 'bun-top', kicker: '06 — Ready to eat', title: 'One last bun. Dig in.', body: 'A sesame bun tops it off. Grab a napkin and enjoy it while it is hot.', bg: '#1c1310', ink: '#f8ead8' },
]

export const reveal = {
  title: 'Meet your Classic.',
  cta: 'Order the Classic',
}

export const names: Record<Ingredient, string> = {
  'bun-bottom': 'Brioche bun',
  'bun-top': 'Sesame top',
  patty: 'Beef smash patty',
  chicken: 'Crispy chicken',
  cheese: 'Aged cheddar',
  lettuce: 'Lettuce',
  tomato: 'Beef tomato',
  onion: 'Red onion',
  pickles: 'Dill pickles',
  bacon: 'Smoked bacon',
}

/** US dollar prices per ingredient. A burger costs the sum of its layers. */
export const price: Record<Ingredient, number> = {
  'bun-bottom': 1.50,
  'bun-top': 0,
  patty: 3.50,
  chicken: 3.80,
  cheese: 0.80,
  lettuce: 0.30,
  tomato: 0.30,
  onion: 0.30,
  pickles: 0.30,
  bacon: 1.20,
}

export const cost = (layers: Ingredient[]) => layers.reduce((s, k) => s + price[k], 0)

export const classic: Ingredient[] = story.map((s) => s.layer)

export const signature = {
  eyebrow: 'The menu',
  title: 'What are you craving?',
  add: 'Add to order',
  items: [
    {
      id: 'classic',
      name: 'The Classic',
      blurb: 'A beef smash patty with cheddar, lettuce and tomato.',
      layers: classic,
    },
    {
      id: 'smokehouse',
      name: 'Smokehouse Double',
      blurb: 'Two beef patties, double cheddar, smoked bacon and house sauce.',
      layers: ['bun-bottom', 'patty', 'cheese', 'bacon', 'patty', 'cheese', 'bun-top'] as Ingredient[],
    },
    {
      id: 'hot-chicken',
      name: 'Hot Honey Chicken',
      blurb: 'Buttermilk fried chicken with chilli honey, pickles and lettuce.',
      layers: ['bun-bottom', 'lettuce', 'chicken', 'pickles', 'bun-top'] as Ingredient[],
    },
  ],
}

export const grill = {
  eyebrow: 'The grill',
  title: 'Fresh beef. A hot grill.',
  body: 'We prepare our beef fresh each morning and smash every patty onto a hot flat-top. That is how we get those crisp edges and a juicy middle.',
  stats: [
    { value: '230°C', label: 'Flat-top heat' },
    { value: '90 s', label: 'Approx. cooking time per side' },
    { value: '0', label: 'Freezers in the kitchen' },
  ],
}

export const builder = {
  eyebrow: 'Build a burger',
  title: 'Just how you like it.',
  sub: 'Choose beef or chicken, add cheese if you like, then pick your toppings. Add your finished burger to the order below.',
  patty: 'Patty',
  cheese: 'Cheese',
  extras: 'Extras',
  add: 'Add to order',
  pattyOptions: [
    { id: 'single', label: 'Beef smash', layers: ['patty'] as Ingredient[] },
    { id: 'double', label: 'Double beef', layers: ['patty', 'patty'] as Ingredient[] },
    { id: 'chicken', label: 'Crispy chicken', layers: ['chicken'] as Ingredient[] },
  ],
  cheeseOptions: [
    { id: 'cheddar', label: 'Aged cheddar' },
    { id: 'none', label: 'No cheese' },
  ],
  extraOptions: ['lettuce', 'tomato', 'onion', 'pickles', 'bacon'] as Ingredient[],
  custom: 'Your custom burger',
}

export const order = {
  title: 'Your order',
  empty: 'Add a burger',
  full: 'Order full — up to 4 burgers per order',
  checkout: 'Checkout',
  clear: 'Start again',
  remove: 'Remove',
  max: 4,
}

export const checkout = {
  title: 'Checkout',
  close: 'Close checkout',
  method: 'How do you want it?',
  pickup: { id: 'pickup', label: 'Pickup', hint: 'Ready in 15–20 min' },
  delivery: { id: 'delivery', label: 'Delivery', hint: '35–45 min · +$2.50' },
  deliveryFee: 2.5,
  store: 'Pick up from',
  address: 'Delivery address',
  addressPlaceholder: 'Street, area, landmark',
  name: 'Name',
  phone: 'Phone',
  phonePlaceholder: '080 0000 0000',
  notes: 'Notes for the kitchen',
  notesPlaceholder: 'No onions, extra napkins…',
  optional: 'optional',
  summary: 'Your order',
  subtotal: 'Subtotal',
  fee: 'Delivery',
  total: 'Total',
  pay: 'Pay when you collect or on delivery. No card needed.',
  place: 'Place order',
  placing: 'Sending to the grill…',
  errors: { name: 'Add your name', phone: 'Add a phone number we can reach', address: 'Add a delivery address' },
  done: {
    title: 'Order placed.',
    number: 'Order',
    pickup: (store: string) => `Pick it up at ${store} in about 15–20 minutes.`,
    delivery: 'On its way in about 35–45 minutes.',
    demo: 'Ovenlight is a concept restaurant, so this order was not sent to a real kitchen.',
    again: 'Done',
  },
}

export const locations = {
  eyebrow: 'Find us',
  title: 'Find an Ovenlight near you.',
  items: [
    { name: 'Lekki Phase 1', address: '14 Admiralty Way', hours: 'Daily · 11am – 2am' },
    { name: 'Victoria Island', address: '3 Ozumba Mbadiwe Ave', hours: 'Daily · 11am – 1am' },
    { name: 'Ikeja GRA', address: '22 Isaac John St', hours: 'Daily · 12pm – 12am' },
  ],
}

export const footer = {
  line: 'Ovenlight is a concept restaurant. Checkout is a demo and no real orders are sent.',
  links: ['Instagram', 'Delivery areas', 'Allergens', 'Careers'],
}

export const assets = {
  ingredient: (k: Ingredient) => `/assets/${k}.webp`,
  signature: (id: string) => `/assets/sig-${id}.webp`,
  grill: '/assets/grill.webp',
  splash: { sauce: '/assets/splash-sauce.webp', water: '/assets/splash-water.webp' },
}

export const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
