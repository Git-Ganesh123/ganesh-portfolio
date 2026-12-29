import { useSyncExternalStore } from 'react'

// Hash routes (#/code) need no server rewrites, so deep links and refreshes
// work on GitHub Pages under any base path.
// With no hash the plain resume page shows, and it leads on to the cube.
const ROUTES = ['cube', 'home', 'experience', 'code', 'art', 'design', 'contact']

const read = () => {
  const key = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(key) ? key : 'resume'
}

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

export const useRoute = () => useSyncExternalStore(subscribe, read)
export const href = (key) => `#/${key}`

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
