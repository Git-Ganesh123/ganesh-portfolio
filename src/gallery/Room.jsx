import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from '../components/Icons.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Relief from '../components/Relief.jsx'
import { pages } from '../data.js'
import { href, usePiece } from '../router.js'
import Easel, { Shade } from './Easel.jsx'
import { plan, sized } from './plan.js'
import Sheet from './Sheet.jsx'
import useTurn from './useTurn.js'

const clamp = (min, v, max) => Math.max(min, Math.min(v, max))
// The box a work is open in, and everything else that answers a click by itself.
const taken = (el) => el.closest?.('.paint, .sheet, .work, .lightbox, nav, a, button')

// A round room of easels. The one that is picked glides out of the row to stand in front of
// the painted panel, which the banner grows into, and its description slides out beside it.
// Each of `pieces` has an id, a title, the ratio of its face, and what Sheet says about it.
export default function Room({ page, title, intro, hint, pieces, area = 235, step = 26, columns = 0.54, viewer = false }) {
  const chosen = usePiece()
  const open = pieces.findIndex((p) => p.id === chosen)
  const piece = pieces[open]
  const room = useRef(null)
  const banner = useRef(null)
  const sheet = useRef(null)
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
  const move = useRef(null)
  const { turn, setTurn, held, ...hands } = useTurn({
    count,
    loop,
    enabled: ring && !piece,
    pitch: view?.pitch,
    onSwipe: piece && !full ? (n) => move.current(n) : null,
  })

  const middle = view?.all ? (count - 1) / 2 : turn
  const spots = pieces.map((_, i) => (loop ? i - middle - count * Math.round((i - middle) / count) : i - middle))
  // An easel that goes round the back of the room jumps there, out of sight.
  const was = useRef(spots)
  const jumps = spots.map((k, i) => Math.abs(k - was.current[i]) > count / 2)
  // One that is opened from out of sight, by its address, fades in where it will stand.
  const from = useRef(-1)
  const { fades, left } = useMemo(
    () => ({ fades: Math.abs(was.current[open]) > (view?.reach ?? 0) + 0.6, left: from.current }),
    [open], // as things were when it was opened
  )
  useEffect(() => {
    was.current = spots
  })
  // The row stays as it was behind the picked easel. Moving on from there, or arriving from
  // outside, turns the hidden room so that the easel has its place in view to go back to.
  useEffect(() => {
    if (open >= 0) setTurn(from.current >= 0 || Math.abs(was.current[open]) > (view?.reach ?? 0) ? open : Math.round)
    from.current = open
  }, [open, view, setTurn])

  const [taught, setTaught] = useState(false) // has the visitor moved on by themselves yet?
  const go = useCallback(
    (n) => {
      setTaught(true)
      if (open >= 0) window.location.hash = href(page, pieces[(open + n + count) % count].id)
      else setTurn((t) => (loop ? Math.round(t) + n : clamp(0, Math.round(t) + n, count - 1)))
    },
    [open, page, pieces, count, loop, setTurn],
  )
  move.current = go

  // Until the visitor turns the room, the bar under it says that it can be swiped. Soon after
  // they arrive the row also gives a short pull to one side, to show it.
  const still = useReducedMotion()
  const pointing = useRef(false)
  useEffect(() => {
    if (held) setTaught(true)
  }, [held])
  const teach = ring && open < 0 && !taught
  useEffect(() => {
    if (!teach || still) return
    let back
    const pull = setTimeout(() => {
      if (pointing.current) return
      setTurn((t) => t + 0.3)
      back = setTimeout(() => setTurn(Math.round), 460)
    }, 1300)
    return () => {
      clearTimeout(pull)
      clearTimeout(back)
    }
  }, [teach, still, setTurn])

  // A click anywhere off the box goes back to the gallery too, unless it was made to drop
  // some selected text.
  useEffect(() => {
    if (open < 0 || full) return
    let from = null
    const onDown = (e) => {
      from = e.button === 0 && !taken(e.target) && window.getSelection().isCollapsed ? e : null
    }
    const onClick = (e) => {
      const off = from && !taken(e.target) && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) < 8
      from = null
      if (off) window.location.hash = href(page)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('click', onClick)
    }
  }, [open, full, page])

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
    } else {
      setFull(false)
      links.current[last.current]?.focus({ preventScroll: true })
    }
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' })
    last.current = open
  }, [open, piece, page])

  // The easel under the pointer, which steps forward. A browser draws each easel once, at its
  // size in the row, and stretches that as it comes closer. So the one that may be picked next
  // is drawn again at its size up close, and shrunk to fit.
  const [near, setNear] = useState(-1)
  pointing.current = near >= 0
  const [fine, setFine] = useState(open)
  const next = open >= 0 ? open : near
  useEffect(() => {
    if (next >= 0) setFine(next)
  }, [next])

  const shown = loop ? ((Math.round(middle) % count) + count) % count : Math.round(middle)

  const lean = (e) => {
    if (e.pointerType !== 'mouse' || held) return
    for (const scene of room.current.querySelectorAll('.scene')) {
      scene.style.setProperty('--lean-x', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
      scene.style.setProperty('--lean-y', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
    }
  }

  const world = view && { top: view.eye, transform: `scale(${view.u})` }
  const places = view && spots.map((k, i) => ({
    className: 'spot',
    'data-shown': piece ? i === open : view.all || Math.abs(k) < view.reach + (view.reach > 1 ? 0.6 : 1.6),
    'data-jump': i === open ? fades : jumps[i] && i !== left,
    'data-picked': i === open,
    style: {
      '--w': works[i].w,
      '--h': works[i].h,
      '--tall': view.tall,
      '--at': i === open ? view.views[i].place : view.place(k),
      '--step': !piece && i === near ? '36px' : '0px',
      zIndex: i === open ? 99 : 20 + Math.round(k),
    },
  }))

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
        <div className="room-view room-floor" aria-hidden="true">
          <div className="scene">
            <div className="world" style={world}>
              {pieces.map((p, i) => (
                <div key={p.id} {...places[i]}>
                  <Shade {...works[i]} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view && (
        <div className="room-view">
          <div className="scene">
            <ul className="world" style={world}>
              {pieces.map((p, i) => {
                const k = spots[i]
                return (
                  <li
                    key={p.id}
                    {...places[i]}
                    data-named={!view.solo || Math.abs(k) < 0.5}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(i)}
                    onPointerLeave={() => setNear(-1)}
                  >
                    <Easel
                      height={view.tall}
                      link={{
                        ref: (el) => (links.current[i] = el),
                        href: href(page, p.id),
                        style: {
                          '--near-size': Math.max(view.fine, i === open || i === fine ? view.views[i].s : 1),
                          '--side': clamp(-1, k / 2, 1),
                        },
                        'aria-label': p.named ? undefined : p.title,
                        'aria-hidden': piece ? true : undefined,
                        tabIndex: piece ? -1 : undefined,
                        draggable: false,
                        'data-zoom': viewer && i === open,
                        onFocus: (e) => ring && !piece && e.currentTarget.matches(':focus-visible') && setTurn((t) => t + k),
                        onClick: (e) => {
                          if (!piece) return
                          e.preventDefault()
                          setFull(viewer)
                        },
                      }}
                    >
                      {p.face}
                    </Easel>
                    {!p.named && (
                      <span className="work-name" aria-hidden="true" style={{ '--under': view.name(k) }} onClick={() => links.current[i].click()}>{p.title}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
          {ring && (
            <div className="turner glass" data-away={Boolean(piece)} data-taught={taught} inert={piece ? '' : undefined}>
              <span className="turner-paint" aria-hidden="true"><i /><i /></span>
              <button type="button" className="icon-button" onClick={() => go(-1)} aria-label="Previous"><ArrowLeft size={22} /></button>
              <div className="turner-middle" aria-hidden="true">
                <span className="turner-hint" onClick={() => go(1)}>Swipe to see more</span>
                <div className="cells" style={{ '--at': shown }}>
                  {pieces.map((p, i) => (
                    <i key={p.id} onClick={() => setTurn((t) => t + spots[i])} />
                  ))}
                </div>
              </div>
              <button type="button" className="icon-button" onClick={() => go(1)} aria-label="Next"><ArrowRight size={22} /></button>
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
