import { motion } from 'framer-motion'
import { jobs } from '../data.js'
import { href } from '../router.js'
import portrait from '../assets/img/portrait.webp'
import { isCurrent, JobLogo } from './Jobs.jsx'
import Magnetic from './Magnetic.jsx'
import { ArrowRight } from './Icons.jsx'

const rise = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0, 0, 1] } },
}
const stagger = { shown: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }

// `still` skips the entrance, for the copy that sits locked behind the cube.
export default function Hero({ still = false }) {
  const current = jobs.filter((j) => isCurrent(j))

  return (
    <section className="hero wrap">
      <motion.div className="hero-copy" variants={stagger} initial={still ? false : 'hidden'} animate="shown">
        <motion.h1 variants={rise}>
          Ganesh{' '}
          <a href={href('code')} data-page="code">develops</a>,{' '}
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
        initial={still ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.2, 0, 0, 1] }}
      >
        <img src={portrait} alt="Ganesh in a dark blazer and white shirt" width="1000" height="1200" />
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
  )
}
