import Backdrop from './Backdrop.jsx'
import Hero from './Hero.jsx'
import Nav from './Nav.jsx'

// The home page as a picture: it waits behind the cube, and flashes through the
// glitches on the resume page. Put it inside `.behind`.
export default function HomeCopy() {
  return (
    <div className="behind-layer">
      <Backdrop page="home" />
      <Nav route="home" />
      <Hero still />
    </div>
  )
}
