import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Magnetic from '../components/Magnetic.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import { go, href } from '../router.js'

const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const headline = (left) =>
  left > 6 ? 'A few moves from solved.' : `${words[left]} ${left === 1 ? 'move' : 'moves'} from solved.`

export default function Landing() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const reduced = useReducedMotion()
  const [left, setLeft] = useState(null)
  const [result, setResult] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('../cube/CubeScene.js')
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
  }, [reduced])

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => go('home'), 2100)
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

  const title = failed
    ? 'Come on in.'
    : result
      ? 'Solved.'
      : left === null
        ? 'Watch closely.'
        : headline(left)

  return (
    <div className="landing" data-solved={Boolean(result)}>
      <div className="landing-stage">
        <canvas key={String(reduced)} ref={canvas} role="img" aria-label="An interactive Rubik’s cube, a few moves from solved" />
      </div>

      <div className="landing-copy">
        <p className="landing-name">Ganesh, designer, artist and developer</p>
        <h1 aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
            >
              {title}
            </motion.span>
          </AnimatePresence>
        </h1>
        <p className="landing-help">
          {result
            ? `${result.moves} ${result.moves === 1 ? 'move' : 'moves'} in ${result.seconds.toFixed(1)} seconds. Opening the portfolio.`
            : failed
              ? 'The cube needs WebGL, which this browser has turned off.'
              : 'Drag a row to turn it, or drag outside the cube to look around. Finish it to open my portfolio.'}
        </p>
        <div className="actions">
          <Magnetic href={href('home')} className="primary">
            {result || failed ? 'Enter portfolio' : 'Skip to portfolio'} <ArrowRight />
          </Magnetic>
          {!failed && (
            <Magnetic
              as="button"
              type="button"
              className="glass"
              disabled={left === null || Boolean(result)}
              onClick={() => scene.current?.playNext()}
            >
              Play a move
            </Magnetic>
          )}
        </div>
      </div>
    </div>
  )
}
