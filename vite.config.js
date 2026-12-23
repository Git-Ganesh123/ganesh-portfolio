import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Absolute address used only for link previews (og:image needs a full URL).
// When a custom domain is ready, set SITE_URL in the build or change the Pages default here.
const PAGES_URL = 'https://git-ganesh123.github.io/ganesh-portfolio/'
const VERCEL_URL = 'https://ganeshdeveloperportfolio.vercel.app/'

process.env.VITE_SITE_URL =
  process.env.SITE_URL || (process.env.VERCEL ? VERCEL_URL : PAGES_URL)

export default defineConfig({
  // Relative asset paths: the same build works under /ganesh-portfolio/ on
  // GitHub Pages, at the root of a custom domain, and on Vercel.
  base: './',
  plugins: [react()],
  build: {
    // three.js is its own chunk, loaded only for the cube landing.
    chunkSizeWarningLimit: 650,
  },
})
