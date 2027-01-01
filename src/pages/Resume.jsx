import { useEffect, useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { href } from '../router.js'

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]

// Visitors land here with no address after the site's own. They get a moment to see the
// resume, then it rips open by itself. Its own address keeps it still, for reading.
const SEEN_MS = 1000
const SLOW_MS = 2500 // as long as the rip waits for the cube to download

const landing = () => !window.location.hash.replace(/^#\/?/, '')
// So that Back from the cube returns to the resume that stays, not to one that rips again.
const settle = () => landing() && window.history.replaceState(null, '', href('resume'))

// Where the page stands, so that a copy can be drawn exactly over it.
export const spot = () => ({
  top: window.scrollY,
  left: document.querySelector('.resume-sheet').scrollLeft,
  width: document.documentElement.clientWidth,
})

// Calls `rip` a second after the resume can be seen. Returns a way to call it off.
function useAutoRip(on, sheet, rip) {
  const off = useRef(false)
  useEffect(() => {
    if (!on || !landing()) return
    let gone = false
    const after = (ms) => new Promise((go) => setTimeout(go, ms))
    const visible = () =>
      document.hidden && new Promise((go) => document.addEventListener('visibilitychange', go, { once: true }))
    const cube = Promise.race([import('../cube/CubeScene.js').catch(() => {}), after(SEEN_MS + SLOW_MS)])
    const run = async () => {
      await sheet.current.querySelector('img').decode().catch(() => {})
      await visible()
      await after(SEEN_MS)
      await cube
      if (!gone && !off.current) rip()
    }
    run()
    return () => {
      gone = true
    }
  }, [on, sheet, rip])
  return () => {
    off.current = true
  }
}

const toCube = () => {
  settle()
  window.location.hash = href('cube')
}

// Plain on purpose: browser-default links and buttons, with the real site behind them.
// The cube page draws it again, `at` the spot it was left, to rip it apart.
export default function Resume({ zoom, onZoom, at }) {
  const sheet = useRef(null)
  const stay = useAutoRip(!useReducedMotion() && !at, sheet, toCube)
  const step = STEPS.indexOf(zoom)

  useLayoutEffect(() => {
    if (at) sheet.current.scrollLeft = at.left
  }, [at])

  // Have the cube ready, so the rip leads straight into it.
  useEffect(() => {
    if (!at) import('../cube/CubeScene.js').catch(() => {})
  }, [at])

  return (
    <div className="resume" style={at && { position: 'absolute', top: -at.top, width: at.width }}>
      <h1>Ganesh Bhat - Resume</h1>
      {/* Nobody reaching for the download should have it torn away. */}
      <p className="resume-links" onPointerDown={stay} onFocus={stay}>
        <a href="./Ganesh-Bhat-resume.pdf" download>Download PDF</a>
        <button type="button" disabled={step === 0} onClick={() => onZoom(STEPS[step - 1])}>Zoom out</button>
        <span aria-live="polite">{zoom * 100}%</span>
        <button type="button" disabled={step === STEPS.length - 1} onClick={() => onZoom(STEPS[step + 1])}>Zoom in</button>
        <a href={href('cube')} onClick={settle}>Explore further</a>
      </p>
      <div className="resume-sheet" ref={sheet}>
        <a href={href('cube')} onClick={settle} title="Explore further" style={{ '--zoom': zoom }}>
          <img
            src="./resume.svg"
            width="595"
            height="842"
            decoding="sync"
            fetchpriority="high"
            alt="Ganesh Bhat’s resume. Download the PDF for a readable copy, or follow this link to explore further."
          />
        </a>
      </div>
    </div>
  )
}
