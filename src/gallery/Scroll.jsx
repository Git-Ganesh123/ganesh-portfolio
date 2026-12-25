import { useEffect, useLayoutEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'

const settle = { type: 'spring', duration: 0.6, bounce: 0 }

// A rolled canvas on a rail. Pull the roll down, or tap it, to unroll the rest.
// The full height is always reserved, so nothing around it moves.
export default function Scroll({ name, peek, children, open, auto, delay = 0, onOpen, onClose, className = '' }) {
  const reduced = useReducedMotion()
  const sheet = useRef(null)
  const top = useRef(null)
  const sizes = useRef({ closed: 0, full: 1 })
  const drag = useRef(null)
  const shown = useMotionValue(0)
  const clipPath = useTransform(shown, (v) => `inset(0 0 calc(100% - ${Math.max(0, v)}px) 0)`)
  // The roll gets thinner as canvas comes off it.
  const thickness = useTransform(shown, (v) => 1 - 0.5 * Math.min(1, Math.max(0, v / sizes.current.full)))

  const isOpen = open || auto
  const target = () => (isOpen ? sizes.current.full : sizes.current.closed)

  useLayoutEffect(() => {
    let hung = false
    const measure = () => {
      sizes.current = { closed: top.current.offsetHeight, full: sheet.current.offsetHeight }
      if (!hung && !reduced && !isOpen) animate(shown, target(), { ...settle, duration: 0.9, delay })
      else if (!drag.current) shown.set(target())
      hung = true
    }
    const watch = new ResizeObserver(measure)
    watch.observe(sheet.current)
    return () => watch.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reduced])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const run = animate(shown, target(), reduced ? { duration: 0 } : { ...settle, delay: auto && !open ? delay : 0 })
    if (auto && !open) onOpen()
    return () => run.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const rest = (wantOpen) => {
    if (wantOpen === isOpen) animate(shown, target(), reduced ? { duration: 0 } : settle)
    else if (wantOpen) onOpen()
    else onClose()
  }

  const onPointerDown = (e) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    shown.stop()
    drag.current = { y: e.clientY, from: shown.get(), moved: false }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const by = e.clientY - d.y
    if (Math.abs(by) > 5) d.moved = true
    const { closed, full } = sizes.current
    const raw = d.from + by
    // It gives a little past either end.
    shown.set(raw > full ? full + (raw - full) * 0.12 : raw < closed ? closed + (raw - closed) * 0.25 : raw)
  }
  const onPointerUp = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    if (!d.moved) {
      rest(!isOpen)
      return
    }
    const { closed, full } = sizes.current
    // A clear pull either way is enough; it needn't go the whole distance.
    const went = (shown.get() - closed) / (full - closed)
    rest(isOpen ? went > 0.75 : went > 0.25)
  }

  return (
    <article className={`scroll ${className}`} data-open={isOpen}>
      <span className="scroll-rod" aria-hidden="true" />
      <div className="scroll-hang">
        <motion.div className="scroll-sheet" ref={sheet} style={{ clipPath }} onClick={() => !isOpen && onOpen()}>
          <div className="scroll-peek" ref={top}>{peek}</div>
          <div className="scroll-more">{children}</div>
        </motion.div>
        <motion.button
          type="button"
          className="scroll-roll"
          style={{ y: shown }}
          aria-expanded={isOpen}
          aria-label={`${isOpen ? 'Roll up' : 'Unroll'} ${name}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={(e) => !e.detail && rest(!isOpen)}
        >
          <motion.span style={{ scaleY: thickness }} />
        </motion.button>
      </div>
    </article>
  )
}
