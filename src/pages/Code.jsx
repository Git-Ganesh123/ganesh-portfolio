import CodeCard from '../components/CodeCard.jsx'
import { codeProjects } from '../data.js'

export default function Code() {
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Code</h1>
        <p>Apps, games and tools I’ve built, most of them open for you to try.</p>
      </header>
      <div className="projects">
        {codeProjects.map((p, i) => (
          <CodeCard key={p.id} project={p} className={i === 0 || i === codeProjects.length - 1 ? 'wide' : ''} eager={i < 2} />
        ))}
      </div>
    </div>
  )
}
