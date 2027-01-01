import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { jobs, pages, skills } from '../data.js'
import { href } from '../router.js'
import portrait from '../assets/img/portrait.webp'
import { isCurrent } from './JobLogo.jsx'
import Magnetic from './Magnetic.jsx'
import Relief from './Relief.jsx'

const rise = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0, 0, 1] } },
}
const stagger = { shown: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }

const doors = pages.filter((p) => p.invite)

// The whole home page: one view, with a door to each gallery. Point at a door and the panel
// behind Ganesh turns to the colour of that room. On a phone the text comes after the doors.
// `still` skips the entrance, for the copy that sits locked behind the cube.
export default function Hero({ still = false }) {
  const current = jobs.filter((j) => isCurrent(j)).map((j) => j.company)
  const [lit, setLit] = useState(null)
  // Each visit to the bar gets a fresh tile, so it appears under the pointer and only
  // slides from there on.
  const visit = useRef(0)
  const last = useRef(0)
  if (lit !== null) last.current = lit
  const light = (i) => {
    if (lit === null) visit.current += 1
    setLit(i)
  }

  return (
    <motion.section
      className="hero wrap"
      data-page={lit === null ? 'home' : doors[lit].key}
      variants={stagger}
      initial={still ? false : 'hidden'}
      animate="shown"
    >
      <div className="hero-copy">
        <motion.h1 variants={rise}>
          Ganesh
          <br /> <em>develops, draws</em>
          <br /> and <em>designs.</em>
        </motion.h1>
        <motion.p className="lead" variants={rise}>
          I study Computing and Software Systems at the University of Melbourne. I like making
          things, whether that ends up as an app, a brand or a charcoal drawing.
        </motion.p>
        {current.length > 0 && (
          <motion.p className="now mono" variants={rise}>
            Now at {current.join(' and ')}
          </motion.p>
        )}
      </div>
      <figure className="hero-portrait" data-still={still}>
        <Relief page="home" />
        <div className="person">
          <img src={portrait} alt="Ganesh in a dark blazer and white shirt" width="1200" height="1784" decoding="sync" />
        </div>
      </figure>
      <motion.nav className="doors glass" aria-label="Galleries" variants={rise} onPointerLeave={() => setLit(null)}>
        <span
          key={visit.current}
          className="tile"
          data-on={lit !== null}
          data-page={doors[last.current].key}
          style={{ '--at': last.current }}
          aria-hidden="true"
        />
        {doors.map((p, i) => (
          <Magnetic
            key={p.key}
            href={href(p.key)}
            data-page={p.key}
            data-lit={lit === i}
            className="door"
            pull={0.14}
            fixed
            onPointerEnter={(e) => e.pointerType === 'mouse' && light(i)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && light(i)}
            onBlur={() => setLit(null)}
          >
            <strong>{p.label}</strong>
            <span className="mono">{p.invite}</span>
          </Magnetic>
        ))}
      </motion.nav>
      <motion.dl className="skills" aria-label="Skills" variants={rise}>
        {Object.entries(skills).map(([name, items]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{items.join(', ')}</dd>
          </div>
        ))}
      </motion.dl>
    </motion.section>
  )
}
