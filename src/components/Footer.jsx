import { GITHUB, LINKEDIN } from '../data.js'
import { href } from '../router.js'
import Magnetic from './Magnetic.jsx'
import { GitHub, LinkedIn } from './Icons.jsx'

export default function Footer() {
  return (
    <footer className="footer wrap">
      <p className="footer-line">More to come.</p>
      <div className="actions">
        <Magnetic href={LINKEDIN} target="_blank" rel="noreferrer" className="primary">
          <LinkedIn /> Connect on LinkedIn
        </Magnetic>
        <Magnetic href={GITHUB} target="_blank" rel="noreferrer" className="glass">
          <GitHub /> GitHub
        </Magnetic>
        <Magnetic href={href('cube')} className="quiet">
          Solve the cube again
        </Magnetic>
      </div>
    </footer>
  )
}
