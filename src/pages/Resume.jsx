import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import HomeCopy from '../components/HomeCopy.jsx'
import { href } from '../router.js'

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]

// Every few seconds the whole page glitches, and for a split second the real site
// shows through, so visitors can tell there is more behind it. Three kinds take turns: bands of it tear, its ink splits into red and
// blue, or it jolts.
const GLITCHES = ['tear', 'split', 'jolt']
const GLITCH_MS = 480 // as long as the animations in the stylesheet

const FIRST_MS = 400
const SLOW_MS = 2500

// The first glitch comes almost at once, to catch the eye. It waits for the pictures and
// the fonts, so there is a page to glitch and a site to show, but not for ever.
const pictures = () =>
  Promise.race([
    Promise.allSettled([...document.querySelectorAll('.page-resume img')].map((img) => img.decode())).then(() => document.fonts?.ready),
    new Promise((go) => setTimeout(go, SLOW_MS)),
  ])

// Where the page stands, so that a copy can be drawn exactly over it.
export const spot = () => ({
  top: window.scrollY,
  left: document.querySelector('.resume-sheet').scrollLeft,
  width: document.documentElement.clientWidth,
})

function useGlitches(on) {
  const [glitch, setGlitch] = useState(null)
  useEffect(() => {
    if (!on) return
    let turn = 0
    let timer
    let gone = false
    const wait = () => {
      timer = setTimeout(play, 2500 + Math.random() * 1000)
    }
    const play = () => {
      if (document.hidden) return wait()
      setGlitch({ kind: GLITCHES[turn++ % GLITCHES.length], at: spot() })
      timer = setTimeout(() => {
        setGlitch(null)
        wait()
      }, GLITCH_MS)
    }
    pictures().then(() => {
      if (!gone) timer = setTimeout(play, FIRST_MS)
    })
    return () => {
      gone = true
      clearTimeout(timer)
    }
  }, [on])
  return glitch
}

// Plain on purpose: browser-default links and buttons, with the real site behind them.
// The cube page draws it again, `at` the spot it was left, to rip it apart.
export default function Resume({ zoom, onZoom, at }) {
  const sheet = useRef(null)
  const live = !useReducedMotion() && !at
  const glitch = useGlitches(live)
  const step = STEPS.indexOf(zoom)

  useLayoutEffect(() => {
    if (at) sheet.current.scrollLeft = at.left
  }, [at])

  // Have the cube ready, so the rip leads straight into it.
  useEffect(() => {
    if (!at) import('../cube/CubeScene.js').catch(() => {})
  }, [at])

  const page = (
    <div className="resume" data-glitch={glitch?.kind} style={at && { position: 'absolute', top: -at.top, width: at.width }}>
      <h1>Ganesh Bhat - Resume</h1>
      <p className="resume-links">
        <a href="./Ganesh-Bhat-resume.pdf" download>Download PDF</a>
        <button type="button" disabled={step === 0} onClick={() => onZoom(STEPS[step - 1])}>Zoom out</button>
        <span aria-live="polite">{zoom * 100}%</span>
        <button type="button" disabled={step === STEPS.length - 1} onClick={() => onZoom(STEPS[step + 1])}>Zoom in</button>
        <a href={href('cube')}>Explore further</a>
      </p>
      <div className="resume-sheet" ref={sheet}>
        <a href={href('cube')} title="Explore further" style={{ '--zoom': zoom }}>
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

  if (at) return page
  return (
    <>
      {page}
      {glitch &&
        ['', 'ghost-red'].map((red) => (
          <div key={red} className={`ghost page-ghost ${red}`} data-glitch={glitch.kind} aria-hidden="true" inert="">
            <Resume zoom={zoom} at={glitch.at} />
          </div>
        ))}
      {live && (
        <div className="behind peek" data-glitch={glitch?.kind} aria-hidden="true" inert="">
          <HomeCopy />
        </div>
      )}
    </>
  )
}
