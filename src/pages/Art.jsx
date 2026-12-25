import { useCallback, useRef, useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import Reveal from '../components/Reveal.jsx'
import { artProjects } from '../data.js'
import Painting from '../gallery/Painting.jsx'
import RoomHead from '../gallery/RoomHead.jsx'
import { useRoom } from '../gallery/room.js'

const ids = artProjects.map((p) => p.id)

export default function Art() {
  const room = useRoom(ids)
  const [index, setIndex] = useState(null)
  const opener = useRef(null)

  const close = useCallback(() => {
    setIndex(null)
    requestAnimationFrame(() => opener.current?.querySelector('button')?.focus({ preventScroll: true }))
  }, [])

  return (
    <div className="wrap">
      <RoomHead title="Art" room={room} past="drawn" action="Draw them all" reset="Back to blank paper">
        Mostly pencil and charcoal, sometimes paint. Shade over a sheet to draw the piece, then open it up close.
      </RoomHead>
      <div className="gallery" key={room.round}>
        {artProjects.map((p, i) => (
          <Reveal as="figure" key={p.id} className={`piece piece-${p.id}`} id={`piece-${p.id}`}>
            <div className="piece-frame">
              <Painting
                kind="pencil"
                src={p.image}
                alt=""
                size={p.size}
                title={p.title}
                style={{ aspectRatio: `${p.size[0]} / ${p.size[1]}` }}
                done={room.done.has(p.id)}
                auto={room.all}
                delay={i * 160}
                onDone={() => room.finish(p.id)}
                onOpen={() => {
                  opener.current = document.getElementById(`piece-${p.id}`)
                  setIndex(i)
                }}
              />
            </div>
            <figcaption>
              <strong>{p.title}</strong>
              <span className="muted">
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
