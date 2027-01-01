import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Close } from './Icons.jsx'

// A work at the full size of the screen. `from` finds where it hangs, which it grows out of.
export default function Lightbox({ piece, onStep, onClose, from }) {
  const open = Boolean(piece)
  const closeButton = useRef(null)
  const picture = useRef(null)
  const reduced = useReducedMotion()
  const origin = useRef(from)
  origin.current = from

  // Measured by hand rather than with layoutId, so it can be closed or stepped at any
  // point on the way.
  useLayoutEffect(() => {
    const was = origin.current()?.getBoundingClientRect()
    if (!open || reduced || !was) return
    const to = picture.current.getBoundingClientRect()
    const x = was.left + was.width / 2 - (to.left + to.width / 2)
    const y = was.top + was.height / 2 - (to.top + to.height / 2)
    const growing = animate(
      picture.current,
      { x: [x, 0], y: [y, 0], scale: [was.height / to.height, 1] },
      { type: 'spring', duration: 0.5, bounce: 0 },
    )
    return () => growing.stop()
  }, [open, reduced])

  useEffect(() => {
    if (!open) return
    const root = document.getElementById('root')
    const before = document.activeElement
    root.inert = true
    document.documentElement.classList.add('locked')
    closeButton.current?.focus({ preventScroll: true })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      root.inert = false
      document.documentElement.classList.remove('locked')
      before?.focus({ preventScroll: true })
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="lightbox"
          className="lightbox"
          data-page="art"
          role="dialog"
          aria-modal="true"
          aria-label={piece.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <div className="lightbox-stage">
            <img
              ref={picture}
              src={piece.image}
              alt={piece.title}
              width={piece.size[0]}
              height={piece.size[1]}
              style={{ aspectRatio: `${piece.size[0]} / ${piece.size[1]}`, '--ratio': piece.size[0] / piece.size[1] }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="lightbox-panel glass" onClick={(e) => e.stopPropagation()}>
            <div aria-live="polite">
              <h2>{piece.title}</h2>
              <p className="mono">
                {piece.medium}, {piece.date}
              </p>
            </div>
            <div className="lightbox-controls">
              <button type="button" className="icon-button" onClick={() => onStep(-1)} aria-label="Previous piece">
                <ArrowLeft />
              </button>
              <button type="button" className="icon-button" onClick={() => onStep(1)} aria-label="Next piece">
                <ArrowRight />
              </button>
              <button ref={closeButton} type="button" className="icon-button" onClick={onClose} aria-label="Close">
                <Close />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
