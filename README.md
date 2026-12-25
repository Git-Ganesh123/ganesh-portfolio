# Ganesh's portfolio

React and Vite. The landing page is a three.js Rubik's cube, two or three moves from solved. "Too easy" swaps in a full scramble.

```
npm install
npm run dev
```

- Projects, jobs, art and skills live in `src/data.js`.
- Company logos go in `src/assets/logos/`, named after the job id (`novicate.png`, `phoenixdx.svg`). Without one, the site shows initials.
- Each page is a gallery with its own way of revealing the work (`src/gallery/`): canvases to unroll, sketches to paint, sheets to shade and cloth to pull away.
- The room behind each page is a render in `src/assets/rooms/`, named after the page.
- Visits are counted with GoatCounter (`src/visits.js`). The footer shows the portfolio's total, and a project with a `visits` path shows its own.

## Hosting on GitHub Pages

On hold while the site is on Vercel, so the workflow only runs by hand. To switch over:

1. In the repository, open Settings > Pages and set Source to **GitHub Actions**. This is needed once.
2. In `.github/workflows/deploy.yml`, add `push: { branches: [main] }` under `on:`. Every push to `main` then builds and publishes the site.

The site's address is ganeshbhat.dev. To keep it on GitHub Pages, add the domain in Settings > Pages and point its DNS records there instead of at Vercel. Link previews and the canonical link take the address from `vite.config.js`; nothing else depends on it.
