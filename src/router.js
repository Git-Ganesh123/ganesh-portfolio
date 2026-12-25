import { useSyncExternalStore } from 'react'

// Hash routes (#/code) need no server rewrites, so deep links and refreshes
// work on GitHub Pages under any base path.
const ROUTES = ['home', 'experience', 'code', 'art', 'design', 'contact']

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

// Solving the cube clears the frost from a page that is already the home page,
// so that one change swaps in place instead of painting over it.
let inPlace = false
export const enterHome = () => {
  inPlace = true
  window.location.hash = href('home')
}
export const takeInPlace = () => {
  const was = inPlace
  inPlace = false
  return was
}
