import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Close } from './Icons.jsx'

export default function Lightbox({ items, index, setIndex, onClose, origin }) {
  const open = index !== null
  const item = open ? items[index] : null
  const closeButton = useRef(null)
  const picture = useRef(null)
  const reduced = useReducedMotion()

  // The picture grows out of the piece that was picked. Measured by hand rather
  // than with layoutId, so it can be closed or stepped at any point on the way.
  useLayoutEffect(() => {
    const from = origin.current?.querySelector('button img')?.getBoundingClientRect()
    if (!open || reduced || !from) return
    const to = picture.current.getBoundingClientRect()
    const x = from.left + from.width / 2 - (to.left + to.width / 2)
    const y = from.top + from.height / 2 - (to.top + to.height / 2)
    const growing = animate(
      picture.current,
      { x: [x, 0], y: [y, 0], scale: [from.width / to.width, 1] },
      { type: 'spring', duration: 0.45, bounce: 0 },
    )
    return () => growing.stop()
  }, [open, origin, reduced])

  useEffect(() => {
    if (!open) return
    const root = document.getElementById('root')
    root.inert = true
    document.documentElement.classList.add('locked')
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      root.inert = false
      document.documentElement.classList.remove('locked')
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const step = (n) => setIndex((i) => (i + n + items.length) % items.length)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', onClose)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', onClose)
    }
  }, [open, items.length, onClose, setIndex])

  const step = (n) => setIndex((index + n + items.length) % items.length)

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="lightbox"
          className="lightbox"
          data-page="art"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <div className="lightbox-stage">
            <img
              ref={picture}
              src={item.image}
              alt={item.title}
              width={item.size[0]}
              height={item.size[1]}
              style={{ aspectRatio: `${item.size[0]} / ${item.size[1]}`, '--ratio': item.size[0] / item.size[1] }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div className="lightbox-panel glass" onClick={(e) => e.stopPropagation()}>
            <div aria-live="polite">
              <h2>{item.title}</h2>
              <p className="mono">
                {item.medium}, {item.date}
              </p>
              <p>{item.description}</p>
            </div>
            <div className="lightbox-controls">
              <button type="button" className="icon-button" onClick={() => step(-1)} aria-label="Previous piece">
                <ArrowLeft />
              </button>
              <button type="button" className="icon-button" onClick={() => step(1)} aria-label="Next piece">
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
