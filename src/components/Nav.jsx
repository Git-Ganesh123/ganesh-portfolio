import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { GITHUB, LINKEDIN, pages } from '../data.js'
import { href } from '../router.js'
import { CubeMark, GitHub, LinkedIn } from './Icons.jsx'

const Cell = () => (
  <motion.span
    className="menu-cell"
    layoutId="menu-cell"
    style={{ borderRadius: 11 }}
    transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
  />
)

export default function Nav({ route }) {
  const [hovered, setHovered] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const lit = hovered ?? route

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="topbar" data-scrolled={scrolled}>
      <div className="wrap">
        <a className="brand glass" href={href('home')} aria-label="Ganesh, home">
          <CubeMark />
          <span>Ganesh</span>
        </a>
        <nav className="menu glass" aria-label="Main" data-page={lit} onPointerLeave={() => setHovered(null)}>
          {pages.map(({ key, label }) => (
            <a
              key={key}
              href={href(key)}
              aria-current={route === key ? 'page' : undefined}
              data-lit={lit === key}
              data-page={key}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(key)}
            >
              {lit === key && <Cell />}
              <span className="menu-label">{label}</span>
            </a>
          ))}
        </nav>
        <div className="social">
          <a className="button primary linkedin" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="Connect on LinkedIn">
            <LinkedIn size={18} /> <span>LinkedIn</span>
          </a>
          <a className="icon-button glass" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHub size={20} />
          </a>
        </div>
      </div>
    </header>
  )
}
