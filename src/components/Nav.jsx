import { useState } from 'react'
import { motion } from 'framer-motion'
import { GITHUB, LINKEDIN, pages } from '../data.js'
import { href } from '../router.js'
import { scrollToContact } from './Contact.jsx'
import { CubeMark, GitHub, LinkedIn } from './Icons.jsx'

const Cell = () => (
  <motion.span
    className="menu-cell"
    layoutId="menu-cell"
    style={{ borderRadius: 12 }}
    transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
  />
)

export default function Nav({ route }) {
  const [hovered, setHovered] = useState(null)
  const lit = hovered ?? route

  return (
    <header className="topbar">
      <a className="brand glass" href={href('home')} aria-label="Ganesh, home">
        <CubeMark />
        <span>Ganesh</span>
      </a>
      <nav className="menu glass" aria-label="Main" onPointerLeave={() => setHovered(null)}>
        {pages.map((p) => (
          <a
            key={p.key}
            href={href(p.key)}
            aria-current={route === p.key ? 'page' : undefined}
            data-lit={lit === p.key}
            data-page={p.key}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(p.key)}
          >
            {lit === p.key && <Cell />}
            <span className="menu-label">{p.label}</span>
          </a>
        ))}
        <button
          type="button"
          data-lit={lit === 'contact'}
          data-page="home"
          onClick={scrollToContact}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered('contact')}
        >
          {lit === 'contact' && <Cell />}
          <span className="menu-label">Contact</span>
        </button>
      </nav>
      <div className="social">
        <a className="icon-button glass" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <LinkedIn size={20} />
        </a>
        <a className="icon-button glass" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
          <GitHub size={20} />
        </a>
      </div>
    </header>
  )
}
