import { pages } from '../data.js'
import { href } from '../router.js'
import { PORTFOLIO_PATH } from '../visits.js'
import { ArrowRight } from './Icons.jsx'
import Magnetic from './Magnetic.jsx'
import Visits from './Visits.jsx'

// Each gallery leads into the next, and the last one back to the cube.
export default function Footer({ page }) {
  const next = pages[pages.findIndex((p) => p.key === page) + 1]
  return (
    <footer className="footer wrap">
      <p className="muted">
        <Visits path={PORTFOLIO_PATH} suffix=" to this site" />
      </p>
      {next ? (
        <Magnetic href={href(next.key)} data-page={next.key} className="next" pull={0.14}>
          <span className="muted">Next</span> <strong>{next.label}</strong> <ArrowRight />
        </Magnetic>
      ) : (
        <Magnetic href={href('cube')} className="glass">
          Solve the cube again
        </Magnetic>
      )}
    </footer>
  )
}
