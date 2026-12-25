import { useEffect, useState } from 'react'
import { ArrowOut, GitHub } from '../components/Icons.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import Visits from '../components/Visits.jsx'
import { codeProjects } from '../data.js'
import Painting from '../gallery/Painting.jsx'
import RoomHead from '../gallery/RoomHead.jsx'
import { useRoom } from '../gallery/room.js'

const ids = codeProjects.map((p) => p.id)

// A project without a screenshot gets a canvas with its own words on it.
async function letter(lines) {
  await document.fonts.load('600 120px "Funnel Display Variable"').catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 900
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#1b4fc4'
  ctx.fillRect(0, 0, 1600, 900)
  ctx.fillStyle = '#fff'
  ctx.font = '600 92px "Funnel Display Variable", sans-serif'
  ctx.letterSpacing = '-2px'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => ctx.fillText(line, 120, 450 + (i - (lines.length - 1) / 2) * 128))
  return canvas.toDataURL('image/png')
}

function useLettering(lines) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    if (!lines) return
    let cancelled = false
    letter(lines).then((url) => !cancelled && setSrc(url))
    return () => {
      cancelled = true
    }
  }, [lines])
  return src
}

function Project({ project: p, room, order }) {
  const wide = order === 0 // the main one; the rest hang in pairs
  const lettering = useLettering(p.rules)
  const src = p.image ?? lettering
  const size = p.size ?? [1600, 900]
  const ratio = wide ? size[0] / size[1] : 16 / 9

  return (
    <Reveal as="article" className={`project ${wide ? 'wide' : ''}`}>
      <div className="canvas frame" style={{ aspectRatio: ratio }}>
        {src && (
          <Painting
            src={src}
            alt={p.alt ?? p.rules.join(' ')}
            size={size}
            title={p.title}
            done={room.done.has(p.id)}
            auto={room.all}
            delay={order * 160}
            onDone={() => room.finish(p.id)}
            onOpen={() => window.open(p.live?.href ?? p.github, '_blank', 'noopener')}
          />
        )}
      </div>
      <div className="wall-label">
        <h2>{p.title}</h2>
        <p className="project-line">{p.line}</p>
        <p className="muted">{p.description}</p>
        <p className="medium">
          {p.tags.join(', ')}. {p.date}.
          {p.visits && <> <Visits path={p.visits} /></>}
        </p>
        <div className="actions">
          {p.live && (
            <Magnetic href={p.live.href} target="_blank" rel="noreferrer" className="primary small">
              {p.live.label} <ArrowOut />
            </Magnetic>
          )}
          <Magnetic href={p.github} target="_blank" rel="noreferrer" className="glass small">
            <GitHub /> Code
          </Magnetic>
        </div>
      </div>
    </Reveal>
  )
}

export default function Code() {
  const room = useRoom(ids)
  return (
    <div className="wrap">
      <RoomHead title="Code" room={room} past="painted" action="Paint them all" reset="Back to sketches">
        Apps, games and tools I’ve built, sketched out and waiting for paint. One brush across brings it to life.
      </RoomHead>
      <div className="projects" key={room.round}>
        {codeProjects.map((p, i) => (
          <Project key={p.id} project={p} room={room} order={i} />
        ))}
      </div>
    </div>
  )
}
