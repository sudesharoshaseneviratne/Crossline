// Draws an illustrated image for every product that has no photo yet, and links it in the product JSON.
//
//   npm run art
//
// Products whose `image` is missing, or points into /images/art/, get a fresh SVG in public/images/art/.
// Products with a real photo (`image`, or any brand photo in `photos`) are never drawn, and illustrations
// nothing uses any more are deleted. To choose how a product is drawn, add it to ART below;
// anything not listed falls back to its category's default.
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const ART_DIR = 'public/images/art'
const ART_URL = '/images/art'
const PRODUCT_FILES = ['src/products/all-products.json', 'src/products/organic-products.json']

// ---------------------------------------------------------------------------------------------
// What each product looks like. kind: sack | bowl | plate | cup | jar | bottle | can | pouch | bar
// ---------------------------------------------------------------------------------------------
const ART = {
  // Rice
  'Keeri Samba': { kind: 'sack', color: '#f3eee2', texture: 'grain' },
  'Samba Rice': { kind: 'sack', color: '#f1ebdc', texture: 'grain' },
  'Red Nadu': { kind: 'sack', color: '#a8473a', texture: 'grain' },
  'White Nadu': { kind: 'sack', color: '#f4f0e6', texture: 'grain' },
  'Red Raw Rice': { kind: 'sack', color: '#9b3b2a', texture: 'grain' },
  'Suwandel Rice': { kind: 'sack', color: '#efe8d6', texture: 'grain' },
  'Kalu Heenati Rice': { kind: 'sack', color: '#6e2a22', texture: 'grain' },
  'Pachchaperumal Rice': { kind: 'sack', color: '#8f3a2c', texture: 'grain' },
  'Suduru Samba': { kind: 'sack', color: '#f5f1e6', texture: 'grain' },

  // Flour & grains
  'Red Rice Flour (Roasted)': { kind: 'bowl', color: '#c48a78', texture: 'powder' },
  'White Rice Flour (Roasted)': { kind: 'bowl', color: '#f2ede2', texture: 'powder' },
  'Kurakkan Flour': { kind: 'bowl', color: '#8b5e4b', texture: 'powder' },
  'Atta Flour': { kind: 'sack', color: '#d9c4a2', texture: 'powder' },
  'Ulundu (Black Gram)': { kind: 'bowl', color: '#2e2a2a', texture: 'seed' },
  'Green Gram (Mung Beans)': { kind: 'bowl', color: '#6f8f3a', texture: 'seed' },
  Cowpea: { kind: 'bowl', color: '#e2cfa8', texture: 'bean' },
  'Red Lentils (Mysore Dhal)': { kind: 'bowl', color: '#e07a3f', texture: 'seed', size: 0.75 },
  'Kadala (Chickpeas)': { kind: 'bowl', color: '#cfa86a', texture: 'seed', size: 1.5 },
  'Gram Flour': { kind: 'bowl', color: '#e8c46a', texture: 'powder' },
  'Rulang (Semolina)': { kind: 'bowl', color: '#ecd9a8', texture: 'sand' },
  'Hopper Mix': { kind: 'pouch', color: '#2f6b4a', content: '#f3eee4', texture: 'powder' },

  // Spices
  'Chilli Powder': { kind: 'bowl', color: '#c0261b', texture: 'powder' },
  'Chilli Pieces': { kind: 'bowl', color: '#b3261e', texture: 'chunk' },
  'Roasted Curry Powder': { kind: 'bowl', color: '#5a3a22', texture: 'powder' },
  'Unroasted Curry Powder': { kind: 'bowl', color: '#b47c38', texture: 'powder' },
  'Turmeric Powder': { kind: 'bowl', color: '#e3a21a', texture: 'powder' },
  'Black Pepper': { kind: 'bowl', color: '#2f2a27', texture: 'seed' },
  Cloves: { kind: 'bowl', color: '#5a3325', texture: 'longseed' },
  Cardamom: { kind: 'bowl', color: '#8aa05a', texture: 'longseed', size: 1.5 },
  Goraka: { kind: 'bowl', color: '#3d2b24', texture: 'chunk' },
  Tamarind: { kind: 'bowl', color: '#6b3b22', texture: 'chunk' },
  'Mustard Seeds': { kind: 'bowl', color: '#6e4320', texture: 'seed', size: 0.7 },
  Fenugreek: { kind: 'bowl', color: '#c8973c', texture: 'seed', size: 0.8 },
  'Coriander Seeds': { kind: 'bowl', color: '#b99a5e', texture: 'seed', size: 1.2 },
  'Cumin Seeds': { kind: 'bowl', color: '#8b6b43', texture: 'longseed', size: 0.8 },
  'Fennel Seeds': { kind: 'bowl', color: '#9aa35a', texture: 'longseed', size: 0.9 },
  'Nutmeg & Mace': { kind: 'plate', color: '#7a4b2c', pieces: 'balls' },
  'Dried Curry Leaves': { kind: 'bowl', color: '#4f7a2a', texture: 'leaf' },
  'Rampe (Pandan Leaves)': { kind: 'bowl', color: '#3f7a3a', texture: 'blade' },

  // Dry fish
  'Maldive Fish': { kind: 'bowl', color: '#6b4a32', texture: 'chunk' },
  'Dried Sprats (Haal Masso)': { kind: 'bowl', color: '#c9a77a', texture: 'smallfish' },
  'Katta Dry Fish': { kind: 'plate', color: '#b8956a', pieces: 'fish' },
  'Balaya Dry Fish': { kind: 'plate', color: '#8a6a4a', pieces: 'fish' },
  'Salaya Dry Fish': { kind: 'plate', color: '#c2a07a', pieces: 'fish' },
  'Jaadi (Cured Fish)': { kind: 'jar', color: '#7a4a2a', lid: '#3a3a3a', texture: 'chunk' },
  'Dried Prawns': { kind: 'bowl', color: '#e0855a', texture: 'chunk' },

  // Tea & coffee
  'Ceylon Green Tea': { kind: 'cup', color: '#b5b33f', side: 'leaves' },
  'Sri Lankan Black Tea': { kind: 'cup', color: '#8a3b12', side: 'leaves' },
  'Sri Lankan Coffee': { kind: 'cup', color: '#3a2418', side: 'beans' },
  'Samahan Herbal Drink': { kind: 'cup', color: '#6b3a1f', side: 'leaves' },
  'Coriander Tea (Koththamalli)': { kind: 'cup', color: '#a2702f', side: 'seeds' },

  // Biscuits
  'Cream Crackers': { kind: 'plate', color: '#e3b469', pieces: 'cracker' },
  'Lemon Puff': { kind: 'plate', color: '#f0d27a', cream: '#fff1b8', pieces: 'puff' },
  'Chocolate Puff': { kind: 'plate', color: '#e7c27a', cream: '#6b3a22', pieces: 'puff' },
  'Marie Biscuits': { kind: 'plate', color: '#d9a55b', pieces: 'round' },
  'Milk Short Cake': { kind: 'plate', color: '#f0d9a8', pieces: 'square' },
  'Ginger Biscuits': { kind: 'plate', color: '#b3742f', pieces: 'round', plain: true },
  'Hawaiian Cookies': { kind: 'plate', color: '#c98b3f', pieces: 'cookie' },
  'Cream Biscuits': { kind: 'plate', color: '#7a4a2a', cream: '#f6e7c8', pieces: 'sandwich' },

  // Snacks & sweets
  Mixture: { kind: 'bowl', color: '#c4832e', texture: 'mixture' },
  Murukku: { kind: 'plate', color: '#d4a04a', pieces: 'spiral' },
  'Ceylon Cashew Nuts': { kind: 'bowl', color: '#e9cf9c', texture: 'cashew' },
  'Milk Chocolate': { kind: 'bar', color: '#5a3220', wrapper: '#7a1f2e' },
  'Kalu Dodol': { kind: 'plate', color: '#3a2216', pieces: 'cubes' },
  'Thala Guli (Sesame Sweets)': { kind: 'plate', color: '#c99a5a', pieces: 'balls', speckle: true },
  'Kithul Jaggery (Hakuru)': { kind: 'plate', color: '#7a4a22', pieces: 'domes' },
  'Kithul Treacle': { kind: 'bottle', color: '#5a2a0c', cap: '#c9a24a' },
  'Tipi Tip': { kind: 'bowl', color: '#f0b43a', texture: 'puff' },
  Kokis: { kind: 'plate', color: '#e8b867', pieces: 'flower' },
  'Manioc Chips': { kind: 'bowl', color: '#f0cf7a', texture: 'chip' },
  'Kiri Toffee': { kind: 'plate', color: '#e8cf9a', pieces: 'cubes' },

  // Instant foods
  Noodles: { kind: 'bowl', color: '#f0dca0', texture: 'noodle' },
  'Soya Meat': { kind: 'bowl', color: '#c99a62', texture: 'puff' },
  Papadam: { kind: 'bowl', color: '#f1e3b8', texture: 'disc' },
  'Coconut Milk Powder': { kind: 'pouch', color: '#5a3a22', content: '#fbf8f0', texture: 'powder' },
  'Desiccated Coconut': { kind: 'bowl', color: '#fbf7ee', texture: 'flake' },
  'Kola Kenda Mix': { kind: 'pouch', color: '#3f7a3a', content: '#7f9f45', texture: 'powder' },
  'Canned Polos (Young Jackfruit)': { kind: 'can', color: '#4f7a2a', icon: 'jackfruit' },
  'Canned Mackerel': { kind: 'can', color: '#2a5a8a', icon: 'fish' },

  // Jams, sauces & pickles
  'Woodapple Jam': { kind: 'jar', color: '#5a3018', lid: '#8a1f1f', texture: 'smooth' },
  'Mixed Fruit Jam': { kind: 'jar', color: '#b3261e', lid: '#d4a017', texture: 'smooth' },
  'Tomato Sauce': { kind: 'bottle', color: '#c0261b', cap: '#1f6b3a' },
  'Lime Pickle': { kind: 'jar', color: '#a39a2f', lid: '#2f6b2a', texture: 'chunk' },
  'Seeni Sambol': { kind: 'jar', color: '#6b2a12', lid: '#c0261b', texture: 'chunk' },
  'Coconut Oil': { kind: 'bottle', color: '#f4ecc8', cap: '#2f6b2a' },
  'Table Salt': { kind: 'bowl', color: '#f4f4f2', texture: 'sand' },
  'Malay Pickle': { kind: 'jar', color: '#8a3a1a', lid: '#5a1a2a', texture: 'chunk' },
  'Mango Chutney': { kind: 'jar', color: '#d98a1f', lid: '#8a5a12', texture: 'chunk' },
  'Lunu Miris': { kind: 'jar', color: '#b3261e', lid: '#3a3a3a', texture: 'chunk' },

  // Drinks & dairy
  'Ginger Beer': { kind: 'bottle', color: '#d6a84a', cap: '#c0261b' },
  'Cream Soda': { kind: 'bottle', color: '#f3ecd6', cap: '#2a5a8a' },
  Necto: { kind: 'bottle', color: '#c0263a', cap: '#d4a017' },
  'Orange Barley': { kind: 'bottle', color: '#f0a030', cap: '#2f6b2a' },
  'Faluda Syrup': { kind: 'bottle', color: '#d8456a', cap: '#f4f1ea' },
  'Full Cream Milk Powder': { kind: 'pouch', color: '#2a6fa8', content: '#fbf8f0', texture: 'powder' },
}

const CATEGORY_DEFAULTS = {
  Rice: { kind: 'sack', color: '#f1ebdc', texture: 'grain' },
  'Flour & Grains': { kind: 'bowl', color: '#efe6d2', texture: 'powder' },
  Spices: { kind: 'bowl', color: '#b0552a', texture: 'powder' },
  'Dry Fish': { kind: 'plate', color: '#b8956a', pieces: 'fish' },
  'Tea & Coffee': { kind: 'cup', color: '#8a3b12', side: 'leaves' },
  Biscuits: { kind: 'plate', color: '#d9a55b', pieces: 'round' },
  'Snacks & Sweets': { kind: 'bowl', color: '#c4832e', texture: 'chunk' },
  'Instant Foods': { kind: 'pouch', color: '#8a3a1a', content: '#f1e3b8', texture: 'powder' },
  'Jams, Sauces & Pickles': { kind: 'jar', color: '#b3261e', lid: '#3a3a3a', texture: 'smooth' },
  'Drinks & Dairy': { kind: 'bottle', color: '#d6a84a', cap: '#c0261b' },
}

// Soft backdrop per category: [centre, edge].
const BACKDROPS = {
  Rice: ['#fbf3e1', '#ecd6ad'],
  'Flour & Grains': ['#f9efe6', '#e6cdb9'],
  Spices: ['#fcebe5', '#eec2b6'],
  'Dry Fish': ['#eef5f0', '#c6dacd'],
  'Tea & Coffee': ['#f1f5e8', '#cfdcb6'],
  Biscuits: ['#f8eef1', '#e2c6d0'],
  'Snacks & Sweets': ['#f7f0e6', '#ddc9ae'],
  'Instant Foods': ['#eef2f7', '#c9d3e2'],
  'Jams, Sauces & Pickles': ['#faf0e6', '#e9cdb3'],
  'Drinks & Dairy': ['#edf5f6', '#c4dde2'],
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) =>
  '#' +
  rgb(a)
    .map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0'))
    .join('')
const light = (c, t) => mix(c, '#ffffff', t)
const dark = (c, t) => mix(c, '#000000', t)
const r1 = (n) => Math.round(n * 10) / 10

function seeded(text) {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Random points inside a shape, sorted back to front so nearer pieces overlap farther ones.
function scatter(rand, n, box, inside) {
  const pts = []
  for (let tries = 0; pts.length < n && tries < n * 40; tries++) {
    const x = box.x + rand() * box.w
    const y = box.y + rand() * box.h
    if (inside(x, y)) pts.push([x, y])
  }
  return pts.sort((a, b) => a[1] - b[1])
}

// Vary a colour a little so piles look natural.
const vary = (rand, c, amount = 0.14) => (rand() < 0.5 ? light(c, rand() * amount) : dark(c, rand() * amount))

// ---------------------------------------------------------------------------------------------
// Textures: many small pieces filling a region
// ---------------------------------------------------------------------------------------------
function texture(kind, color, rand, box, inside, size = 1) {
  const deg = () => Math.round(rand() * 360)
  const at = ([x, y], body, rot = deg()) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot})">${body}</g>`
  const area = box.w * box.h
  const count = (density) => Math.round((area / 1000) * density)

  switch (kind) {
    case 'grain':
      return scatter(rand, count(11), box, inside)
        .map((p) => at(p, `<ellipse rx="${r1(4.4 * size)}" ry="${r1(1.9 * size)}" fill="${vary(rand, color, 0.1)}" stroke="${dark(color, 0.18)}" stroke-width="0.5"/>`))
        .join('')
    case 'seed':
      return scatter(rand, count(9 / size), box, inside)
        .map((p) => {
          const r = r1((2.6 + rand() * 1.1) * size)
          return at(p, `<circle r="${r}" fill="${vary(rand, color)}"/><circle cx="${r1(-r / 3)}" cy="${r1(-r / 3)}" r="${r1(r / 3)}" fill="#fff" opacity="0.35"/>`, 0)
        })
        .join('')
    case 'bean':
      return scatter(rand, count(5), box, inside)
        .map((p) => at(p, `<ellipse rx="5.2" ry="3.4" fill="${vary(rand, color, 0.08)}" stroke="${dark(color, 0.2)}" stroke-width="0.5"/><ellipse rx="1.4" ry="1" fill="#2a2222"/>`))
        .join('')
    case 'longseed':
      return scatter(rand, count(9 / size), box, inside)
        .map((p) => at(p, `<ellipse rx="${r1(5 * size)}" ry="${r1(1.7 * size)}" fill="${vary(rand, color)}"/><path d="M${r1(-4 * size)} 0H${r1(4 * size)}" stroke="${dark(color, 0.3)}" stroke-width="0.5"/>`))
        .join('')
    case 'sand':
      return scatter(rand, count(22), box, inside)
        .map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(0.9 + rand() * 0.9)}" fill="${vary(rand, color, 0.22)}"/>`)
        .join('')
    case 'powder':
      return scatter(rand, count(3), box, inside)
        .map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(0.6 + rand() * 0.8)}" fill="${dark(color, 0.25)}" opacity="0.5"/>`)
        .join('')
    case 'chunk':
      return scatter(rand, count(2.6), box, inside)
        .map((p) => {
          const pts = Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2
            const r = 5 + rand() * 4.5
            return `${r1(Math.cos(a) * r)},${r1(Math.sin(a) * r * 0.8)}`
          }).join(' ')
          return at(p, `<polygon points="${pts}" fill="${vary(rand, color, 0.2)}" stroke="${dark(color, 0.25)}" stroke-width="0.6"/>`)
        })
        .join('')
    case 'leaf':
      return scatter(rand, count(1.3), box, inside)
        .map((p) => at(p, `<path d="M0 -13Q7 0 0 13Q-7 0 0 -13Z" fill="${vary(rand, color, 0.2)}" stroke="${dark(color, 0.3)}" stroke-width="0.6"/><path d="M0 -12V12" stroke="${dark(color, 0.35)}" stroke-width="0.6"/>`))
        .join('')
    case 'blade':
      return scatter(rand, count(1), box, inside)
        .map((p) => at(p, `<path d="M0 -26Q5 0 0 26Q-5 0 0 -26Z" fill="${vary(rand, color, 0.2)}" stroke="${dark(color, 0.3)}" stroke-width="0.6"/>`, Math.round(rand() * 120 - 60)))
        .join('')
    case 'flake':
      return scatter(rand, count(12), box, inside)
        .map((p) => at(p, `<rect x="-2.6" y="-0.8" width="5.2" height="1.6" rx="0.8" fill="${vary(rand, color, 0.06)}" stroke="#d9d2c2" stroke-width="0.3"/>`))
        .join('')
    case 'puff':
      return scatter(rand, count(1.7), box, inside)
        .map((p) => {
          const c = vary(rand, color, 0.16)
          return at(p, `<circle cx="-4" r="6" fill="${c}"/><circle cx="4" cy="-1" r="6.5" fill="${c}"/><circle cy="3" r="5.5" fill="${c}"/><circle cx="-2" cy="-3" r="2" fill="#fff" opacity="0.35"/>`)
        })
        .join('')
    case 'chip':
      return scatter(rand, count(1.4), box, inside)
        .map((p) => at(p, `<ellipse rx="11" ry="7" fill="${vary(rand, color, 0.12)}" stroke="${dark(color, 0.22)}" stroke-width="0.8"/><ellipse rx="6" ry="3.5" fill="${light(color, 0.25)}" opacity="0.6"/><circle cx="3" cy="1" r="0.9" fill="#a3301f"/><circle cx="-4" cy="-1" r="0.8" fill="#a3301f"/>`))
        .join('')
    case 'disc':
      return scatter(rand, count(0.55), box, inside)
        .map((p) => at(p, `<ellipse rx="17" ry="12" fill="${vary(rand, color, 0.08)}" stroke="${dark(color, 0.18)}" stroke-width="0.8"/><circle cx="-5" cy="-2" r="1.6" fill="${dark(color, 0.12)}"/><circle cx="6" cy="3" r="1.2" fill="${dark(color, 0.12)}"/><circle cx="2" cy="-5" r="1" fill="${dark(color, 0.12)}"/>`))
        .join('')
    case 'cashew':
      return scatter(rand, count(1.9), box, inside)
        .map((p) => at(p, `<path d="M-8 0A8 8 0 0 1 8 0A5.5 4.5 0 0 0 -8 0Z" fill="${vary(rand, color, 0.12)}" stroke="${dark(color, 0.22)}" stroke-width="0.7"/>`))
        .join('')
    case 'smallfish':
      return scatter(rand, count(1.9), box, inside)
        .map((p) => at(p, `<path d="M-9 0Q-2 -3.5 6 -1L10 -3.5L9 0L10 3.5L6 1Q-2 3.5 -9 0Z" fill="${vary(rand, color, 0.15)}" stroke="${dark(color, 0.3)}" stroke-width="0.5"/><circle cx="-6" cy="-0.5" r="0.7" fill="#2a2222"/>`))
        .join('')
    case 'mixture': {
      const pts = scatter(rand, count(5), box, inside)
      return pts
        .map((p, i) => {
          if (i % 6 === 0) return at(p, `<ellipse rx="4" ry="2.8" fill="${vary(rand, '#c99a5a', 0.1)}"/>`) // peanut
          if (i % 9 === 0) return at(p, `<path d="M0 -5Q3 0 0 5Q-3 0 0 -5Z" fill="#4f7a2a"/>`) // curry leaf
          return at(p, `<rect x="-6" y="-1.3" width="12" height="2.6" rx="1.3" fill="${vary(rand, color, 0.18)}"/>`)
        })
        .join('')
    }
    case 'noodle':
      return Array.from({ length: Math.round(box.h / 3.2) }, (_, i) => {
        const y = box.y + i * 3.2 + rand() * 2
        let d = `M${r1(box.x - 10)} ${r1(y)}`
        for (let x = box.x - 10; x < box.x + box.w + 10; x += 12) {
          d += ` q6 ${r1((rand() - 0.5) * 9)} 12 0`
        }
        return `<path d="${d}" fill="none" stroke="${vary(rand, color, 0.14)}" stroke-width="2.8" stroke-linecap="round"/>`
      }).join('')
    case 'smooth':
    default:
      return ''
  }
}

// ---------------------------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------------------------
const shadow = (cx, cy, rx, ry = 12) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a2a22" opacity="0.14" filter="url(#blur)"/>`

function bowl(spec, rand) {
  const { color, texture: tex = 'powder', size } = spec
  const wood = '#b57a48'
  const mound = 'M92 176A108 62 0 0 1 308 176Z'
  const inside = (x, y) => y <= 178 && ((x - 200) / 108) ** 2 + ((y - 176) / 62) ** 2 <= 1
  return `
  <defs>
    <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="${dark(wood, 0.25)}"/><stop offset="0.45" stop-color="${light(wood, 0.12)}"/><stop offset="1" stop-color="${dark(wood, 0.3)}"/></linearGradient>
    <linearGradient id="mound" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(color, 0.18)}"/><stop offset="1" stop-color="${dark(color, 0.12)}"/></linearGradient>
    <clipPath id="mclip"><path d="${mound}"/></clipPath>
  </defs>
  ${shadow(200, 254, 128)}
  <ellipse cx="200" cy="176" rx="120" ry="22" fill="${dark(wood, 0.45)}"/>
  <path d="${mound}" fill="url(#mound)"/>
  <g clip-path="url(#mclip)">${texture(tex, color, rand, { x: 90, y: 112, w: 220, h: 68 }, inside, size)}</g>
  <path d="M92 176A108 62 0 0 1 308 176" fill="none" stroke="${dark(color, 0.15)}" stroke-width="0.8" opacity="0.5"/>
  <path d="M80 176A120 22 0 0 0 320 176Q318 252 200 254Q82 252 80 176Z" fill="url(#wood)"/>
  <path d="M80 176A120 22 0 0 0 320 176" fill="none" stroke="${light(wood, 0.3)}" stroke-width="3"/>
  <path d="M110 214Q200 236 290 214" fill="none" stroke="${dark(wood, 0.25)}" stroke-width="1.2" opacity="0.5"/>`
}

function sack(spec, rand) {
  const { color, texture: tex = 'grain' } = spec
  const jute = '#c9a36a'
  const mound = 'M128 146A72 40 0 0 1 272 146Z'
  const inside = (x, y) => y <= 148 && ((x - 200) / 72) ** 2 + ((y - 146) / 40) ** 2 <= 1
  const weave =
    Array.from({ length: 15 }, (_, i) => `<path d="M100 ${150 + i * 7.5}H300" stroke="${dark(jute, 0.18)}" stroke-width="0.8" opacity="0.5"/>`).join('') +
    Array.from({ length: 28 }, (_, i) => `<path d="M${106 + i * 7} 140V262" stroke="${light(jute, 0.2)}" stroke-width="0.8" opacity="0.4"/>`).join('')
  const spilled = scatter(rand, 16, { x: 70, y: 244, w: 70, h: 16 }, () => true)
    .map(([x, y]) =>
      tex === 'grain'
        ? `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="4.2" ry="1.9" transform="rotate(${Math.round(rand() * 180)} ${r1(x)} ${r1(y)})" fill="${vary(rand, color, 0.1)}" stroke="${dark(color, 0.18)}" stroke-width="0.5"/>`
        : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1 + rand() * 1.5)}" fill="${color}" opacity="0.8"/>`,
    )
    .join('')
  return `
  <defs>
    <linearGradient id="jute" x1="0" x2="1"><stop offset="0" stop-color="${dark(jute, 0.22)}"/><stop offset="0.5" stop-color="${light(jute, 0.1)}"/><stop offset="1" stop-color="${dark(jute, 0.28)}"/></linearGradient>
    <linearGradient id="mound" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(color, 0.15)}"/><stop offset="1" stop-color="${dark(color, 0.1)}"/></linearGradient>
    <clipPath id="sclip"><path d="M118 254C106 206 110 170 124 146L276 146C290 170 294 206 282 254Q200 266 118 254Z"/></clipPath>
    <clipPath id="mclip"><path d="${mound}"/></clipPath>
  </defs>
  ${shadow(200, 258, 110)}
  <path d="M118 254C106 206 110 170 124 146L276 146C290 170 294 206 282 254Q200 266 118 254Z" fill="url(#jute)"/>
  <g clip-path="url(#sclip)">${weave}</g>
  <ellipse cx="200" cy="146" rx="84" ry="18" fill="${dark(jute, 0.35)}"/>
  <path d="${mound}" fill="url(#mound)"/>
  <g clip-path="url(#mclip)">${texture(tex, color, rand, { x: 126, y: 104, w: 148, h: 46 }, inside)}</g>
  <path d="M116 146A84 18 0 0 0 284 146" fill="none" stroke="${dark(jute, 0.08)}" stroke-width="11" stroke-linecap="round"/>
  <path d="M118 142A84 18 0 0 0 282 142" fill="none" stroke="${light(jute, 0.25)}" stroke-width="2" opacity="0.7"/>
  ${spilled}`
}

// A flat piece seen from above at an angle, given thickness by stacking darker copies.
function piece(x, y, shape, top, side, h = 6, extra = '') {
  const layers = Array.from({ length: h }, (_, i) => `<g transform="translate(${r1(x)} ${r1(y + h - i)}) scale(1 0.55)">${shape(side)}</g>`).join('')
  return `${layers}<g transform="translate(${r1(x)} ${r1(y)}) scale(1 0.55)">${shape(top)}${extra}</g>`
}

function plate(spec, rand) {
  const { color, pieces = 'round', cream } = spec
  const side = dark(color, 0.22)
  const holes = (w, hh, step = 14) => {
    let s = ''
    for (let ix = -w / 2 + step / 2; ix < w / 2; ix += step)
      for (let iy = -hh / 2 + step / 2; iy < hh / 2; iy += step) s += `<circle cx="${r1(ix)}" cy="${r1(iy)}" r="1.8" fill="${dark(color, 0.28)}" opacity="0.7"/>`
    return s
  }
  const roundHoles = (r) =>
    Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2
      return `<circle cx="${r1(Math.cos(a) * r * 0.6)}" cy="${r1(Math.sin(a) * r * 0.6)}" r="1.8" fill="${dark(color, 0.3)}" opacity="0.7"/>`
    }).join('') + `<circle r="1.8" fill="${dark(color, 0.3)}" opacity="0.7"/>`
  const chips = (r) =>
    Array.from({ length: 8 }, () => `<circle cx="${r1((rand() - 0.5) * r * 1.4)}" cy="${r1((rand() - 0.5) * r * 1.4)}" r="${r1(2.5 + rand() * 2)}" fill="#3a2216"/>`).join('')

  const stack = (draw, n, gap) => Array.from({ length: n }, (_, i) => draw(200, 196 - i * gap, i)).join('')
  let body = ''

  switch (pieces) {
    case 'round':
    case 'cookie': {
      const r = 46
      const top = (fill) => `<circle r="${r}" fill="${fill}"/>`
      const deco = pieces === 'cookie' ? chips(r) : spec.plain ? '' : roundHoles(r)
      body = stack((x, y) => piece(x, y, top, color, side, 7, deco), 4, 9) + piece(118, 214, top, color, side, 7, deco) + piece(284, 216, top, color, side, 7, deco)
      break
    }
    case 'sandwich': {
      const r = 42
      const top = (fill) => `<circle r="${r}" fill="${fill}"/>`
      const creamTop = (fill) => `<circle r="${r - 3}" fill="${fill}"/>`
      body = stack((x, y) => piece(x, y + 11, top, color, side, 5) + piece(x, y + 4, creamTop, cream, dark(cream, 0.1), 7) + piece(x, y - 5, top, color, side, 5, `<circle r="${r - 12}" fill="none" stroke="${dark(color, 0.25)}" stroke-width="1.5"/>`), 3, 22)
      body += piece(120, 220, top, color, side, 5) + piece(282, 222, top, color, side, 5)
      break
    }
    case 'cracker':
    case 'square': {
      const w = pieces === 'cracker' ? 96 : 84
      const top = (fill) => `<rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="6" fill="${fill}" transform="rotate(${pieces === 'cracker' ? 8 : -6})"/>`
      const deco = `<g transform="rotate(${pieces === 'cracker' ? 8 : -6})">${holes(w, w, pieces === 'cracker' ? 16 : 20)}</g>`
      body = stack((x, y) => piece(x, y, top, color, side, 6, deco), 4, 8) + piece(124, 218, top, color, side, 6, deco) + piece(280, 222, top, color, side, 6, deco)
      break
    }
    case 'puff': {
      const w = 92
      const hh = 64
      const top = (fill) => `<rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="5" fill="${fill}"/>`
      const creamTop = (fill) => `<rect x="${-w / 2 + 3}" y="${-hh / 2 + 3}" width="${w - 6}" height="${hh - 6}" rx="4" fill="${fill}"/>`
      const flaky = `<path d="M-40 -12H40M-40 0H40M-40 12H40" stroke="${dark(color, 0.12)}" stroke-width="1.2" opacity="0.6"/>`
      body = stack((x, y) => piece(x, y + 11, top, color, side, 5) + piece(x, y + 4, creamTop, cream, dark(cream, 0.1), 7) + piece(x, y - 5, top, color, side, 5, flaky), 3, 22)
      body += piece(126, 222, top, color, side, 5, flaky) + piece(278, 224, top, color, side, 5, flaky)
      break
    }
    case 'cubes': {
      const top = (fill) => `<rect x="-17" y="-17" width="34" height="34" rx="5" fill="${fill}"/>`
      const spots = [[150, 206], [196, 214], [242, 206], [172, 188], [222, 190], [196, 172]]
      body = spots.map(([x, y]) => piece(x + (rand() - 0.5) * 6, y, top, light(color, 0.06), dark(color, 0.3), 14, `<rect x="-12" y="-12" width="10" height="6" rx="3" fill="#fff" opacity="0.18"/>`)).join('')
      break
    }
    case 'balls': {
      const spots = [[160, 206], [200, 212], [240, 206], [180, 190], [222, 190], [200, 172], [140, 218], [260, 218]]
      body = `<defs><radialGradient id="ball" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${light(color, 0.35)}"/><stop offset="1" stop-color="${dark(color, 0.3)}"/></radialGradient></defs>`
      body += spots
        .map(([x, y]) => {
          const speck = spec.speckle
            ? Array.from({ length: 14 }, () => `<ellipse cx="${r1(x + (rand() - 0.5) * 30)}" cy="${r1(y - 20 + (rand() - 0.5) * 30)}" rx="1.6" ry="0.9" fill="#f6ead2" opacity="0.9"/>`).join('')
            : ''
          return `<circle cx="${x}" cy="${y - 20}" r="20" fill="url(#ball)"/>${speck}`
        })
        .join('')
      break
    }
    case 'domes': {
      body = `<defs><radialGradient id="dome" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="${light(color, 0.3)}"/><stop offset="1" stop-color="${dark(color, 0.35)}"/></radialGradient></defs>`
      body += [[150, 214], [250, 214], [200, 202]]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="38" ry="11" fill="${dark(color, 0.4)}"/><path d="M${x - 38} ${y}A38 40 0 0 1 ${x + 38} ${y}A38 11 0 0 1 ${x - 38} ${y}Z" fill="url(#dome)"/>`)
        .join('')
      break
    }
    case 'spiral': {
      const spiral = (fill) => {
        let d = ''
        for (let t = 0; t <= Math.PI * 6; t += 0.25) {
          const r = 6 + t * 2.1
          d += `${d ? 'L' : 'M'}${r1(Math.cos(t) * r)} ${r1(Math.sin(t) * r)}`
        }
        return `<path d="${d}" fill="none" stroke="${fill}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
      }
      body = piece(160, 210, spiral, color, side, 6) + piece(246, 212, spiral, color, side, 6) + piece(204, 186, spiral, light(color, 0.05), side, 6)
      break
    }
    case 'flower': {
      const flower = (fill) =>
        Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return `<circle cx="${r1(Math.cos(a) * 26)}" cy="${r1(Math.sin(a) * 26)}" r="15" fill="${fill}"/>`
        }).join('') + `<circle r="27" fill="${fill}"/>`
      const holesK =
        Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return `<circle cx="${r1(Math.cos(a) * 27)}" cy="${r1(Math.sin(a) * 27)}" r="5.5" fill="${dark(color, 0.35)}"/>`
        }).join('') + `<circle r="8" fill="${dark(color, 0.35)}"/>`
      body = piece(150, 212, flower, color, side, 5, holesK) + piece(252, 214, flower, color, side, 5, holesK) + piece(202, 186, flower, light(color, 0.05), side, 5, holesK)
      break
    }
    case 'fish': {
      const fish = (fill) => `<path d="M-74 0Q-30 -30 44 -10L72 -26L66 0L72 26L44 10Q-30 30 -74 0Z" fill="${fill}"/>`
      const scales =
        Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 14} -14Q${-34 + i * 14} 0 ${-40 + i * 14} 14" fill="none" stroke="${dark(color, 0.3)}" stroke-width="1.4" opacity="0.6"/>`).join('') +
        `<circle cx="-58" cy="-4" r="3" fill="#2a2222"/>` +
        Array.from({ length: 16 }, () => `<circle cx="${r1((rand() - 0.5) * 100)}" cy="${r1((rand() - 0.5) * 24)}" r="1.1" fill="#fff" opacity="0.7"/>`).join('')
      body =
        `<g transform="rotate(-8 200 200)">${piece(196, 222, fish, dark(color, 0.05), dark(color, 0.3), 5, scales)}</g>` +
        `<g transform="rotate(6 200 200)">${piece(206, 194, fish, color, dark(color, 0.3), 5, scales)}</g>`
      break
    }
  }

  return `
  ${shadow(200, 240, 150, 16)}
  <ellipse cx="200" cy="226" rx="150" ry="34" fill="#ffffff"/>
  <ellipse cx="200" cy="226" rx="150" ry="34" fill="none" stroke="#e4ded4" stroke-width="2"/>
  <ellipse cx="200" cy="228" rx="112" ry="23" fill="#f6f3ee"/>
  ${body}`
}

function cup(spec, rand) {
  const { color, side = 'leaves' } = spec
  let extras = ''
  if (side === 'leaves') {
    extras = [[92, 236, -30], [116, 246, 20], [300, 240, 40]]
      .map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -18Q11 0 0 18Q-11 0 0 -18Z" fill="${vary(rand, '#4f7a2a', 0.15)}"/><path d="M0 -16V16" stroke="#2f4f1a" stroke-width="0.8"/></g>`)
      .join('')
  } else if (side === 'beans') {
    extras = scatter(rand, 9, { x: 70, y: 232, w: 70, h: 22 }, () => true)
      .map(([x, y]) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rand() * 180)})"><ellipse rx="8" ry="5.5" fill="${vary(rand, '#4a2c1a', 0.1)}"/><path d="M-6 0Q0 -2 6 0" stroke="#2a180e" stroke-width="1.2" fill="none"/></g>`)
      .join('')
  } else if (side === 'seeds') {
    extras = scatter(rand, 22, { x: 76, y: 236, w: 60, h: 18 }, () => true)
      .map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="3" fill="${vary(rand, '#b99a5e')}"/>`)
      .join('')
  }
  return `
  <defs>
    <linearGradient id="china" x1="0" x2="1"><stop offset="0" stop-color="#e9e4dc"/><stop offset="0.45" stop-color="#ffffff"/><stop offset="1" stop-color="#dcd5ca"/></linearGradient>
    <radialGradient id="tea" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${light(color, 0.2)}"/><stop offset="1" stop-color="${dark(color, 0.15)}"/></radialGradient>
  </defs>
  ${shadow(200, 250, 120, 14)}
  <ellipse cx="200" cy="238" rx="112" ry="22" fill="#ffffff" stroke="#e4ded4" stroke-width="2"/>
  <ellipse cx="200" cy="236" rx="70" ry="12" fill="#efeae2"/>
  <path d="M266 162C300 160 304 202 262 206" fill="none" stroke="url(#china)" stroke-width="11" stroke-linecap="round"/>
  <path d="M136 150L146 214Q152 238 200 240Q248 238 254 214L264 150Z" fill="url(#china)"/>
  <ellipse cx="200" cy="150" rx="64" ry="15" fill="#f4f0ea" stroke="#e4ded4" stroke-width="1.5"/>
  <ellipse cx="200" cy="152" rx="57" ry="11" fill="url(#tea)"/>
  <ellipse cx="188" cy="149" rx="18" ry="3" fill="#fff" opacity="0.3"/>
  <path d="M182 128c-8-10 8-16 0-28M202 124c-8-10 8-16 0-30M222 128c-8-10 8-16 0-28" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  ${extras}`
}

function jar(spec, rand) {
  const { color, lid = '#3a3a3a', texture: tex = 'smooth' } = spec
  const inside = (x, y) => x > 142 && x < 258 && y > 128 && y < 244
  return `
  <defs>
    <linearGradient id="fill" x1="0" x2="1"><stop offset="0" stop-color="${dark(color, 0.2)}"/><stop offset="0.5" stop-color="${light(color, 0.1)}"/><stop offset="1" stop-color="${dark(color, 0.25)}"/></linearGradient>
    <linearGradient id="lid" x1="0" x2="1"><stop offset="0" stop-color="${dark(lid, 0.25)}"/><stop offset="0.5" stop-color="${light(lid, 0.2)}"/><stop offset="1" stop-color="${dark(lid, 0.3)}"/></linearGradient>
    <clipPath id="jclip"><rect x="138" y="110" width="124" height="142" rx="22"/></clipPath>
  </defs>
  ${shadow(200, 256, 82)}
  <rect x="138" y="110" width="124" height="142" rx="22" fill="#ffffff" opacity="0.45"/>
  <g clip-path="url(#jclip)">
    <rect x="138" y="124" width="124" height="128" fill="url(#fill)"/>
    ${texture(tex, color, rand, { x: 138, y: 124, w: 124, h: 128 }, inside)}
  </g>
  <rect x="138" y="160" width="124" height="54" fill="#f7f1e3"/>
  <rect x="138" y="166" width="124" height="2" fill="${lid}" opacity="0.6"/>
  <rect x="138" y="206" width="124" height="2" fill="${lid}" opacity="0.6"/>
  <circle cx="200" cy="187" r="12" fill="${color}" opacity="0.85"/>
  <rect x="138" y="110" width="124" height="142" rx="22" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8"/>
  <rect x="150" y="118" width="10" height="122" rx="5" fill="#ffffff" opacity="0.35"/>
  <rect x="132" y="84" width="136" height="32" rx="7" fill="url(#lid)"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${140 + i * 11} 88V112" stroke="${dark(lid, 0.3)}" stroke-width="1.2" opacity="0.6"/>`).join('')}`
}

function bottle(spec) {
  const { color, cap = '#c0261b' } = spec
  const shape = 'M180 70H220V100Q258 118 258 158V240Q258 254 244 254H156Q142 254 142 240V158Q142 118 180 100Z'
  return `
  <defs>
    <linearGradient id="liquid" x1="0" x2="1"><stop offset="0" stop-color="${dark(color, 0.2)}"/><stop offset="0.45" stop-color="${light(color, 0.15)}"/><stop offset="1" stop-color="${dark(color, 0.28)}"/></linearGradient>
    <clipPath id="bclip"><path d="${shape}"/></clipPath>
  </defs>
  ${shadow(200, 258, 74)}
  <path d="${shape}" fill="#ffffff" opacity="0.5"/>
  <g clip-path="url(#bclip)"><rect x="140" y="112" width="120" height="146" fill="url(#liquid)"/></g>
  <rect x="142" y="166" width="116" height="50" fill="#f7f1e3"/>
  <rect x="142" y="172" width="116" height="2" fill="${cap}" opacity="0.7"/>
  <rect x="142" y="208" width="116" height="2" fill="${cap}" opacity="0.7"/>
  <circle cx="200" cy="190" r="11" fill="${color}"/>
  <path d="${shape}" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8"/>
  <path d="M156 132Q156 120 166 114V240" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.35"/>
  <rect x="174" y="54" width="52" height="20" rx="4" fill="${cap}"/>
  <rect x="174" y="54" width="52" height="6" rx="3" fill="#ffffff" opacity="0.25"/>`
}

function can(spec, rand) {
  const { color, icon = 'fish' } = spec
  const art =
    icon === 'fish'
      ? `<path d="M168 190Q186 172 222 184L238 174L234 190L238 206L222 196Q186 208 168 190Z" fill="#f4f1ea"/><circle cx="178" cy="188" r="2" fill="${color}"/>`
      : `<ellipse cx="200" cy="190" rx="28" ry="22" fill="#c9b04a"/>` +
        Array.from({ length: 14 }, () => `<circle cx="${r1(178 + rand() * 44)}" cy="${r1(174 + rand() * 32)}" r="2" fill="#8a7a2a"/>`).join('') +
        `<path d="M200 168Q206 160 214 162" stroke="#4f7a2a" stroke-width="3" fill="none"/>`
  return `
  <defs>
    <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#a9aeb5"/><stop offset="0.45" stop-color="#f1f3f5"/><stop offset="1" stop-color="#9aa0a8"/></linearGradient>
    <linearGradient id="label" x1="0" x2="1"><stop offset="0" stop-color="${dark(color, 0.25)}"/><stop offset="0.45" stop-color="${light(color, 0.12)}"/><stop offset="1" stop-color="${dark(color, 0.3)}"/></linearGradient>
  </defs>
  ${shadow(200, 252, 84)}
  <path d="M138 116V236A62 15 0 0 0 262 236V116Z" fill="url(#metal)"/>
  <rect x="138" y="134" width="124" height="96" fill="url(#label)"/>
  <rect x="138" y="140" width="124" height="3" fill="#ffffff" opacity="0.5"/>
  <rect x="138" y="221" width="124" height="3" fill="#ffffff" opacity="0.5"/>
  ${art}
  <ellipse cx="200" cy="116" rx="62" ry="15" fill="#d9dde2" stroke="#a9aeb5" stroke-width="2"/>
  <ellipse cx="200" cy="116" rx="50" ry="11" fill="none" stroke="#b5bac1" stroke-width="2"/>
  <ellipse cx="216" cy="114" rx="10" ry="3" fill="#a9aeb5"/>`
}

function pouch(spec, rand) {
  const { color, content = '#f3eee4', texture: tex = 'powder' } = spec
  const shape = 'M142 76H258L266 236Q266 252 250 252H150Q134 252 134 236Z'
  const inside = (x, y) => ((x - 200) / 42) ** 2 + ((y - 176) / 44) ** 2 <= 1
  return `
  <defs>
    <linearGradient id="foil" x1="0" x2="1"><stop offset="0" stop-color="${dark(color, 0.25)}"/><stop offset="0.45" stop-color="${light(color, 0.15)}"/><stop offset="1" stop-color="${dark(color, 0.3)}"/></linearGradient>
    <clipPath id="wclip"><ellipse cx="200" cy="176" rx="42" ry="44"/></clipPath>
  </defs>
  ${shadow(200, 256, 82)}
  <path d="${shape}" fill="url(#foil)"/>
  <rect x="142" y="76" width="116" height="18" fill="${dark(color, 0.2)}"/>
  ${Array.from({ length: 19 }, (_, i) => `<path d="M${144 + i * 6} 78V92" stroke="${light(color, 0.2)}" stroke-width="1" opacity="0.5"/>`).join('')}
  <path d="M146 102H254" stroke="${light(color, 0.3)}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>
  <ellipse cx="200" cy="176" rx="46" ry="48" fill="#ffffff" opacity="0.9"/>
  <g clip-path="url(#wclip)"><rect x="150" y="128" width="100" height="100" fill="${content}"/>${texture(tex, content, rand, { x: 156, y: 130, w: 88, h: 92 }, inside)}</g>
  <ellipse cx="200" cy="176" rx="42" ry="44" fill="none" stroke="${dark(color, 0.2)}" stroke-width="1.5"/>
  <rect x="160" y="230" width="80" height="6" rx="3" fill="#ffffff" opacity="0.4"/>
  <path d="M150 110Q148 170 146 236" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.18"/>`
}

function bar(spec) {
  const { color, wrapper = '#7a1f2e' } = spec
  const squares = []
  for (let ix = 0; ix < 3; ix++)
    for (let iy = 0; iy < 3; iy++) {
      const x = 206 + ix * 30
      const y = 132 + iy * 30
      squares.push(
        `<rect x="${x}" y="${y}" width="26" height="26" rx="3" fill="${color}"/><path d="M${x + 3} ${y + 23}V${y + 3}H${x + 23}" stroke="${light(color, 0.25)}" stroke-width="2" fill="none"/><path d="M${x + 23} ${y + 3}V${y + 23}H${x + 3}" stroke="${dark(color, 0.3)}" stroke-width="2" fill="none"/>`,
      )
    }
  return `
  <defs>
    <linearGradient id="wrap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(wrapper, 0.15)}"/><stop offset="1" stop-color="${dark(wrapper, 0.25)}"/></linearGradient>
  </defs>
  ${shadow(200, 240, 130, 14)}
  <g transform="rotate(-8 200 180)">
    <rect x="96" y="126" width="208" height="102" rx="6" fill="${dark(color, 0.35)}"/>
    ${squares.join('')}
    <path d="M96 126H200L206 140L198 154L206 168L198 182L206 196L198 210L204 228H96Z" fill="#d9dde2"/>
    <path d="M96 126H192L198 140L190 154L198 168L190 182L198 196L190 210L196 228H96Z" fill="url(#wrap)"/>
    <rect x="96" y="160" width="96" height="34" fill="#f7f1e3" opacity="0.9"/>
    <circle cx="144" cy="177" r="9" fill="${color}"/>
  </g>`
}

const SCENES = { bowl, sack, plate, cup, jar, bottle, can, pouch, bar }

// How much to enlarge each scene, and the height it grows from, so the subject fills the frame.
const ZOOM = {
  bowl: [1.22, 186],
  sack: [1.28, 196],
  plate: [1.18, 206],
  cup: [1.22, 186],
  jar: [1.3, 176],
  bottle: [1.17, 160],
  can: [1.35, 180],
  pouch: [1.25, 166],
  bar: [1.22, 180],
}

function svgFor(product, spec) {
  const rand = seeded(product.name)
  const [centre, edge] = BACKDROPS[product.category] ?? ['#f6f3ee', '#e2dccf']
  const kind = SCENES[spec.kind] ? spec.kind : 'bowl'
  const [zoom, cy] = ZOOM[kind]
  const scene = `<g transform="translate(200 ${cy}) scale(${zoom}) translate(-200 -${cy})">${SCENES[kind](spec, rand)}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300" role="img" aria-label="${product.name.replace(/&/g, '&amp;')}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${centre}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
    <filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  ${scene}
</svg>
`
}

// ---------------------------------------------------------------------------------------------
// Product files: same layout as the hand-edited JSON (one product per block, brands on one line)
// ---------------------------------------------------------------------------------------------
const KEYS = ['name', 'category', 'weight', 'image', 'text', 'brands', 'photos']
const value = (v) =>
  Array.isArray(v)
    ? `[${v.map((b) => JSON.stringify(b)).join(', ')}]`
    : v && typeof v === 'object'
      ? `{\n${Object.entries(v).map(([k, x]) => `      ${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(',\n')}\n    }`
      : JSON.stringify(v)
const block = (p) => {
  const keys = [...KEYS, ...Object.keys(p).filter((k) => !KEYS.includes(k))]
  return (
    '  {\n' +
    keys
      .filter((k) => p[k] !== undefined)
      .map((k) => `    ${JSON.stringify(k)}: ${value(p[k])}`)
      .join(',\n') +
    '\n  }'
  )
}

mkdirSync(new URL(ART_DIR + '/', root), { recursive: true })
let drawn = 0
let kept = 0
const inUse = new Set()

for (const file of PRODUCT_FILES) {
  const url = new URL(file, root)
  const products = JSON.parse(readFileSync(url, 'utf8'))
  for (const product of products) {
    const hasBrandPhoto = product.photos && Object.values(product.photos).some(Boolean)
    if (hasBrandPhoto || (product.image && !product.image.startsWith(ART_URL + '/'))) {
      // A real photo wins: drop any illustration the product used before.
      if (product.image?.startsWith(ART_URL + '/')) delete product.image
      kept++
      continue
    }
    const spec = ART[product.name] ?? CATEGORY_DEFAULTS[product.category] ?? { kind: 'pouch', color: '#8a6a4a' }
    if (!ART[product.name]) console.log(`  using the ${product.category} default for "${product.name}"`)
    const name = `${slug(product.name)}.svg`
    writeFileSync(new URL(`${ART_DIR}/${name}`, root), svgFor(product, spec))
    product.image = `${ART_URL}/${name}`
    inUse.add(name)
    drawn++
  }
  writeFileSync(url, `[\n${products.map(block).join(',\n')}\n]\n`)
}

// Delete illustrations no product uses any more (for example, ones replaced by a real photo).
const stale = readdirSync(new URL(ART_DIR + '/', root)).filter((f) => f.endsWith('.svg') && !inUse.has(f))
stale.forEach((f) => unlinkSync(new URL(`${ART_DIR}/${f}`, root)))

console.log(
  `Drew ${drawn} illustrations into ${ART_DIR}/, kept ${kept} products with real photos` +
    (stale.length ? `, and removed ${stale.length} unused illustrations.` : '.'),
)
