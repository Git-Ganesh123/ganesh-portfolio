import { useCallback, useRef, useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import Reveal from '../components/Reveal.jsx'
import { artProjects } from '../data.js'
import Easel from '../gallery/Easel.jsx'
import RoomHead from '../gallery/RoomHead.jsx'

export default function Art() {
  const [index, setIndex] = useState(null)
  const opener = useRef(null)

  const close = useCallback(() => {
    setIndex(null)
    requestAnimationFrame(() => opener.current?.querySelector('button')?.focus({ preventScroll: true }))
  }, [])

  return (
    <div className="wrap">
      <RoomHead page="art" title="Art">Mostly pencil and charcoal, sometimes paint. Pick a piece to see it up close.</RoomHead>
      <div className="gallery">
        {artProjects.map((p, i) => (
          <Reveal as="figure" key={p.id} className="piece" id={`piece-${p.id}`} style={{ '--ratio': p.size[0] / p.size[1] }}>
            <Easel ratio={p.size[0] / p.size[1]}>
              <button
                type="button"
                aria-label={`Open ${p.title}`}
                onClick={() => {
                  opener.current = document.getElementById(`piece-${p.id}`)
                  setIndex(i)
                }}
              >
                <img src={p.image} alt={p.title} width={p.size[0]} height={p.size[1]} />
              </button>
            </Easel>
            <figcaption>
              <strong>{p.title}</strong>
              <span className="mono">
                {p.medium}, {p.date}
              </span>
            </figcaption>
          </Reveal>
        ))}
      </div>
      <Lightbox items={artProjects} index={index} setIndex={setIndex} onClose={close} origin={opener} />
    </div>
  )
}
