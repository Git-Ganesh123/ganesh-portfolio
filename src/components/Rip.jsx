import { useState } from 'react'
import Resume from '../pages/Resume.jsx'

// One ragged tear from top to bottom, as [across in px, down in %]. The bare paper
// showing along it is a little wider than the print.
const seam = Array.from({ length: 41 }, (_, i) => [
  Math.round(26 * Math.sin(i * 0.42) + 9 * Math.sin(i * 2.7) + 6 * Math.sin(i * 5.3)),
  i * 2.5,
])
const edge = (side, spare) =>
  seam.map(([x, y], i) => `calc(50% + ${x - side * spare * (5 + 4 * Math.sin(i * 3.1))}px) ${y}%`)
const cut = (side, spare = 0) => {
  const outer = side < 0 ? '0' : '100%'
  return { clipPath: `polygon(${outer} 0, ${edge(side, spare).join(', ')}, ${outer} 100%)` }
}

// The resume, `at` the spot it was left, torn in two over whatever comes next. It
// shows as a crack until `open`, then the halves pull apart.
export default function Rip({ at, open }) {
  // Ends with its own animation, not a timer, which a slow cube start could outrun.
  const [done, setDone] = useState(false)
  if (done) return null

  return (
    <div className="rip" data-open={open} aria-hidden="true" onAnimationEnd={() => setDone(true)}>
      {[-1, 1].map((side) => (
        <div key={side} className="rip-half" data-side={side < 0 ? 'left' : 'right'} inert="">
          <div className="rip-paper" style={cut(side, 1)} />
          <div className="rip-print" style={cut(side)}>
            <Resume zoom={at.zoom} at={at} />
          </div>
        </div>
      ))}
    </div>
  )
}
