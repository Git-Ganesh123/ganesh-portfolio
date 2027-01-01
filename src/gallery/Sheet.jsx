import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Expand } from '../components/Icons.jsx'
import { href } from '../router.js'

const turn = [0.25, 0, 0.1, 1]

// Beside the easel it swings out from the wall on the edge it shares with the painted panel.
// Under it, on an upright screen, it rises.
const beside = {
  away: { rotateY: 82, opacity: 0 },
  here: { rotateY: 0, opacity: 1, transition: { rotateY: { duration: 0.85, delay: 0.3, ease: turn }, opacity: { duration: 0.12, delay: 0.3 } } },
  gone: { rotateY: 82, opacity: 0, transition: { rotateY: { duration: 0.34, ease: [0.5, 0, 0.9, 0.5] }, opacity: { duration: 0.1, delay: 0.24 } } },
}
const under = {
  away: { y: 72, opacity: 0 },
  here: { y: 0, opacity: 1, transition: { y: { duration: 0.6, delay: 0.38, ease: turn }, opacity: { duration: 0.3, delay: 0.38 } } },
  gone: { y: 24, opacity: 0, transition: { duration: 0.18, ease: 'easeOut' } },
}

// What there is to say about the work on the easel.
const Sheet = forwardRef(function Sheet({ page, piece, stacked, roomy, onStep, onFull }, ref) {
  const { title, alt, line, text, more, note, links } = piece
  return (
    <motion.article
      ref={ref}
      className="sheet"
      tabIndex={-1}
      aria-labelledby="piece"
      variants={stacked ? under : beside}
      initial="away"
      animate="here"
      exit="gone"
    >
      <div className="sheet-bar">
        <a className="button small quiet" href={href(page)}>
          <span className="button-label"><ArrowLeft /> Back to the gallery</span>
        </a>
        <button type="button" className="icon-button quiet" onClick={() => onStep(-1)} aria-label="Previous"><ArrowLeft /></button>
        <button type="button" className="icon-button quiet" onClick={() => onStep(1)} aria-label="Next"><ArrowRight /></button>
      </div>
      <div key={piece.id} className="sheet-body">
        {alt && <span className="sheet-alt" role="img" aria-label={alt} />}
        <h2 id="piece">{title}</h2>
        {line && <p className="sheet-line">{line}</p>}
        {text && <p className="sheet-text" data-short={text.length < (roomy ? 165 : 126)}>{text}</p>}
        {more}
        <div className="sheet-foot">
          {note && <p className="mono">{note}</p>}
          {(links || onFull) && (
            <div className="actions">
              {links}
              {onFull && (
                <button type="button" className="button glass" onClick={onFull}>
                  <span className="button-label"><Expand /> See it full screen</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
})

export default Sheet
