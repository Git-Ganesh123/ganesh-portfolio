import { href } from '../router.js'
import Contact from './Contact.jsx'
import Magnetic from './Magnetic.jsx'
import Visits from './Visits.jsx'
import { PORTFOLIO_PATH } from '../visits.js'

export default function Footer() {
  return (
    <footer>
      <Contact />
      <div className="footer wrap">
        <div>
          <p className="footer-line">More to come.</p>
          <p className="footer-visits muted">
            <Visits path={PORTFOLIO_PATH} suffix=" to this site" />
          </p>
        </div>
        <Magnetic href={href('cube')} className="glass">
          Solve the cube again
        </Magnetic>
      </div>
    </footer>
  )
}
