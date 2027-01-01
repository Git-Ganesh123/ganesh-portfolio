import Reveal from '../components/Reveal.jsx'
import { designProjects } from '../data.js'
import Easel from '../gallery/Easel.jsx'
import RoomHead from '../gallery/RoomHead.jsx'

export default function Design() {
  return (
    <div className="wrap">
      <RoomHead page="design" title="Design work on the side">Product, brand and web work for real companies.</RoomHead>
      <div className="cases">
        {designProjects.map((p) => (
          <Reveal as="article" key={p.id} className="case" style={{ '--ratio': p.size[0] / p.size[1] }}>
            <Easel ratio={p.size[0] / p.size[1]}>
              <img src={p.image} alt={p.alt} width={p.size[0]} height={p.size[1]} />
            </Easel>
            <div className="wall-label">
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <p className="mono">
                {p.fields}, {p.date}. Made with {p.tools.join(', ')}.
              </p>
            </div>
            {p.fixes && (
              <div className="fixes">
                <h3>{p.fixesTitle}</h3>
                <dl className="facts">
                  {p.fixes.map(([problem, fix]) => (
                    <div key={problem}>
                      <dt>{problem}</dt>
                      <dd>{fix}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Reveal>
        ))}
      </div>
    </div>
  )
}
