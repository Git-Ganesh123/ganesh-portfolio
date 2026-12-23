import { EMAIL, GITHUB, LINKEDIN, PHONE, WCA } from '../data.js'
import Magnetic from './Magnetic.jsx'
import { ArrowOut, CubeMark, GitHub, LinkedIn, Mail, Phone } from './Icons.jsx'

// A button rather than a #contact link, because the hash holds the current page.
export const scrollToContact = () => {
  const heading = document.getElementById('contact')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  heading.closest('section').scrollIntoView({ behavior: calm ? 'instant' : 'smooth' })
  heading.focus({ preventScroll: true })
}

const links = [
  { href: `mailto:${EMAIL}`, label: EMAIL, icon: <Mail size={22} /> },
  { href: `tel:${PHONE.replaceAll(' ', '')}`, label: PHONE, icon: <Phone size={22} /> },
  { href: LINKEDIN, label: 'LinkedIn', icon: <LinkedIn size={22} /> },
  { href: GITHUB, label: 'GitHub', icon: <GitHub size={22} /> },
  { href: WCA, label: 'World Cube Association', icon: <CubeMark /> },
]

export default function Contact() {
  return (
    <section className="contact wrap" aria-labelledby="contact">
      <div className="contact-copy">
        <h2 id="contact" tabIndex={-1}>Say hello.</h2>
        <p>Got a project, a role or a question about something here? Email, call or find me online.</p>
      </div>
      <ul>
        {links.map((l) => (
          <li key={l.label}>
            <Magnetic href={l.href} {...(l.href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })} className="glass" pull={0.06}>
              {l.icon} {l.label} <ArrowOut />
            </Magnetic>
          </li>
        ))}
      </ul>
    </section>
  )
}
