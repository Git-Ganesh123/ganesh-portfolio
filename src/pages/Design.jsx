import { designProjects } from '../data.js'
import Room from '../gallery/Room.jsx'

const pieces = designProjects.map((p) => ({
  id: p.id,
  title: p.title,
  ratio: p.size[0] / p.size[1],
  alt: p.alt,
  face: <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} />,
  detail: (
    <>
      <p className="sheet-text">{p.description}</p>
      {p.fixes && (
        <>
          <h3>{p.fixesTitle}</h3>
          <dl className="facts">
            {p.fixes.map(([problem, fix]) => (
              <div key={problem}>
                <dt>{problem}</dt>
                <dd>{fix}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <div className="sheet-foot">
        <p className="mono">
          {p.fields}, {p.date}. Made with {p.tools.join(', ')}.
        </p>
      </div>
    </>
  ),
}))

export default function Design() {
  return (
    <Room page="design" title="Design work on the side" intro="Product, brand and web work for real companies. Pick one to see it up close." pieces={pieces} area={275} step={30} />
  )
}
