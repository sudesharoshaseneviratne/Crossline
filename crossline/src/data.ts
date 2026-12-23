// Products live in the products/ folder. Edit those JSON files to add, remove or change products.
import allProducts from './products/all-products.json'
import brands from './products/brands.json'
import catalog from './products/home.json'
import organicProducts from './products/organic-products.json'

// `id` is a section id on the home page, or the page name for links to other pages.
export const NAV_LINKS = [
  { id: 'all-products', label: 'Products', href: '/all-products/' },
  { id: 'organic-products', label: 'Organic', href: '/organic-products/' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
] as const

// Bottom app bar on phones. `id` works the same way as in NAV_LINKS; 'top' is the home page hero.
export const APP_BAR_LINKS = [
  { id: 'top', label: 'Home', href: '/#top', icon: 'home' },
  { id: 'all-products', label: 'Products', href: '/all-products/', icon: 'grid' },
  { id: 'organic-products', label: 'Organic', href: '/organic-products/', icon: 'leaf' },
  { id: 'contact', label: 'Quote', href: '/#contact', icon: 'message' },
] as const

export type Page = 'home' | 'all-products' | 'organic-products'

export const TOPBAR_ITEMS = [
  { icon: 'star', label: 'From Sri Lanka' },
  { icon: 'leaf', label: 'Ceylon Spices' },
  { icon: 'basket', label: 'Authentic Sri Lankan Groceries' },
  { icon: 'ship', label: 'Sea & Air Freight' },
  { icon: 'badgeCheck', label: 'For Homes & Shops' },
] as const

export const HERO_STATS = [
  { icon: 'badgeCheck', title: '5+ years', text: 'Exporting direct from Sri Lanka' },
  { icon: 'plane', title: 'Sea & Air', text: 'LCL, FCL & Scheduled Air Cargo' },
  { icon: 'archive', title: '1 Consolidated', text: 'Shipment for spices, dry fish & brands' },
] as const

export type Product = { name: string; image: string }
export const PRODUCTS: Product[] = catalog.products

// Brands live in products/brands.json. Products refer to a brand by its `id`.
export type Brand = { id: string; name: string; logo?: string }
export const BRANDS: Brand[] = brands

const brandsById = new Map(BRANDS.map((b) => [b.id, b]))

/** Looks up a brand id from a product file. Unknown ids show as plain text. */
export function getBrand(id: string): Brand {
  const brand = brandsById.get(id)
  if (!brand && import.meta.env.DEV) console.warn(`Unknown brand "${id}". Add it to src/products/brands.json.`)
  return brand ?? { id, name: id }
}

export type RangeItem = { name: string; weight: string; image: string; text: string }
export const RANGE: RangeItem[] = catalog.range

/** One item, with every brand it is available in (brand ids from brands.json). */
export type CatalogItem = {
  name: string
  category: string
  image?: string
  weight?: string
  text?: string
  brands?: string[]
  /** A pack photo per brand id. The card shows one and lets shoppers switch between brands. */
  photos?: Partial<Record<string, string>>
  /** `"hidden": true` takes a product off the site without deleting it (JSON has no comments). */
  hidden?: boolean
  /** Brand photos parked off the site, e.g. AI mock-ups waiting for a real pack shot. Move one back into `photos` to show it. */
  hiddenPhotos?: Partial<Record<string, string>>
}
const visible = (items: CatalogItem[]) => items.filter((item) => !item.hidden)
export const ALL_PRODUCTS: CatalogItem[] = visible(allProducts)
export const ORGANIC_PRODUCTS: CatalogItem[] = visible(organicProducts)

export const GATEWAYS = [
  {
    region: 'UK & Europe',
    cities: 'London, Paris, Milan, Oslo',
    badge: 'Felixstowe',
    left: 'Direct LCL/FCL',
    right: 'Rotterdam',
    mark: 'EU',
    flag: '/images/flag-uk.png',
  },
  {
    region: 'Australia & NZ',
    cities: 'Melbourne, Sydney, Auckland',
    badge: 'DAFF / MPI',
    left: 'Biosecurity Clear',
    right: 'Weekly',
    mark: 'AU',
    flag: '/images/flag-au.png',
  },
  {
    region: 'Middle East & Gulf',
    cities: 'Dubai, Doha, Riyadh, Kuwait',
    badge: 'Fast 5-8d',
    left: 'Daily Cargo',
    right: 'Sea/Air',
    mark: 'ME',
    flag: '/images/flag-me.png',
  },
  {
    region: 'Asia & N. America',
    cities: 'Toronto, NY, CA, Tokyo',
    badge: 'FDA Cleared',
    left: 'FDA Prior Notice',
    right: 'Direct',
    mark: 'NA',
    flag: '/images/flag-jp.png',
  },
]

export const SHIPPING_MODES = {
  sea: {
    label: 'Sea Freight',
    emoji: '🚢',
    tag: 'Lowest cost per kilo',
    port: 'Port of Colombo (CMB)',
    text: 'The most economical solution for staple grains, heavy flours, canned goods, and scheduled bulk replenishment.',
    rows: [
      ['Capacity / Cons', 'LCL from ~1 CBM / 20ft & 40ft FCL'],
      ['Transit Duration', '2 to 6 weeks (by corridor)'],
      ['Ideal Products', 'Rice, Spices, Canned & Dry'],
    ],
  },
  air: {
    label: 'Air Freight',
    emoji: '✈️',
    tag: 'Fastest to shelf',
    port: 'Bandaranaike Intl. (BIA)',
    text: 'Scheduled air cargo for urgent restocks, trial consignments, premium teas and short shelf-life products.',
    rows: [
      ['Capacity / Cons', 'From 45 kg / Pallet loads'],
      ['Transit Duration', '3 to 8 days (by corridor)'],
      ['Ideal Products', 'Tea, Spices, Dry Fish, Samples'],
    ],
  },
} as const

export const SHIPPING_PHOTOS = [
  { src: '/images/ship-port.png', alt: 'Container terminal at the Port of Colombo' },
  { src: '/images/ship-pallet.png', alt: 'Strapped export cartons on a pallet' },
  { src: '/images/ship-cartons.png', alt: 'Export cartons staged for consolidation' },
  { src: '/images/ship-airport.png', alt: 'Bandaranaike International Airport' },
  { src: '/images/ship-wrapped.png', alt: 'Shrink-wrapped pallets ready for dispatch' },
  { src: '/images/ship-truck.png', alt: 'Cartons loaded onto a delivery truck' },
]

export const TRUST_POINTS = [
  {
    icon: 'shield',
    title: '5+ years export tenure',
    text: 'We know the local paperwork, customs tariffs and biosecurity rules in every major destination country.',
  },
  {
    icon: 'infinity',
    title: 'One order, one shipment',
    text: 'Spices, dry fish, tea and branded groceries from different processors consolidated into a single manifest.',
  },
  {
    icon: 'award',
    title: 'Authentic Ceylon taste',
    text: 'Procured directly from Sri Lankan plantations and processors—never re-exported or diluted through middle ports.',
  },
  {
    icon: 'sliders',
    title: 'Flexible order volume',
    text: 'Order for your family, start a trial consignment for your shop, or move up to regular shared and full container loads.',
  },
] as const

export const FAQS = [
  {
    q: 'Can I order for my family, not a shop?',
    a: 'Yes. Many of our customers are Sri Lankans living abroad who order for their own kitchens. Tell us what you would like and where you live, and we will quote the best way to send it.',
  },
  {
    q: 'Is there a minimum order?',
    a: 'For shops, trial orders start from around 100 kg by air or about 1 CBM in a shared sea container (LCL). You can mix spices, dry fish, rice and branded goods to reach it. For home orders, tell us what you need and we will advise the most economical way to ship it.',
  },
  {
    q: 'Which countries do you ship to?',
    a: 'We regularly ship to the UK and Europe, Australia and New Zealand, the Middle East and Gulf, Canada, the USA and Japan. Ask us about any other destination.',
  },
  {
    q: 'Can you send the brands I already buy?',
    a: 'Yes. We source leading Sri Lankan brands such as Araliya, Wijaya, Freelan, Munchee, Maliban, Dilmah and Raigam and consolidate them with our own Crossline range.',
  },
  {
    q: 'What export documents do you provide?',
    a: 'Commercial invoice, packing list, certificate of origin, phytosanitary and health certificates where required, plus the bill of lading or air waybill for your shipment.',
  },
  {
    q: 'Do you offer organic products?',
    a: 'Yes. Our organic range is grown with cow dung, compost and other natural fertilisers, with no chemical fertilisers or pesticides. Tell us your market and we will confirm the paperwork it needs.',
  },
  {
    q: 'How do I pay?',
    a: 'New shop customers usually pay by bank transfer (T/T) with a deposit on order and the balance before shipping. Letters of credit are available for larger, regular orders.',
  },
]

// Quick quote: the choices shoppers tap instead of filling in a form.
// Products are the catalogue's own categories, so new categories show up here by themselves.
export const QUOTE_PRODUCTS = [...new Set(ALL_PRODUCTS.map((p) => p.category)), 'Organic Range']

export const QUOTE_DESTINATIONS = [
  'UK & Europe',
  'Australia & New Zealand',
  'Middle East & Gulf',
  'Canada & USA',
  'Japan & Asia',
  'Somewhere else',
]

// Who the order is for. Families abroad and overseas shops both order from the site.
export const QUOTE_AUDIENCES = [
  { id: 'home', label: 'My home', detail: 'For me and my family' },
  { id: 'shop', label: 'My shop', detail: 'To sell in my shop or business' },
] as const
export type Audience = (typeof QUOTE_AUDIENCES)[number]['id']

// Order sizes depend on who the order is for.
export const QUOTE_VOLUMES: Record<Audience, { label: string; detail: string }[]> = {
  home: [
    { label: 'A few packs', detail: 'Up to 10 kg' },
    { label: 'A big box', detail: '10 – 30 kg' },
    { label: 'Large family order', detail: '30 kg +' },
  ],
  shop: [
    { label: 'Trial order', detail: '100 – 500 kg' },
    { label: 'Small shop', detail: '500 kg – 2 tonnes' },
    { label: 'Distributor', detail: '2 – 10 tonnes' },
    { label: 'Full container', detail: '10+ tonnes' },
  ],
}

export const QUOTE_SHIPPING = [
  { label: 'Sea freight', detail: 'Lowest cost' },
  { label: 'Air freight', detail: 'Fastest' },
  { label: 'Not sure', detail: 'Advise me' },
]

export const CONTACT = {
  phone: '+94 (11) 244 8920',
  phoneHref: 'tel:+94112448920',
  whatsappHref: 'https://wa.me/94112448920',
  // Number and opening message for the floating WhatsApp chat button (digits only, with country code).
  whatsappChatNumber: '94718824111',
  whatsappChatMessage: "Hi! I'm interested in your products. Can you help me?",
  email: 'procurements@crosslineceylon.com',
  address: ['Crossline Export Terminal', 'Marine Drive Logistics Corridor', 'Colombo 01, Sri Lanka'],
}
