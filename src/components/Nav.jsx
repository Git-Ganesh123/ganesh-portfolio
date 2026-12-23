import { useState } from 'react'
import { motion } from 'framer-motion'
import { GITHUB, LINKEDIN, pages } from '../data.js'
import { href, openExperience, scrollToSection } from '../router.js'
import { CubeMark, GitHub, LinkedIn } from './Icons.jsx'

// Pages, plus the two sections people look for most.
const [home, ...others] = pages
const items = [
  home,
  { key: 'experience', label: 'Experience', open: openExperience },
  ...others,
  { key: 'contact', label: 'Contact', open: () => scrollToSection('contact') },
]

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
        {items.map(({ key, label, open }) => {
          const Item = open ? 'button' : 'a'
          return (
            <Item
              key={key}
              {...(open
                ? { type: 'button', onClick: open }
                : { href: href(key), 'aria-current': route === key ? 'page' : undefined })}
              data-lit={lit === key}
              data-page={open ? 'home' : key}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(key)}
            >
              {lit === key && <Cell />}
              <span className="menu-label">{label}</span>
            </Item>
          )
        })}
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
