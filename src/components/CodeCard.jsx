import Magnetic from './Magnetic.jsx'
import Reveal from './Reveal.jsx'
import Tags from './Tags.jsx'
import Visits from './Visits.jsx'
import { ArrowOut, GitHub } from './Icons.jsx'

export default function CodeCard({ project: p, className = '', eager = false }) {
  const main = p.live?.href ?? p.github
  return (
    <Reveal as="article" className={`project ${className}`}>
      <a className="project-media" href={main} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" style={{ '--ratio': p.size ? p.size[0] / p.size[1] : undefined }}>
        {p.image ? (
          <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} loading={eager ? 'eager' : 'lazy'} />
        ) : (
          <span className="rules">
            {p.rules.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </span>
        )}
      </a>
      <div className="project-body">
        <div className="project-head">
          <h2>{p.title}</h2>
          <span className="project-meta muted">
            {p.visits && <Visits path={p.visits} />}
            <span>{p.date}</span>
          </span>
        </div>
        <p className="project-line">{p.line}</p>
        <p className="muted">{p.description}</p>
        <Tags items={p.tags} label="Built with" />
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
