import { useState } from 'react'
import { motion } from 'framer-motion'
import { GITHUB, LINKEDIN, pages } from '../data.js'
import { href } from '../router.js'
import { CubeMark, GitHub, LinkedIn } from './Icons.jsx'

export default function Nav({ route }) {
  const [hovered, setHovered] = useState(null)
  const lit = hovered ?? route

  return (
    <header className="topbar">
      <a className="brand glass" href={href('cube')} aria-label="Ganesh, back to the cube">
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
            {lit === p.key && (
              <motion.span
                className="menu-cell"
                layoutId="menu-cell"
                style={{ borderRadius: 12 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
              />
            )}
            <span className="menu-label">{p.label}</span>
          </a>
        ))}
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
