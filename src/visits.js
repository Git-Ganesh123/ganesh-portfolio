// Visits are counted with GoatCounter: one image request, no cookies and no
// personal data. The campus sim is on the same account under its own path, so
// each number stays separate.
const COUNTER = 'https://ganeshsitecount.goatcounter.com'

export const SIM_PATH = '/UnimelbGuide'
export const PORTFOLIO_PATH = '/portfolio'

// Only the published site counts, not previews or local copies.
export function countVisit() {
  if (location.host !== new URL(import.meta.env.VITE_SITE_URL).host) return
  const query = new URLSearchParams({
    p: PORTFOLIO_PATH,
    t: 'Portfolio',
    r: document.referrer,
    rnd: Math.random().toString(36).slice(2), // so the browser never reuses an old reply
  })
  new Image().src = `${COUNTER}/count?${query}`
}

const requests = {} // one request per path, however often its count is shown

// The public total for a path, or 0 when there isn't one. It needs "Allow adding
// visitor counts on your website" switched on in GoatCounter's settings.
export const loadVisits = (path) =>
  (requests[path] ??= fetch(`${COUNTER}/counter/${encodeURIComponent(path)}.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ count }) => Number(String(count).replace(/\D/g, '')))
    .catch(() => 0))
