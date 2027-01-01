import tall from '../assets/easel/shade-tall.webp'
import wide from '../assets/easel/shade-wide.webp'

// A black steel easel standing in a room with real depth: two front legs that meet above
// the work, a back leg, a ledge, and the soft shade it all throws on the floor.
// It is drawn around a work of `w` by `h`. LEDGE is how high off the floor the work stands.
export const LEDGE = 140
const SPREAD = 96 // from the middle to each front foot
const BACK = 150 // how far behind them the back leg stands
export const PEAK = 38 // how much of the easel shows above the tallest work in the room

export const heightFor = (tallest) => LEDGE + tallest + PEAK

export default function Easel({ w, h, height, children }) {
  const half = SPREAD + 12
  const leg = (s) => `M${half + s * 5} 5 ${half + s * SPREAD} ${height - 4}`
  const bar = SPREAD - ((SPREAD - 5) * 60) / height
  const shade = w > h ? wide : tall
  return (
    <>
      <img className="easel-shade" src={shade} alt="" width="720" height="540" />
      <i className="easel-back" style={{ top: h + LEDGE - height + 6, height: Math.hypot(height, BACK) - 8, '--lean': `${-Math.atan(BACK / height)}rad` }} />
      <svg className="easel-frame" width={half * 2} height={height} viewBox={`0 0 ${half * 2} ${height}`} style={{ marginLeft: -half }}>
        <path d={`M${half - bar} ${height - 60}H${half + bar}`} strokeWidth="4" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={leg(s)} strokeWidth="8" />
            <path className="easel-gleam" d={leg(s)} strokeWidth="1.5" transform="translate(-2.4)" />
            <path d={`M${half + s * SPREAD - 7} ${height - 3}h14`} strokeWidth="6" />
          </g>
        ))}
      </svg>
      <i className="easel-side" data-side="left" />
      <i className="easel-side" data-side="right" />
      <i className="easel-side" data-side="top" />
      <span className="easel-face">{children}</span>
      <i className="easel-ledge" />
    </>
  )
}
