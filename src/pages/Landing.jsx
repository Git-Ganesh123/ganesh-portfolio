import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import Backdrop from '../components/Backdrop.jsx'
import Hero from '../components/Hero.jsx'
import Nav from '../components/Nav.jsx'
import Resume from './Resume.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { ArrowRight, Lock } from '../components/Icons.jsx'
import { enterHome, href } from '../router.js'

const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const remaining = (left) =>
  left > 6 ? 'A few moves to go.' : `${words[left]} ${left === 1 ? 'move' : 'moves'} to go.`

const LOOK = { ArrowLeft: ['y', 1], ArrowRight: ['y', -1], ArrowUp: ['x', 1], ArrowDown: ['x', -1] }

// Named as cubers write them, for turning without a swipe.
const FACES = [
  ['L', 'left side'],
  ['R', 'right side'],
  ['U', 'top'],
  ['D', 'bottom'],
  ['F', 'front'],
  ['B', 'back'],
]

const GLITCH_MS = 820
const FADE_MS = 450 // as long as .behind takes to fade in the stylesheet

// `from` is how the resume page looked when it was left. It glitches, then the cube
// takes over. Anyone arriving another way goes straight to the cube.
export default function Landing({ from }) {
  const canvas = useRef(null)
  const gate = useRef(null)
  const scene = useRef(null)
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState(from && !reduced ? 'glitch' : 'locked')
  const [resume, setResume] = useState(reduced ? null : from)
  const [left, setLeft] = useState(null)
  const [moves, setMoves] = useState(0)
  const [hard, setHard] = useState(false)
  const [reverse, setReverse] = useState(false)
  const [result, setResult] = useState(null)
  const [failed, setFailed] = useState(false)
  const locked = phase === 'locked'

  useEffect(() => {
    const timer = locked ? setTimeout(() => setResume(null), FADE_MS) : setTimeout(() => setPhase('locked'), GLITCH_MS)
    return () => clearTimeout(timer)
  }, [locked])

  useEffect(() => {
    let cancelled = false
    const loading = import('../cube/CubeScene.js') // fetched while the glitch plays
    if (!locked) {
      loading.catch(() => {})
      return
    }
    loading
      .then(({ CubeScene }) => {
        if (cancelled) return
        scene.current = new CubeScene(canvas.current, {
          surface: gate.current,
          reducedMotion: Boolean(reduced),
          onReady: ({ left }) => {
            setLeft(left)
            setMoves(0)
          },
          onChange: ({ left, moves }) => {
            setLeft(left)
            setMoves(moves)
          },
          onSolved: setResult,
          onFail: () => setFailed(true),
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
      if (LOOK[e.key]) {
        e.preventDefault()
        scene.current?.look(...LOOK[e.key])
        return
      }
      scene.current?.playFace(e.key.toUpperCase(), e.shiftKey)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const swapDifficulty = () => {
    if (!scene.current?.setHard(!hard)) return
    setHard(!hard)
    // With reduced motion the new scramble is ready at once, and has reported in.
    if (!reduced) setLeft(null)
  }

  const busy = left === null || Boolean(result)

  return (
    <div className="landing" data-phase={phase} data-solved={Boolean(result)}>
      <div className="behind" aria-hidden="true" inert="">
        <div className="behind-layer behind-base">
          <Backdrop page="home" />
          <Nav route="home" />
          <Hero still />
        </div>
        {resume && (
          <div className="behind-layer behind-resume">
            <Resume zoom={resume.zoom} at={resume} />
          </div>
        )}
        {!locked &&
          ['', 'ghost-red'].map((red) => (
            <div key={red} className={`behind-layer ghost ${red}`}>
              <Resume zoom={from.zoom} at={from} />
            </div>
          ))}
      </div>

      <div className="landing-gate" ref={gate}>
        <div className="landing-copy">
          <Lock open={Boolean(result)} />
          <h1>{result ? 'You’re in.' : failed ? 'Come on in.' : 'Solve the cube to enter'}</h1>
          <p className="landing-help" aria-live="polite">
            {result ? (
              `Solved with ${result.moves} ${result.moves === 1 ? 'move' : 'moves'} in ${result.seconds.toFixed(1)} seconds.`
            ) : failed ? (
              'The cube can’t run in this browser right now, so the door is open.'
            ) : left === null ? (
              hard ? 'Fair enough. Here’s a proper scramble.' : 'Watch how it gets scrambled.'
            ) : hard ? (
              <>
                <strong>{moves ? `${moves} ${moves === 1 ? 'move' : 'moves'} so far.` : 'Fully scrambled, no hints.'}</strong>{' '}
                Swipe a row to turn it, and drag around the cube to roll it.
              </>
            ) : (
              <>
                <strong>{remaining(left)}</strong> Swipe a row to turn it, or just tap the cube to
                play the next move.
              </>
            )}
          </p>
        </div>

        <div className="landing-stage">
          <canvas key={String(reduced)} ref={canvas} role="img" aria-label={`An interactive Rubik’s cube, ${hard ? 'fully scrambled' : 'a few moves from solved'}`} />
        </div>

        {hard && !failed && (
          <div className="pad" role="group" aria-label="Turn a side">
            {FACES.map(([letter, side]) => (
              <button
                key={letter}
                type="button"
                className="glass"
                disabled={busy}
                aria-label={`Turn the ${side} ${reverse ? 'anticlockwise' : 'clockwise'}`}
                onClick={() => scene.current?.playFace(letter, reverse)}
              >
                {letter}
                {reverse && '′'}
              </button>
            ))}
            <button
              type="button"
              className="glass"
              aria-label="Turn anticlockwise"
              aria-pressed={reverse}
              onClick={() => setReverse(!reverse)}
            >
              ′
            </button>
          </div>
        )}

        <div className="actions">
          {!failed && !hard && (
            <Magnetic
              as="button"
              type="button"
              className="glass"
              disabled={busy}
              onClick={() => scene.current?.playNext()}
            >
              Play a move for me
            </Magnetic>
          )}
          {!failed && (
            <Magnetic as="button" type="button" className="glass" disabled={busy} onClick={swapDifficulty}>
              {hard ? 'Too hard' : 'Too easy'}
            </Magnetic>
          )}
          <Magnetic href={href('home')} className={failed ? 'primary' : 'glass'}>
            {failed ? 'Enter portfolio' : 'Skip to site'} <ArrowRight />
          </Magnetic>
        </div>
      </div>
    </div>
  )
}
