import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // One HTML entry per page. Each folder becomes its own URL, e.g. /all-products/.
    rolldownOptions: {
      input: {
        main: page('./index.html'),
        allProducts: page('./all-products/index.html'),
        organicProducts: page('./organic-products/index.html'),
      },
    },
  },
})
