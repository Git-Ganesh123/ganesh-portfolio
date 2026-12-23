import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { pages } from './data.js'
import { scrollToSection, takeInPlace, takeSection, useRoute } from './router.js'
import CellTransition, { COVER_MS } from './components/CellTransition.jsx'
import Footer from './components/Footer.jsx'
import Nav from './components/Nav.jsx'
import Landing from './pages/Landing.jsx'
import Home from './pages/Home.jsx'
import Code from './pages/Code.jsx'
import Art from './pages/Art.jsx'
import Design from './pages/Design.jsx'

const views = { cube: Landing, home: Home, code: Code, art: Art, design: Design }
const labelOf = (key) => pages.find((p) => p.key === key)?.label ?? 'Cube'

export default function App() {
  const route = useRoute()
  const reduced = useReducedMotion()
  // `shown` lags `route` while the cells close over the old page.
  const [shown, setShown] = useState(route)
  const [entered, setEntered] = useState(false)
  const main = useRef(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    if (route === shown) return
    const inPlace = takeInPlace()
    setEntered(inPlace)
    if (inPlace) {
      setShown(route)
      return
    }
    const timer = setTimeout(() => setShown(route), reduced ? 0 : COVER_MS)
    return () => clearTimeout(timer)
  }, [route, shown, reduced])

  useEffect(() => {
    document.title =
      shown === 'cube' || shown === 'home'
        ? 'Ganesh | Designer, artist, developer'
        : `${labelOf(shown)} | Ganesh`
    if (first.current) {
      first.current = false
      return
    }
    const section = takeSection()
    if (section && scrollToSection(section, true)) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [shown])

  const View = views[shown]

  return (
    <MotionConfig reducedMotion="user">
      <div className="backdrop" aria-hidden="true" />
      {shown !== 'cube' && <Nav route={route} />}
      <main key={shown} ref={main} tabIndex={-1} className={`page page-${shown}`} data-page={shown}>
        <View still={entered} />
      </main>
      {shown !== 'cube' && <Footer />}
      {!reduced && <CellTransition covering={route !== shown} page={route} label={labelOf(route)} />}
    </MotionConfig>
  )
}
