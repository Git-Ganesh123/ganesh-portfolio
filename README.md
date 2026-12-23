# Ganesh's portfolio

React and Vite. The landing page is a three.js Rubik's cube, two or three moves from solved.

```
npm install
npm run dev
```

- Projects, jobs, art and skills live in `src/data.js`.
- Company logos go in `src/assets/logos/`, named after the job id (`novicate.png`, `phoenixdx.svg`). Without one, the site shows initials.

## Hosting on GitHub Pages

1. In the repository, open Settings > Pages and set Source to **GitHub Actions**. This is needed once.
2. Every push to `main` then builds and publishes the site through `.github/workflows/deploy.yml`.

For a custom domain, add it in Settings > Pages, then change `PAGES_URL` in `vite.config.js` so link previews use it. Nothing else depends on the address.
