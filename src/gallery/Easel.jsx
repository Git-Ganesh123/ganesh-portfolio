import tall from '../assets/easel/shade-tall.webp'
import wide from '../assets/easel/shade-wide.webp'

// A black steel easel: two front legs that meet above the work, a back leg and a ledge. It is
// a set of flat pieces, back to front, and the stylesheet gives each its place in the room.
// LEDGE is how high off the floor the work stands.
export const LEDGE = 140
export const SPREAD = 96 // from the middle to each front foot
const BACK = 150 // how far behind them the back leg stands
export const PEAK = 38 // how much of the easel shows above the tallest work in the room

// The soft shade that an easel and its work throw on the floor, to the right of them.
export const Shade = ({ w, h }) => <img className="easel-shade" src={w > h ? wide : tall} alt="" width="720" height="540" />

// `link` makes the work a link, with these props.
export default function Easel({ height, link, children }) {
  const Work = link ? 'a' : 'div'
  const half = SPREAD + 12
  const leg = (s) => `M${half + s * 5} 5 ${half + s * SPREAD} ${height - 4}`
  const bar = SPREAD - ((SPREAD - 5) * 60) / height
  return (
    <>
      <i className="easel-back" style={{ height: Math.hypot(height, BACK) - 8, '--lean': `${-Math.atan(BACK / height)}rad` }} />
      <i className="easel-side" data-side="left" />
      <i className="easel-side" data-side="right" />
      <Work className="work" {...link}>
        <span className="easel-front">
          <svg className="easel-frame" viewBox={`0 0 ${half * 2} ${height + 2}`} style={{ '--half': half }}>
            <path d={`M${half - bar} ${height - 60}H${half + bar}`} strokeWidth="4" />
            {[-1, 1].map((s) => (
              <g key={s}>
                <path d={leg(s)} strokeWidth="8" />
                <path className="easel-gleam" d={leg(s)} strokeWidth="1.5" transform="translate(-2.4)" />
                <path d={`M${half + s * SPREAD - 7} ${height - 3}h14`} strokeWidth="6" />
              </g>
            ))}
          </svg>
          <span className="easel-face">{children}</span>
          <i className="easel-ledge" />
        </span>
      </Work>
      <i className="easel-side" data-side="top" />
    </>
  )
}
