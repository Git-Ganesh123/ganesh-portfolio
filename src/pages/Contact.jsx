import { useState } from 'react'
import { ArrowOut, CubeMark, File, GitHub, LinkedIn, Mail, Phone } from '../components/Icons.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Relief from '../components/Relief.jsx'
import Reveal from '../components/Reveal.jsx'
import { href } from '../router.js'
import { EMAIL, GITHUB, LINKEDIN, PHONE, WCA } from '../data.js'
import Stand from '../gallery/Stand.jsx'
import marathon from '../assets/img/marathon.webp'

const links = [
  { href: `mailto:${EMAIL}`, label: EMAIL, icon: <Mail size={22} /> },
  { href: `tel:${PHONE.replaceAll(' ', '')}`, label: PHONE, icon: <Phone size={22} /> },
  { href: LINKEDIN, label: 'LinkedIn', icon: <LinkedIn size={22} /> },
  { href: href('resume'), label: 'Resume', icon: <File size={22} /> },
  { href: GITHUB, label: 'GitHub', icon: <GitHub size={22} /> },
  { href: WCA, label: 'World Cube Association', icon: <CubeMark size={22} /> },
]
// The filled cell rests here, and slides to whichever row is pointed at.
const MAIN = links.findIndex((l) => l.href === LINKEDIN)

export default function Contact() {
  const [lit, setLit] = useState(MAIN)

  return (
    <div className="wrap">
      <div className="contact">
        <header className="room-title">
          <h1>Say hello</h1>
          <p>Got a project, a role or a question about something here? Email, call or find me online.</p>
        </header>
        <div className="reach">
          <Relief page="contact" />
          <ul className="glass" onPointerLeave={() => setLit(MAIN)}>
            {links.map((l, i) => (
              <li key={l.label}>
                {i === 0 && <span className="reach-cell" style={{ '--at': lit }} aria-hidden="true" />}
                <Magnetic
                  href={l.href}
                  {...(l.href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })}
                  data-lit={lit === i}
                  pull={0.05}
                  fixed
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setLit(i)}
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && setLit(i)}
                  onBlur={() => setLit(MAIN)}
                >
                  {l.icon} {l.label} <ArrowOut />
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="away" aria-labelledby="life">
        <Reveal>
          <Stand w={400} h={320}>
            <img src={marathon} alt="Ganesh holding up a finisher medal after a race" width="900" height="1295" loading="lazy" />
          </Stand>
        </Reveal>
        <div>
          <h2 id="life">Away from the desk</h2>
          <dl className="facts">
            <div>
              <dt>Working out</dt>
              <dd>I ran my first marathon, and the rest of the week is gym and football.</dd>
            </div>
            <div>
              <dt>Rubik’s cubes</dt>
              <dd>I’m a ranked speedsolver, with a best official solve of 8.71 seconds.</dd>
            </div>
            <div>
              <dt>Art</dt>
              <dd>Graphite, charcoal and acrylic, up to four feet tall.</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  )
}
