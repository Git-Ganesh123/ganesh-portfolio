# Ganesh's portfolio

React and Vite. The first page is a plain resume (`src/pages/Resume.jsx`). "Explore further", or a click on the resume, leads to a three.js Rubik's cube, two or three moves from solved. Every few seconds the resume glitches and the home page flashes through (`src/components/HomeCopy.jsx`), and on a click it rips in two over the cube (`src/components/Rip.jsx`). "Too easy" swaps in a full scramble.

```
npm install
npm run dev
```

- Projects, jobs, art and skills live in `src/data.js`.
- The resume is `public/Ganesh-Bhat-resume.pdf`, and `public/resume.svg` is the picture of it on the page. Replace both together: `pdftocairo -svg public/Ganesh-Bhat-resume.pdf public/resume.svg`.
- Company logos go in `src/assets/logos/`, named after the job id (`novicate.png`, `phoenixdx.svg`). Without one, the site shows initials.
- Experience, Code, Art and Hustling are rooms of easels in a curve (`src/gallery/Room.jsx`). Pick one and it glides out to stand beside its description. `src/gallery/plan.js` works out where everything stands for the size of the window.
- To add a project or a drawing, put its picture in `src/assets/img/` and add an entry to `src/data.js`, with the picture's width and height as `size`. It gets its own easel and its own address, such as `#/code/localheart`. Every work covers about the same area, whatever its shape, and the first one stands in the middle when a room has more than fit in a row.
- The look is set at the top of `src/index.css`: a colour for each room (`--hue`) and three typefaces. TikTok Sans is for structure, Newsreader italic for the art side, and Geist Mono for facts such as dates and tools.
- `public/og.jpg` is the picture shown when someone shares the link.
- Visits are counted with GoatCounter (`src/visits.js`). The footer shows the portfolio's total, and a project with a `visits` path shows its own.

## Hosting on GitHub Pages

On hold while the site is on Vercel, so the workflow only runs by hand. To switch over:

1. In the repository, open Settings > Pages and set Source to **GitHub Actions**. This is needed once.
2. In `.github/workflows/deploy.yml`, add `push: { branches: [main] }` under `on:`. Every push to `main` then builds and publishes the site.

The site's address is ganeshbhat.dev. To keep it on GitHub Pages, add the domain in Settings > Pages and point its DNS records there instead of at Vercel. Link previews and the canonical link take the address from `vite.config.js`; nothing else depends on it.
