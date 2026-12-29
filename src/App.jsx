import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { pages } from './data.js'
import { takeInPlace, useRoute } from './router.js'
import Backdrop from './components/Backdrop.jsx'
import Footer from './components/Footer.jsx'
import Nav from './components/Nav.jsx'
import PaintTransition, { COVER_MS } from './components/PaintTransition.jsx'
import Resume from './pages/Resume.jsx'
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
  // `shown` lags `route` while the brush strokes cover the old page.
  const [shown, setShown] = useState(route)
  const [entered, setEntered] = useState(false)
  const [zoom, setZoom] = useState(1)
  // How the resume looked when it was left for the cube, so the glitch can start from it.
  const [left, setLeft] = useState(null)
  // The resume page is plain, so it swaps straight in and out with no brush strokes.
  const plain = route === 'resume' || shown === 'resume'
  const main = useRef(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    if (route === shown) return
    const inPlace = takeInPlace() || plain
    setEntered(inPlace)
    setLeft(
      shown === 'resume' && route === 'cube'
        ? {
            zoom,
            top: window.scrollY,
            left: document.querySelector('.resume-sheet').scrollLeft,
            width: document.documentElement.clientWidth,
          }
        : null,
    )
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

  const View = views[shown]

  return (
    <MotionConfig reducedMotion="user">
      {shown !== 'resume' && <Backdrop page={shown} />}
      {shown !== 'resume' && shown !== 'cube' && <Nav route={route} />}
      <main key={shown} ref={main} tabIndex={-1} className={`page page-${shown}`} data-page={shown}>
        {shown === 'resume' ? <Resume zoom={zoom} onZoom={setZoom} /> : <View still={entered} from={left} />}
      </main>
      {!['resume', 'cube', 'home'].includes(shown) && <Footer page={shown} />}
      {!reduced && !plain && <PaintTransition covering={route !== shown} page={route} label={labelOf(route)} />}
    </MotionConfig>
  )
}
