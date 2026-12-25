import { ArrowOut, CubeMark, GitHub, LinkedIn, Mail, Phone } from '../components/Icons.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import { EMAIL, GITHUB, LINKEDIN, PHONE, WCA } from '../data.js'
import marathon from '../assets/img/marathon.webp'

const links = [
  { href: `mailto:${EMAIL}`, label: EMAIL, icon: <Mail size={22} /> },
  { href: `tel:${PHONE.replaceAll(' ', '')}`, label: PHONE, icon: <Phone size={22} /> },
  { href: LINKEDIN, label: 'LinkedIn', primary: true, icon: <LinkedIn size={22} /> },
  { href: GITHUB, label: 'GitHub', icon: <GitHub size={22} /> },
  { href: WCA, label: 'World Cube Association', icon: <CubeMark /> },
]

export default function Contact() {
  return (
    <div className="wrap">
      <div className="contact">
        <header className="room-head">
          <h1>Say hello</h1>
          <p>Got a project, a role or a question about something here? Email, call or find me online.</p>
        </header>
        <ul>
          {links.map((l) => (
            <li key={l.label}>
              <Magnetic href={l.href} {...(l.href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })} className={l.primary ? 'primary' : 'glass'} pull={0.06}>
                {l.icon} {l.label} <ArrowOut />
              </Magnetic>
            </li>
          ))}
        </ul>
      </div>

      <section className="away" aria-labelledby="life">
        <Reveal>
          <img src={marathon} alt="Ganesh holding up a finisher medal after a race" width="900" height="1295" loading="lazy" />
        </Reveal>
        <div>
          <h2 id="life">Away from the desk</h2>
          <h3>Working out</h3>
          <p>I ran my first marathon, and the rest of the week is gym and football.</p>
          <h3>Rubik’s cubes</h3>
          <p>I’m a ranked speedsolver, with a best official solve of 8.71 seconds.</p>
          <h3>Art</h3>
          <p>Graphite, charcoal and acrylic, up to four feet tall.</p>
        </div>
      </section>
    </div>
  )
}
