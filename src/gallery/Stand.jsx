import Easel from './Easel.jsx'
import { heightFor } from './plan.js'

// One easel by itself, turned a little to the side, for a picture that belongs to no room.
export default function Stand({ w, h, children }) {
  const tall = heightFor([{ h }])
  return (
    <div className="single" style={{ '--w': w, '--h': h, '--tall': tall }}>
      <div className="stand">
        <div className="work">
          <Easel w={w} h={h} height={tall}>{children}</Easel>
        </div>
      </div>
    </div>
  )
}
