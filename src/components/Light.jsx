// Panels floating off the wall with light behind them, in the colour of the room
// (`--glow`). Each panel is [x, y, width, height] in hundredths of the whole piece.
const whole = [[0, 0, 100, 100]]
const PIECES = {
  home: whole,
  cube: whole,
  experience: [[0, 52, 24, 48], [38, 26, 24, 74], [76, 0, 24, 100]],
  code: Array.from({ length: 9 }, (_, i) => [(i % 3) * 36, Math.floor(i / 3) * 36, 28, 28]),
  art: whole,
  design: [[36, 0, 64, 64], [0, 36, 64, 64]],
  contact: whole,
}

// The light is drawn on a copy underneath, so it falls on the wall and never on the
// panel next door.
export default function Light({ page }) {
  const panels = PIECES[page].map(([x, y, w, h], i) => (
    <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
  ))
  return (
    <div className="light" data-piece={page} aria-hidden="true">
      <div className="glow">{panels}</div>
      <div className="panels">{panels}</div>
    </div>
  )
}
