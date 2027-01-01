import legs from '../assets/easel/easel-legs.webp'
import mast from '../assets/easel/easel-mast.webp'

// Work standing on a black steel easel. The easel is two pictures, the post above and the
// ledge and legs below; the work hides the join, so one easel fits any shape.
// `ratio` is the work's width over its height, and sets how wide the easel is.
export default function Easel({ ratio, children }) {
  return (
    <div className="easel" style={{ '--ratio': ratio }}>
      <img className="easel-mast" src={mast} alt="" width="38" height="187" />
      <div className="easel-work">{children}</div>
      <div className="easel-legs">
        <img src={legs} alt="" width="1064" height="502" />
      </div>
    </div>
  )
}
