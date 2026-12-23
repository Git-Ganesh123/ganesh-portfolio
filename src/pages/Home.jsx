import { motion } from 'framer-motion'
import CodeCard from '../components/CodeCard.jsx'
import Jobs, { isCurrent, JobLogo } from '../components/Jobs.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import Tags from '../components/Tags.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import { codeProjects, education, jobs, skills } from '../data.js'
import { href } from '../router.js'
import portrait from '../assets/img/portrait.webp'
import marathon from '../assets/img/marathon.webp'
import awe from '../assets/img/awe.webp'

const rise = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0, 0, 1] } },
}
const stagger = { shown: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }

export default function Home() {
  const current = jobs.filter((j) => isCurrent(j))

  return (
    <>
      <section className="hero wrap">
        <motion.div className="hero-copy" variants={stagger} initial="hidden" animate="shown">
          <motion.h1 variants={rise}>
            Ganesh{' '}
            <a href={href('code')} data-page="code">builds</a>,{' '}
            <a href={href('art')} data-page="art">draws</a> and{' '}
            <a href={href('design')} data-page="design">designs</a>.
          </motion.h1>
          <motion.p className="lead" variants={rise}>
            I study Computing and Software Systems in the Bachelor of Design at the University of
            Melbourne, with my third year in 2027. I like making things, whether that ends up as an app, a brand or a charcoal
            drawing.
          </motion.p>
          <motion.div className="actions" variants={rise}>
            <Magnetic href={href('code')} className="primary">
              See my projects <ArrowRight />
            </Magnetic>
            <Magnetic href={href('art')} className="glass">
              Visit the gallery
            </Magnetic>
          </motion.div>
        </motion.div>
        <motion.div
          className="hero-portrait"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.2, 0, 0, 1] }}
        >
          <img src={portrait} alt="Ganesh in a dark blazer, smiling, in front of bookshelves" width="896" height="1195" />
          {current.length > 0 && (
            <div className="right-now glass">
              <h2>Right now</h2>
              <ul>
                {current.map((job) => (
                  <li key={job.id}>
                    <JobLogo job={job} />
                    <span>
                      <strong>{job.company}</strong>
                      <span>{job.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </section>

      <section className="section wrap" aria-labelledby="work">
        <div className="section-head">
          <h2 id="work">Recent projects</h2>
          <a className="text-link" href={href('code')}>All code projects</a>
        </div>
        <div className="projects">
          {codeProjects.slice(0, 3).map((p, i) => (
            <CodeCard key={p.id} project={p} className={i === 0 ? 'wide' : ''} />
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="jobs">
        <div className="section-head">
          <h2 id="jobs">Experience</h2>
        </div>
        <Jobs />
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
            <a className="face" href={href('cube')} aria-label="Go back and solve the cube">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={`mark mark-${i}`} />
              ))}
            </a>
            <div>
              <h3>Rubik’s cubes</h3>
              <p>I’m a ranked speedsolver. I even built my own timer, RuTimer.</p>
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
