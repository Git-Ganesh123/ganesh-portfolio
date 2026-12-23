import { useCallback, useRef, useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import Reveal from '../components/Reveal.jsx'
import { artProjects } from '../data.js'

export default function Art() {
  const [index, setIndex] = useState(null)
  const opener = useRef(null)

  const close = useCallback(() => {
    setIndex(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }, [])

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Art</h1>
        <p>Mostly pencil and charcoal, sometimes paint. Pick a piece to see it up close.</p>
      </header>
      <div className="gallery">
        {artProjects.map((p, i) => (
          <Reveal key={p.id} className={`piece piece-${p.id}`}>
            <button
              type="button"
              onClick={(e) => {
                opener.current = e.currentTarget
                setIndex(i)
              }}
              aria-label={`Open ${p.title}`}
            >
              <span className="piece-frame">
                <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} />
              </span>
              <span className="piece-label">
                <strong>{p.title}</strong>
                <span className="muted">
                  {p.medium}, {p.date}
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
      <Lightbox items={artProjects} index={index} setIndex={setIndex} onClose={close} origin={opener} />
    </div>
  )
}
