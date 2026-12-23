import CodeCard from '../components/CodeCard.jsx'
import Hero from '../components/Hero.jsx'
import Jobs from '../components/Jobs.jsx'
import Reveal from '../components/Reveal.jsx'
import Tags from '../components/Tags.jsx'
import { codeProjects, education, LINKEDIN, skills, WCA } from '../data.js'
import { href } from '../router.js'
import marathon from '../assets/img/marathon.webp'
import awe from '../assets/img/awe.webp'

const featured = ['localheart', 'campus', 'pokeble'].map((id) => codeProjects.find((p) => p.id === id))

export default function Home({ still }) {
  return (
    <>
      <Hero still={still} />

      <section className="section wrap" aria-labelledby="experience">
        <div className="section-head">
          <h2 id="experience" tabIndex={-1}>Experience</h2>
          <a className="text-link" href={LINKEDIN} target="_blank" rel="noreferrer">See my LinkedIn</a>
        </div>
        <Jobs />
      </section>

      <section className="section wrap" aria-labelledby="work">
        <div className="section-head">
          <h2 id="work">Recent projects</h2>
          <a className="text-link" href={href('code')}>All code projects</a>
        </div>
        <div className="projects">
          {featured.map((p, i) => (
            <CodeCard key={p.id} project={p} className={i === 0 ? 'wide' : ''} />
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="life">
        <div className="section-head">
          <h2 id="life">Away from the desk</h2>
        </div>
        <div className="life">
          <Reveal className="life-card life-train">
            <img src={marathon} alt="Ganesh holding up a finisher medal after a race" width="900" height="1295" loading="lazy" />
            <div className="glass">
              <h3>Working out</h3>
              <p>I ran my first marathon, and the rest of the week is gym and football.</p>
            </div>
          </Reveal>
          <Reveal className="life-card life-cube" delay={0.08}>
            <a className="face" href={WCA} target="_blank" rel="noreferrer" aria-label="My World Cube Association profile">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={`mark mark-${i}`} />
              ))}
            </a>
            <div>
              <h3>Rubik’s cubes</h3>
              <p>I’m a ranked speedsolver, with a best official solve of 8.71 seconds.</p>
              <a className="text-link" href={WCA} target="_blank" rel="noreferrer">
                See my WCA profile
              </a>
            </div>
          </Reveal>
          <Reveal className="life-card life-art" delay={0.16}>
            <img src={awe} alt="Awe, a blue and violet painting of a frightened child" width="1130" height="1396" loading="lazy" />
            <div className="glass">
              <h3>Art</h3>
              <p>Graphite, charcoal and acrylic, up to four feet tall.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section wrap background">
        <div>
          <h2>Education</h2>
          <ul className="schools">
            {education.map((e) => (
              <Reveal as="li" key={e.school}>
                <h3>{e.school}</h3>
                <p className="muted">{e.description}</p>
                <p className="job-date">{e.date}</p>
              </Reveal>
            ))}
          </ul>
        </div>
        <div>
          <h2>Skills</h2>
          {Object.entries(skills).map(([name, items]) => (
            <Reveal key={name} className="skill">
              <h3>{name}</h3>
              <Tags items={items} label={`${name} skills`} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
