import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { href } from '../router.js'

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]

// Every 4 to 5 seconds something small slips, to hint there is more behind the page:
// a thin band of the resume tears, its ink splits into red and blue, or the
// "Explore further" link shakes. They take turns.
const GLITCHES = ['tear', 'split', 'link']
const GLITCH_MS = 320

function useGlitches(on, sheet) {
  const [glitch, setGlitch] = useState(null)
  useEffect(() => {
    if (!on) return
    let turn = 0
    let timer
    const wait = () => {
      timer = setTimeout(play, 4000 + Math.random() * 1000)
    }
    const play = () => {
      if (document.hidden) return wait()
      // Tear a part of the resume that is on screen, as a share of its height.
      const box = sheet.current.getBoundingClientRect()
      const from = Math.max(0, -box.top)
      const to = Math.min(box.height, window.innerHeight - box.top)
      const y = from + (to - from) * (0.1 + Math.random() * 0.7)
      setGlitch({ kind: GLITCHES[turn++ % GLITCHES.length], at: `${(100 * y) / box.height}%` })
      timer = setTimeout(() => {
        setGlitch(null)
        wait()
      }, GLITCH_MS)
    }
    wait()
    return () => clearTimeout(timer)
  }, [on, sheet])
  return glitch
}

// Plain on purpose: browser-default links and buttons, with the real site behind them.
// The cube page draws it again, `at` the spot it was left, to glitch it.
export default function Resume({ zoom, onZoom, at }) {
  const sheet = useRef(null)
  const glitch = useGlitches(!useReducedMotion() && !at, sheet)
  const step = STEPS.indexOf(zoom)

  useLayoutEffect(() => {
    if (at) sheet.current.scrollLeft = at.left
  }, [at])

  // Have the cube ready, so the glitch leads straight into it.
  useEffect(() => {
    if (!at) import('../cube/CubeScene.js').catch(() => {})
  }, [at])

  return (
    <div className="resume" data-glitch={glitch?.kind} style={at && { position: 'absolute', top: -at.top, width: at.width }}>
      <h1>Ganesh Bhat - Resume</h1>
      <p className="resume-links">
        <a href="./Ganesh-Bhat-resume.pdf" download>Download PDF</a>
        <button type="button" disabled={step === 0} onClick={() => onZoom(STEPS[step - 1])}>Zoom out</button>
        <span aria-live="polite">{zoom * 100}%</span>
        <button type="button" disabled={step === STEPS.length - 1} onClick={() => onZoom(STEPS[step + 1])}>Zoom in</button>
        <a className="resume-explore" href={href('cube')}>Explore further</a>
      </p>
      <div className="resume-sheet" ref={sheet}>
        <a href={href('cube')} title="Explore further" style={{ '--zoom': zoom }}>
          <img
            src="./resume.svg"
            width="595"
            height="842"
            decoding="sync"
            alt="Ganesh Bhat’s resume. Download the PDF for a readable copy, or follow this link to explore further."
          />
          {glitch && glitch.kind !== 'link' &&
            ['', 'ink-red'].map((red) => (
              <span key={red} className={`ink ${red}`} style={{ '--at': glitch.at }} aria-hidden="true">
                <img src="./resume.svg" alt="" decoding="sync" />
              </span>
            ))}
        </a>
      </div>
    </div>
  )
}
