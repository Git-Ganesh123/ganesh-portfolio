import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { pages } from './data.js'
import { takeInPlace, useRoute } from './router.js'
import Backdrop from './components/Backdrop.jsx'
import Footer from './components/Footer.jsx'
import Nav from './components/Nav.jsx'
import Sweep, { COVER_MS } from './components/Sweep.jsx'
import Resume, { spot } from './pages/Resume.jsx'
import Landing from './pages/Landing.jsx'
import Home from './pages/Home.jsx'
import Experience from './pages/Experience.jsx'
import Code from './pages/Code.jsx'
import Art from './pages/Art.jsx'
import Design from './pages/Design.jsx'
import Contact from './pages/Contact.jsx'

const views = { cube: Landing, home: Home, experience: Experience, code: Code, art: Art, design: Design, contact: Contact }
const labelOf = (key) => pages.find((p) => p.key === key)?.label ?? 'Cube'

export default function App() {
  const route = useRoute()
  const reduced = useReducedMotion()
  // `shown` lags `route` while the panes of glass cover the old page.
  const [shown, setShown] = useState(route)
  const [entered, setEntered] = useState(false)
  const [zoom, setZoom] = useState(1)
  // How the resume looked when it was left for the cube, so it can be ripped apart from there.
  const [left, setLeft] = useState(null)
  // The resume page is plain, so it swaps straight in and out with no panes.
  const plain = route === 'resume' || shown === 'resume'
  const main = useRef(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    if (route === shown) return
    const inPlace = takeInPlace() || plain
    setEntered(inPlace)
    setLeft(shown === 'resume' && route === 'cube' ? { zoom, ...spot() } : null)
    if (inPlace) {
      setShown(route)
      return
    }
    const timer = setTimeout(() => setShown(route), reduced ? 0 : COVER_MS)
    return () => clearTimeout(timer)
  }, [route, shown, reduced, plain, zoom])

  useEffect(() => {
    document.title =
      shown === 'resume'
        ? 'Ganesh Bhat | Resume'
        : shown === 'cube' || shown === 'home'
          ? 'Ganesh | Designer, artist, developer'
          : `${labelOf(shown)} | Ganesh`
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [shown])

  // The light along the edge of a glass control sits nearest the pointer.
  useEffect(() => {
    const onMove = (e) => {
      const glass = e.pointerType === 'mouse' && e.target.closest?.('.glass')
      if (!glass) return
      const r = glass.getBoundingClientRect()
      glass.style.setProperty('--x', `${e.clientX - r.left}px`)
      glass.style.setProperty('--y', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const View = views[shown]

  return (
    <MotionConfig reducedMotion="user">
      {shown !== 'resume' && <Backdrop page={shown} />}
      {shown !== 'resume' && shown !== 'cube' && <Nav route={route} />}
      <main key={shown} ref={main} tabIndex={-1} className={`page page-${shown}`} data-page={shown}>
        {shown === 'resume' ? <Resume zoom={zoom} onZoom={setZoom} /> : <View still={entered} from={left} />}
      </main>
      {!['resume', 'cube', 'home'].includes(shown) && <Footer page={shown} />}
      {!reduced && !plain && <Sweep covering={route !== shown} page={route} label={labelOf(route)} />}
    </MotionConfig>
  )
}
