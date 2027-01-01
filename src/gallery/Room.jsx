import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight } from '../components/Icons.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Relief from '../components/Relief.jsx'
import { pages } from '../data.js'
import { href, usePiece } from '../router.js'
import Easel from './Easel.jsx'
import { DEPTH, EYE, plan, RADIUS, sized, TILT } from './plan.js'
import Sheet from './Sheet.jsx'
import useTurn from './useTurn.js'

const clamp = (min, v, max) => Math.max(min, Math.min(v, max))

// A round room of easels. Picking one flies the visitor up to it: the banner rolls down the
// wall behind it, and its description swings open beside it.
// Each of `pieces` has an id, a title, the ratio of its face, and what Sheet says about it.
export default function Room({ page, title, intro, hint, pieces, area = 235, step = 26, columns = 0.54, viewer = false }) {
  const chosen = usePiece()
  const open = pieces.findIndex((p) => p.id === chosen)
  const piece = pieces[open]
  const room = useRef(null)
  const banner = useRef(null)
  const sheet = useRef(null)
  const drift = useRef(null)
  const links = useRef([])
  const [box, setBox] = useState(null)
  const [full, setFull] = useState(false)

  const count = pieces.length
  const works = useMemo(() => pieces.map((p) => sized(p, area)), [pieces, area])

  useLayoutEffect(() => {
    const measure = () => {
      const r = room.current.getBoundingClientRect()
      const b = banner.current.getBoundingClientRect()
      setBox({
        width: r.width,
        height: Math.max(520, window.innerHeight - r.top - window.scrollY),
        left: b.left - r.left,
        top: banner.current.offsetTop,
        wrap: b.width,
        banner: b.height,
      })
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(banner.current)
    window.addEventListener('resize', measure)
    return () => {
      watch.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const view = useMemo(() => box && plan(box, { area, step, columns }, works), [box, area, step, columns, works])
  const ring = Boolean(view) && !view.all // more easels than fit, so the room can be turned
  const loop = ring && count >= 2 * view.reach + 3 // and enough of them to go all the way round
  const { turn, setTurn, held, ...hands } = useTurn({ count, loop, enabled: ring && !piece, pitch: view?.pitch })

  useEffect(() => {
    if (open >= 0) setTurn(open)
  }, [open, setTurn])

  const middle = piece ? open : view?.all ? (count - 1) / 2 : turn
  const spots = pieces.map((_, i) => (loop ? i - middle - count * Math.round((i - middle) / count) : i - middle))
  // An easel that goes round the back of the room jumps there, out of sight.
  const was = useRef(spots)
  const jumps = spots.map((k, i) => Math.abs(k - was.current[i]) > count / 2)
  useEffect(() => {
    was.current = spots
  })

  const go = useCallback(
    (n) => {
      if (open >= 0) window.location.hash = href(page, pieces[(open + n + count) % count].id)
      else setTurn((t) => (loop ? Math.round(t) + n : clamp(0, Math.round(t) + n, count - 1)))
    },
    [open, page, pieces, count, loop, setTurn],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape' && open >= 0 && !full) window.location.hash = href(page)
      if (e.key === 'ArrowLeft' && (open >= 0 || ring)) go(-1)
      if (e.key === 'ArrowRight' && (open >= 0 || ring)) go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, ring, go, page, full])

  // Opening a work moves the reader to its description, and closing it back to its easel.
  const last = useRef(open)
  useEffect(() => {
    document.title = `${piece ? piece.title : pages.find((p) => p.key === page).label} | Ganesh`
    if (last.current === open) return
    if (piece) {
      if (last.current < 0) sheet.current?.focus({ preventScroll: true })
      sheet.current?.scrollTo({ top: 0 })
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setFull(false)
      links.current[last.current]?.focus({ preventScroll: true })
    }
    last.current = open
  }, [open, piece, page])

  // A browser draws each easel once, at its size in the room, and stretches that as the camera
  // comes closer. So the picked one is drawn again at its size up close, and shrunk to fit.
  const [fine, setFine] = useState(open)
  useEffect(() => {
    if (open >= 0) setFine(open)
  }, [open])

  const near = view?.views[open]
  const shown = loop ? ((Math.round(middle) % count) + count) % count : Math.round(middle)

  const lean = (e) => {
    if (e.pointerType !== 'mouse' || !drift.current) return
    drift.current.style.setProperty('--lean-x', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
    drift.current.style.setProperty('--lean-y', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
  }

  return (
    <section
      ref={room}
      className="room"
      data-open={Boolean(piece)}
      data-stacked={view?.stacked}
      data-held={held}
      style={view && { '--stage': `${box.height}px`, '--column': `${view.column}px`, '--panel': `${view.panel}px`, '--top': `${box.top}px`, '--roll': box.banner / view.panel }}
      {...hands}
      onPointerMove={(e) => {
        hands.onPointerMove(e)
        lean(e)
      }}
    >
      <div className="room-wall">
        {view && <div className="paint wrap" aria-hidden="true"><i /></div>}
        <header ref={banner} className="banner wrap">
          <div className="banner-title">
            <h1>{title}</h1>
            <p>
              {intro} <span>{hint}</span>
            </p>
          </div>
          <Relief page={page} />
        </header>
      </div>

      {view && (
        <div className="room-view">
          <div className="scene" style={{ perspective: EYE * view.u, perspectiveOrigin: `50% ${view.eye}px` }}>
            <div className="eye" style={{ top: view.eye, transform: `scale3d(${view.u}, ${view.u}, ${view.u})` }}>
              <div className="drift" ref={drift}>
                <ul
                  className="world"
                  style={{
                    transform: near
                      ? `translate3d(${near.x}px, ${near.y}px, ${near.z}px) rotateY(${view.stacked ? 0 : TILT}deg) translateZ(${DEPTH}px)`
                      : `translate3d(0px, 0px, ${-DEPTH}px) rotateY(0deg) translateZ(${DEPTH}px)`,
                  }}
                >
                  {pieces.map((p, i) => {
                    const k = spots[i]
                    const { w, h } = works[i]
                    return (
                      <li
                        key={p.id}
                        className="stand"
                        data-shown={piece ? i === open : view.all || Math.abs(k) < view.reach + (view.reach > 1 ? 0.6 : 1.6)}
                        data-jump={jumps[i]}
                        data-named={!view.solo || Math.abs(k) < 0.5}
                        style={{
                          '--side': clamp(-1, k / 2, 1),
                          transform: `translate3d(0, ${view.floor}px, ${RADIUS - DEPTH}px) rotateY(${-k * view.step}deg) translateZ(${-RADIUS}px)`,
                        }}
                      >
                        <a
                          ref={(el) => (links.current[i] = el)}
                          className="work"
                          href={href(page, p.id)}
                          draggable={false}
                          tabIndex={piece ? -1 : undefined}
                          aria-hidden={piece ? true : undefined}
                          data-zoom={viewer && i === open}
                          style={{ '--w': w, '--h': h, '--fine': Math.max(view.fine, i === open || i === fine ? view.views[i].s : 1) }}
                          onFocus={(e) => ring && !piece && e.currentTarget.matches(':focus-visible') && setTurn((t) => t + k)}
                          onClick={(e) => {
                            if (!piece) return
                            e.preventDefault()
                            setFull(viewer)
                          }}
                        >
                          <Easel w={w} h={h} height={view.tall}>{p.face}</Easel>
                          {!p.named && <span className="work-name" style={{ transform: view.name(k) }}>{p.title}</span>}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </div>
          {ring && !piece && (
            <div className="turner glass">
              <button type="button" className="icon-button" onClick={() => go(-1)} aria-label="Turn left"><ArrowLeft /></button>
              <div className="cells" aria-hidden="true" style={{ '--at': shown }}>
                {pieces.map((p, i) => (
                  <i key={p.id} onClick={() => setTurn((t) => t + spots[i])} />
                ))}
              </div>
              <button type="button" className="icon-button" onClick={() => go(1)} aria-label="Turn right"><ArrowRight /></button>
            </div>
          )}
        </div>
      )}

      {view && (
        <div className="detail wrap">
          <AnimatePresence initial={false}>
            {piece && (
              <Sheet key="sheet" ref={sheet} page={page} piece={piece} stacked={view.stacked} roomy={columns < 0.5} onStep={go} onFull={viewer ? () => setFull(true) : null} />
            )}
          </AnimatePresence>
        </div>
      )}

      {viewer && (
        <Lightbox piece={full ? piece : null} onStep={go} onClose={() => setFull(false)} from={() => links.current[open]?.querySelector('.easel-face')} />
      )}
    </section>
  )
}
