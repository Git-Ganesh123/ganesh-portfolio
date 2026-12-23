import { href } from '../router.js'
import Contact from './Contact.jsx'
import Magnetic from './Magnetic.jsx'

export default function Footer() {
  return (
    <footer>
      <Contact />
      <div className="footer wrap">
        <p className="footer-line">More to come.</p>
        <Magnetic href={href('cube')} className="glass">
          Solve the cube again
        </Magnetic>
      </div>
    </footer>
  )
}
