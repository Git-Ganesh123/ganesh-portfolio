import Reveal from '../components/Reveal.jsx'
import Tags from '../components/Tags.jsx'
import { designProjects } from '../data.js'

export default function Design() {
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Design</h1>
        <p>Product, brand and web work for real companies.</p>
      </header>
      <div className="cases">
        {designProjects.map((p, i) => (
          <Reveal as="article" key={p.id} className={`case case-${p.id}`}>
            <div className="case-media">
              <img src={p.image} alt={p.alt} width={p.size[0]} height={p.size[1]} loading={i ? 'lazy' : 'eager'} />
            </div>
            <div className="case-body glass">
              <h2>{p.title}</h2>
              <p className="project-line">{p.description}</p>
              <p className="muted">
                {p.fields}, {p.date}
              </p>
              <Tags items={p.tools} label="Made with" />
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
