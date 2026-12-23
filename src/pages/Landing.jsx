import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import Hero from '../components/Hero.jsx'
import Nav from '../components/Nav.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { ArrowRight, Lock } from '../components/Icons.jsx'
import { enterHome, href } from '../router.js'

const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const remaining = (left) =>
  left > 6 ? 'A few moves to go.' : `${words[left]} ${left === 1 ? 'move' : 'moves'} to go.`

const SHOW_MS = 800
const GLITCH_MS = 820

// The glitch plays once per page load, not each time someone returns to the cube.
let played = false

export default function Landing() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState(played || reduced ? 'locked' : 'open') // open, glitch, locked
  const [left, setLeft] = useState(null)
  const [result, setResult] = useState(null)
  const [failed, setFailed] = useState(false)
  const locked = phase === 'locked'

  useEffect(() => {
    if (locked) {
      played = true
      return
    }
    const next = phase === 'open' ? 'glitch' : 'locked'
    const timer = setTimeout(() => setPhase(next), phase === 'open' ? SHOW_MS : GLITCH_MS)
    return () => clearTimeout(timer)
  }, [phase, locked])

  useEffect(() => {
    let cancelled = false
    const loading = import('../cube/CubeScene.js') // fetched while the intro plays
    if (!locked) {
      loading.catch(() => {})
      return
    }
    loading
      .then(({ CubeScene }) => {
        if (cancelled) return
        scene.current = new CubeScene(canvas.current, {
          reducedMotion: Boolean(reduced),
          onReady: ({ left }) => setLeft(left),
          onChange: ({ left }) => setLeft(left),
          onSolved: setResult,
        })
      })
      .catch(() => !cancelled && setFailed(true)) // no WebGL: the way in still works
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [reduced, locked])

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(enterHome, 1900)
    return () => clearTimeout(timer)
  }, [result])

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      scene.current?.playFace(e.key.toUpperCase(), e.shiftKey)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="landing" data-phase={phase} data-solved={Boolean(result)}>
      <div className="behind" aria-hidden="true" inert="">
        <div className="behind-layer behind-base">
          <Nav route="home" />
          <Hero still />
        </div>
        {phase !== 'locked' && (
          <>
            <div className="behind-layer ghost">
              <Hero still />
            </div>
            <div className="behind-layer ghost ghost-red">
              <Hero still />
            </div>
          </>
        )}
      </div>

      <div className="landing-gate">
        <div className="landing-copy">
          <Lock open={Boolean(result)} />
          <h1>{result ? 'You’re in.' : failed ? 'Come on in.' : 'Solve the cube to enter'}</h1>
          <p className="landing-help" aria-live="polite">
            {result ? (
              `Solved with ${result.moves} ${result.moves === 1 ? 'move' : 'moves'} in ${result.seconds.toFixed(1)} seconds.`
            ) : failed ? (
              'The cube needs WebGL, which this browser has turned off.'
            ) : left === null ? (
              'Watch how it gets scrambled.'
            ) : (
              <>
                <strong>{remaining(left)}</strong> Swipe a row to turn it, or drag outside the cube to
                look around.
              </>
            )}
          </p>
        </div>

        <div className="landing-stage">
          <canvas key={String(reduced)} ref={canvas} role="img" aria-label="An interactive Rubik’s cube, a few moves from solved" />
        </div>

        <div className="actions">
          {!failed && (
            <Magnetic
              as="button"
              type="button"
              className="glass"
              disabled={left === null || Boolean(result)}
              onClick={() => scene.current?.playNext()}
            >
              Play a move for me
            </Magnetic>
          )}
          <Magnetic href={href('home')} className={failed ? 'primary' : 'quiet'}>
            {failed ? 'Enter portfolio' : 'Skip'} <ArrowRight />
          </Magnetic>
        </div>
      </div>
    </div>
  )
}
