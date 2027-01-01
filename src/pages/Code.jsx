import { ArrowOut, GitHub } from '../components/Icons.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Visits from '../components/Visits.jsx'
import { codeProjects } from '../data.js'
import Room from '../gallery/Room.jsx'

const pieces = codeProjects.map((p, i) => ({
  id: p.id,
  title: p.title,
  ratio: p.size ? p.size[0] / p.size[1] : 16 / 9,
  size: i === 0 ? 1.16 : 1, // the main one
  alt: p.alt,
  face: p.image ? (
    <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} />
  ) : (
    <span className="lettering">
      {p.rules.map((rule) => (
        <span key={rule}>{rule}</span>
      ))}
    </span>
  ),
  detail: (
    <>
      <p className="sheet-line">{p.line}</p>
      <p className="sheet-text">{p.description}</p>
      <div className="sheet-foot">
        <p className="mono">
          {p.tags.join(', ')}. {p.date}.
          {p.visits && <> <Visits path={p.visits} /></>}
          {p.note && <><br />{p.note}</>}
        </p>
        {(p.live || p.github) && (
          <div className="actions">
            {p.live && (
              <Magnetic href={p.live.href} target="_blank" rel="noreferrer" className="primary">
                {p.live.label} <ArrowOut />
              </Magnetic>
            )}
            <Magnetic href={p.github} target="_blank" rel="noreferrer" className="glass">
              <GitHub /> Code
            </Magnetic>
          </div>
        )}
      </div>
    </>
  ),
}))

export default function Code() {
  return <Room page="code" title="Code" intro="Apps, games and tools I’ve designed and built. Pick one to see it up close." pieces={pieces} />
}
