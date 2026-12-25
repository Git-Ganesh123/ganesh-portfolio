import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Absolute address for link previews (og:image needs a full URL) and the canonical link.
process.env.VITE_SITE_URL = process.env.SITE_URL || 'https://ganeshbhat.dev/'

// Count visits on the live site only. Vercel serves it from more than one
// address, so go by the kind of build, not by host.
process.env.VITE_COUNT_VISITS =
  (process.env.VERCEL && process.env.VERCEL_ENV !== 'preview') || process.env.GITHUB_ACTIONS ? 'yes' : ''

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
