import { useSyncExternalStore } from 'react'

// Hash routes (#/code) need no server rewrites, so deep links and refreshes
// work on GitHub Pages under any base path.
const ROUTES = ['home', 'code', 'art', 'design']

const read = () => {
  const key = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(key) ? key : 'cube'
}

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

export const useRoute = () => useSyncExternalStore(subscribe, read)
export const href = (key) => (key === 'cube' ? '#/' : `#/${key}`)
export const go = (key) => {
  window.location.hash = href(key)
}
