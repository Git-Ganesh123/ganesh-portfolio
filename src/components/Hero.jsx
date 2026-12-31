import { motion } from 'framer-motion'
import { jobs, pages } from '../data.js'
import { href } from '../router.js'
import portrait from '../assets/img/portrait.webp'
import { isCurrent } from './JobLogo.jsx'
import Magnetic from './Magnetic.jsx'

const rise = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0, 0, 1] } },
}
const stagger = { shown: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }

// The whole home page: one view, with a door to each gallery. `still` skips the
// entrance, for the copy that sits locked behind the cube.
export default function Hero({ still = false }) {
  const current = jobs.filter((j) => isCurrent(j)).map((j) => j.company)

  return (
    <motion.section className="hero wrap" variants={stagger} initial={still ? false : 'hidden'} animate="shown">
      <div className="hero-copy">
        <motion.h1 variants={rise}>
          Ganesh <em data-page="code">develops</em>, <em data-page="art">draws</em> and{' '}
          <em data-page="design">designs</em>.
        </motion.h1>
        <motion.p className="lead" variants={rise}>
          I study Computing and Software Systems at the University of Melbourne. I like making
          things, whether that ends up as an app, a brand or a charcoal drawing.
        </motion.p>
      </div>
      <figure className="hero-portrait" data-still={still}>
        <img src={portrait} alt="Ganesh in a dark blazer and white shirt" width="1000" height="1200" decoding="sync" />
        {current.length > 0 && <figcaption className="muted">Now at {current.join(' and ')}</figcaption>}
      </figure>
      <motion.nav className="doors" aria-label="Galleries" variants={rise}>
        {pages
          .filter((p) => p.invite)
          .map((p) => (
            <Magnetic key={p.key} href={href(p.key)} data-page={p.key} className="door glass" pull={0.14}>
              <strong>{p.label}</strong>
              <span>{p.invite}</span>
              <i aria-hidden="true" />
            </Magnetic>
          ))}
      </motion.nav>
    </motion.section>
  )
}
