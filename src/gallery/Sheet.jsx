import { forwardRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Expand } from '../components/Icons.jsx'
import { href } from '../router.js'

const ease = [0.3, 0.7, 0, 1]

// Beside the easel it slides out from behind the painted panel. Under it, on an upright
// screen, it rises a little.
const beside = {
  away: { clipPath: 'inset(0% 100% 0% 0%)' },
  here: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.5, delay: 0.1, ease } },
  gone: { clipPath: 'inset(0% 100% 0% 0%)', transition: { duration: 0.24, ease: 'easeOut' } },
}
const under = {
  away: { y: 28, opacity: 0 },
  here: { y: 0, opacity: 1, transition: { duration: 0.4, delay: 0.14, ease } },
  gone: { y: 12, opacity: 0, transition: { duration: 0.16, ease: 'easeOut' } },
}

// What there is to say about the work on the easel.
const Sheet = forwardRef(function Sheet({ page, piece, stacked, roomy, onStep, onFull }, ref) {
  const { title, alt, line, text, more, note, links } = piece
  // The first one waits for the page to slide out. Moving on from it, there is no wait.
  const [first, setFirst] = useState(piece)
  if (first && first !== piece) setFirst(null)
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
        <button type="button" className="icon-button painted" onClick={() => onStep(-1)} aria-label="Previous"><ArrowLeft size={20} /></button>
        <button type="button" className="icon-button painted" onClick={() => onStep(1)} aria-label="Next"><ArrowRight size={20} /></button>
      </div>
      <div key={piece.id} className="sheet-body" data-next={!first}>
        {alt && <span className="sheet-alt" role="img" aria-label={alt} />}
        <h1 id="piece">{title}</h1>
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
