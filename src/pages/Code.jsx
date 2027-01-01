import { ArrowOut, GitHub } from '../components/Icons.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import Visits from '../components/Visits.jsx'
import { codeProjects } from '../data.js'
import Easel from '../gallery/Easel.jsx'
import RoomHead from '../gallery/RoomHead.jsx'

function Project({ project: p, order }) {
  const wide = order === 0 // the main one; the rest hang in pairs
  const ratio = wide ? p.size[0] / p.size[1] : 16 / 9
  const href = p.live?.href ?? p.github // a private project has neither
  const Screen = href ? 'a' : 'div'
  const link = href && { href, target: '_blank', rel: 'noreferrer', 'aria-label': `Open ${p.title}` }

  return (
    <Reveal as="article" className={`project ${wide ? 'wide' : ''}`}>
      <Easel ratio={ratio}>
        <Screen className="screen" {...link} style={{ aspectRatio: ratio }}>
          {p.image ? (
            <img src={p.image} alt={p.alt} width={p.size[0]} height={p.size[1]} />
          ) : (
            <span className="lettering">
              {p.rules.map((rule) => (
                <span key={rule}>{rule}</span>
              ))}
            </span>
          )}
        </Screen>
      </Easel>
      <div className="wall-label">
        <h2>{p.title}</h2>
        <p className="project-line">{p.line}</p>
        <p className="muted">{p.description}</p>
        <p className="mono">
          {p.tags.join(', ')}. {p.date}.
          {p.visits && <> <Visits path={p.visits} /></>}
        </p>
        {p.note && <p className="mono">{p.note}</p>}
        {href && (
          <div className="actions">
            {p.live && (
              <Magnetic href={p.live.href} target="_blank" rel="noreferrer" className={wide ? 'primary small' : 'glass small'}>
                {p.live.label} <ArrowOut />
              </Magnetic>
            )}
            <Magnetic href={p.github} target="_blank" rel="noreferrer" className="glass small">
              <GitHub /> Code
            </Magnetic>
          </div>
        )}
      </div>
    </Reveal>
  )
}

export default function Code() {
  return (
    <div className="wrap">
      <RoomHead page="code" title="Code">Apps, games and tools I’ve designed and built.</RoomHead>
      <div className="projects">
        {codeProjects.map((p, i) => (
          <Project key={p.id} project={p} order={i} />
        ))}
      </div>
    </div>
  )
}
