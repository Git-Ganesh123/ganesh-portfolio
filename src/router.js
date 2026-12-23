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

// Buttons rather than #links, because the hash holds the current page.
export const scrollToSection = (id, instant = false) => {
  const heading = document.getElementById(id)
  if (!heading) return false
  const calm = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  heading.closest('section').scrollIntoView({ behavior: calm ? 'instant' : 'smooth' })
  heading.focus({ preventScroll: true })
  return true
}

// Experience sits on the home page, so from anywhere else open that page first
// and leave it to scroll once it is showing.
let waiting = null
export const openExperience = () => {
  waiting = scrollToSection('experience') ? null : 'experience'
  window.location.hash = href('home')
}
export const takeSection = () => {
  const id = waiting
  waiting = null
  return id
}

// Solving the cube clears the frost from a page that is already the home page,
// so that one change swaps in place instead of closing the cells over it.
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
