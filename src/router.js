import { useSyncExternalStore } from 'react'

// Hash routes (#/code) need no server rewrites, so deep links and refreshes
// work on GitHub Pages under any base path.
// With no hash the plain resume page shows, and rips open onto the cube. At #/resume it
// stays put.
const ROUTES = ['cube', 'home', 'experience', 'code', 'art', 'design', 'contact']

const parts = () => window.location.hash.replace(/^#\/?/, '').split('/')
const read = () => (ROUTES.includes(parts()[0]) ? parts()[0] : 'resume')
// One work in a room has its own address too, such as #/code/localheart.
const readPiece = () => parts()[1] || null

const subscribe = (fn) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

export const useRoute = () => useSyncExternalStore(subscribe, read)
export const usePiece = () => useSyncExternalStore(subscribe, readPiece)
export const href = (key, piece) => (piece ? `#/${key}/${piece}` : `#/${key}`)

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
