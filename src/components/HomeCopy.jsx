import Backdrop from './Backdrop.jsx'
import Hero from './Hero.jsx'
import Nav from './Nav.jsx'

// The home page as a picture: it waits behind the cube. Put it inside `.behind`.
export default function HomeCopy() {
  return (
    <div className="behind-layer">
      <Backdrop />
      <Nav route="home" />
      <Hero still />
    </div>
  )
}
