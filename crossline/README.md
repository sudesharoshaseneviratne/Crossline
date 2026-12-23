# Crossline

## Updating products

All products are in the [src/products/](src/products/) folder. You don't need to change any code.

| File | Shows on |
| --- | --- |
| [home.json](src/products/home.json) | Home page: the product grid (`products`) and the Crossline Range cards (`range`) |
| [all-products.json](src/products/all-products.json) | The All Products page, `/all-products/` |
| [organic-products.json](src/products/organic-products.json) | The Organic Products page, `/organic-products/` |
| [brands.json](src/products/brands.json) | Every brand: its logo, and the brands strip on the home page |

The same product can be listed in more than one file.

### Brands

List each item once, even when several brands sell it. Put the brands it comes in under `brands`, using the brand
`id` from `brands.json`. The product card shows an "Available brands" strip with each brand's logo.

```json
{ "name": "Keeri Samba", "category": "Rice", "image": "/images/product-keeri-samba.png", "brands": ["araliya", "nipuna"] }
```

To add a new brand, add it to `brands.json` with a short lowercase `id`. `logo` is optional: a brand without one shows
its name on product cards instead, and stays off the home page brands strip until it has a logo. Logos are 138 × 87 px
images in `public/images/`.

```json
{ "id": "nipuna", "name": "Nipuna", "logo": "/images/brand-nipuna.png" }
```

1. Put the product image in `public/images/`, for example `public/images/product-red-raw-rice.png`.
2. Add an entry to the right file.

   **`all-products.json`** and **`organic-products.json`**: only `name` and `category` are required. The filter
   sidebar builds its Category and Brand lists from these files, so a new category or brand appears there by itself.
   Leave out `image` and run `npm run art` to give it an illustration until you have a photo (see Product images
   below). Cards show two lines of `text`, so keep it short.

   ```json
   {
     "name": "Red Raw Rice",
     "category": "Rice",
     "weight": "Net 5kg",
     "image": "/images/product-red-raw-rice.png",
     "text": "Short description shown under the product.",
     "brands": ["araliya", "nipuna"]
   }
   ```

   **`home.json` → `products`**: the "Wholesale Sri Lankan groceries" grid

   ```json
   { "name": "Red Raw Rice", "image": "/images/product-red-raw-rice.png" }
   ```

   **`home.json` → `range`**: "The Crossline Range" cards

   ```json
   {
     "name": "Ceylon Black Pepper",
     "weight": "Net 200g",
     "image": "/images/range-black-pepper.png",
     "text": "Short description shown under the product."
   }
   ```

3. Put a comma between entries, but not after the last one. The image path starts with `/images/` and does not include `public`.
4. Run `npm run build` to check the file. A broken JSON file or a missing field makes the build fail.

Products appear on the site in the order they are listed.

### Product images

**Brand pack photos.** Put each pack photo in a folder for its brand under `public/`, for example
`public/Wijaya Products/Spices/chilli-powder.webp`. Then list it under `photos`, keyed by brand id. One product can have a
photo from each brand: the card shows one, and shoppers tap a brand logo to see that brand's pack. If someone filters by
a brand, cards open on that brand's pack.

```json
{
  "name": "Chilli Powder",
  "category": "Spices",
  "brands": ["freelan", "wijaya"],
  "photos": {
    "freelan": "/Matara Freelan/Spices/Chilli-Powder1.png",
    "wijaya": "/Wijaya Products/Spices/chilli-powder.webp"
  }
}
```

Paths start with `/` and leave out `public`. Pack shots are shown whole on a white background, so any shape works.

**Illustrations.** Products without a photo get a drawn illustration (a sack of rice, a bowl of spice, a jar, a biscuit stack and so on)
from `public/images/art/`. After adding products, run:

```sh
npm run art
```

It draws an illustration for every product in `all-products.json` and `organic-products.json` whose `image` is empty or
points into `/images/art/`, and fills in the `image` path for you. Products with a real photo (in `image` or `photos`)
are never drawn. When you add brand photos to a product, running it again removes the illustration it no longer needs.

To choose how a new product is drawn (container, colour, texture), add a line for it to `ART` in
[scripts/product-art.mjs](scripts/product-art.mjs). Without one it uses its category's default.

To use a real photo instead, put it in `public/images/` and set `image` to it, for example
`"image": "/images/product-red-raw-rice.png"`. Use 4:3 photos (such as 800 × 600) so cards line up.

## Pages

Each page has its own folder with an `index.html`: the home page is the root [index.html](index.html), then
[all-products/](all-products/) and [organic-products/](organic-products/). The navbar links are in `NAV_LINKS` in
[src/data.ts](src/data.ts).

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
