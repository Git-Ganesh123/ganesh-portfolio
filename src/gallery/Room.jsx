import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '../components/Icons.jsx'
import Relief from '../components/Relief.jsx'
import { href, usePiece } from '../router.js'
import Easel, { heightFor, LEDGE, PEAK } from './Easel.jsx'
import useTurn from './useTurn.js'

// The room, in page pixels before it is scaled to the screen. The easels stand on a circle
// and face its middle. The visitor looks in from outside it, from a little above the works.
const EYE = 1500 // from the visitor to the screen
const DEPTH = 375 // from the screen to the easel in the middle
const RADIUS = 812
const TILT = 4 // degrees the picked work stays turned, toward its description
const RAD = Math.PI / 180

const scaleAt = (degrees) => EYE / (EYE + DEPTH - RADIUS * (1 - Math.cos(degrees * RAD)))
const clamp = (min, v, max) => Math.max(min, Math.min(v, max))

// Every work covers the same area, whatever its shape, so none shouts over the others.
const sized = ({ ratio, size = 1 }, area) => ({
  w: Math.round(area * size * Math.sqrt(ratio)),
  h: Math.round((area * size) / Math.sqrt(ratio)),
})

// Where everything goes for one size of window.
function plan({ width, height, left, top, wrap, banner }, { count, area, step, columns }, tall, works) {
  const stacked = width < 900 || width < height
  const wide = width >= 1000
  const all = wide && count <= 6
  const reach = all ? (count - 1) / 2 : wide ? 2 : 1 // easels in full view on each side of the middle

  // The arc is as large as the width or the height allows, whichever runs out first.
  const outer = reach * step
  const across = width < 600 ? area * 1.72 : 2 * (RADIUS * Math.sin(outer * RAD) * scaleAt(outer) + area * (all ? 0.68 : 0.4))
  const room = height - (top + banner) - 80 // under the banner, less the names at the outer feet
  const near = scaleAt(Math.min(outer, 52))
  const far = EYE / (EYE + DEPTH)
  const u = Math.min(width / across, room / (near * tall + (near - far) * 200))
  // The higher the visitor's eye, the deeper the arc on the screen. It uses up the height that is left.
  const above = clamp(200, (room / u - near * tall) / Math.max(near - far, 0.02), 440)
  const spare = Math.max(0, room - u * (near * tall + (near - far) * above))
  const eye = top + banner + 16 + spare * 0.45 - far * u * above

  // Up close: the work in front of a panel of the room's colour, and its description beside it.
  const column = stacked ? wrap : Math.round(wrap * columns)
  const panel = stacked ? 0 : clamp(380, height - top - 234, 660)
  const views = works.map(({ w, h }) => {
    const s = stacked
      ? Math.min((column - 48) / w, (height * 0.44) / h, 360 / h)
      : Math.min((column - 88) / w, (panel - 108) / h)
    const tip = Math.max(PEAK * s * 0.8, 40)
    const y = stacked ? top + 64 + tip + (h * s) / 2 : top + panel / 2
    const scale = s / u
    return {
      s,
      x: (left + column / 2 - width / 2) / u / scale,
      y: (y - eye) / u / scale + LEDGE + h / 2 - (above + tall),
      z: EYE * (1 - 1 / scale),
      panel: stacked ? tip + h * s + 56 : panel,
    }
  })
  return { u, eye, floor: above + tall, reach, wide, all, stacked, column, views, pitch: RADIUS * step * RAD * far * u }
}

export default function Room({ page, title, intro, pieces, area = 235, step = 26, columns = 0.54, onZoom }) {
  const chosen = usePiece()
  const open = pieces.findIndex((p) => p.id === chosen)
  const room = useRef(null)
  const banner = useRef(null)
  const sheet = useRef(null)
  const links = useRef([])
  const drift = useRef(null)
  const [box, setBox] = useState(null)

  const count = pieces.length
  const works = useMemo(() => pieces.map((p) => sized(p, area)), [pieces, area])
  const tall = heightFor(Math.max(...works.map((w) => w.h)))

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

  const view = useMemo(() => box && plan(box, { count, area, step, columns }, tall, works), [box, count, area, step, columns, tall, works])
  const ring = Boolean(view) && !view.all // more easels than fit, so the room can be turned
  const loop = ring && count >= 2 * view.reach + 3 // and enough of them to go all the way round
  const { turn, setTurn, held, ...hands } = useTurn({ count, loop, enabled: ring && open < 0, pitch: view?.pitch })

  useEffect(() => {
    if (open >= 0) setTurn(open)
  }, [open, setTurn])

  const middle = open >= 0 ? open : view?.all ? (count - 1) / 2 : turn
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
      else setTurn((t) => (loop ? t + n : clamp(0, t + n, count - 1)))
    },
    [open, page, pieces, count, loop, setTurn],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.lightbox')) return
      if (e.key === 'Escape' && open >= 0) window.location.hash = href(page)
      if (e.key === 'ArrowLeft' && (open >= 0 || ring)) go(-1)
      if (e.key === 'ArrowRight' && (open >= 0 || ring)) go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, ring, go, page])

  // Opening a work moves the reader to its description, and closing it back to its easel.
  const last = useRef(open)
  useEffect(() => {
    if (last.current === open) return
    if (open >= 0) {
      sheet.current?.focus({ preventScroll: true })
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' })
    } else links.current[last.current]?.focus({ preventScroll: true })
    last.current = open
  }, [open])

  const piece = pieces[open]
  const near = view?.views[open]
  // A browser draws each easel once, at its size in the room, and stretches that as the camera
  // comes closer. So the picked one is drawn again at its size up close, and shrunk to fit.
  const [fine, setFine] = useState(open)
  useEffect(() => {
    if (open >= 0) setFine(open)
  }, [open])
  const panel = near?.panel ?? view?.views[0].panel
  const shown = loop ? ((Math.round(middle) % count) + count) % count : Math.round(middle)

  return (
    <section
      ref={room}
      className="room"
      data-open={Boolean(piece)}
      data-stacked={view?.stacked}
      data-held={held}
      style={view && { '--stage': `${box.height}px`, '--column': `${view.column}px`, '--panel': `${panel}px`, '--top': `${box.top}px`, '--roll': box.banner / panel }}
      {...hands}
      onPointerMove={(e) => {
        hands.onPointerMove(e)
        if (e.pointerType !== 'mouse' || !drift.current) return
        drift.current.style.setProperty('--lean-x', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        drift.current.style.setProperty('--lean-y', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      }}
    >
      <div className="room-view">
        {view && <div className="paint wrap" aria-hidden="true"><i /></div>}
        <header ref={banner} className="banner wrap">
          <div className="banner-title">
            <h1>{title}</h1>
            <p>{intro}</p>
          </div>
          <Relief page={page} />
        </header>
        {view && (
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
                      data-shown={piece ? i === open : Math.abs(k) < view.reach + (view.wide ? 0.6 : 1.6)}
                      data-jump={jumps[i]}
                      style={{
                        '--turn': `${k * step}deg`,
                        '--side': clamp(-1, k / 2, 1),
                        transform: `translate3d(0, ${view.floor}px, ${RADIUS - DEPTH}px) rotateY(${-k * step}deg) translateZ(${-RADIUS}px)`,
                      }}
                    >
                      <a
                        ref={(el) => (links.current[i] = el)}
                        className="work"
                        href={href(page, p.id)}
                        draggable={false}
                        tabIndex={piece ? -1 : undefined}
                        aria-hidden={piece ? true : undefined}
                        data-zoom={Boolean(piece && onZoom)}
                        style={{ width: w, height: h, left: -w / 2, top: -h - LEDGE, '--fine': i === open || i === fine ? view.views[i].s : 1 }}
                        onFocus={(e) => ring && !piece && e.currentTarget.matches(':focus-visible') && setTurn((t) => t + k)}
                        onClick={(e) => {
                          if (!piece) return
                          e.preventDefault()
                          onZoom?.(i)
                        }}
                      >
                        <Easel w={w} h={h} height={tall}>{p.face}</Easel>
                        {!p.named && <span className="work-name">{p.title}</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
              </div>
            </div>
          </div>
        )}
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

      {piece && near && (
        <div className="detail wrap">
          {piece.alt && <div className="detail-work" role="img" aria-label={piece.alt} />}
          <article ref={sheet} className="sheet" tabIndex={-1} aria-labelledby="piece">
            <div className="sheet-bar">
              <a className="button small quiet" href={href(page)}>
                <span className="button-label"><ArrowLeft /> Back to the gallery</span>
              </a>
              <button type="button" className="icon-button quiet" onClick={() => go(-1)} aria-label="Previous"><ArrowLeft /></button>
              <button type="button" className="icon-button quiet" onClick={() => go(1)} aria-label="Next"><ArrowRight /></button>
            </div>
            <div key={piece.id} className="sheet-body">
              <h2 id="piece">{piece.title}</h2>
              {piece.detail}
            </div>
          </article>
        </div>
      )}
    </section>
  )
}
