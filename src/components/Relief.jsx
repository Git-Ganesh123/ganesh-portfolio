// A piece of painted panels, one for each room. Each panel is [x, y, width, height] in
// hundredths of the whole piece. `hue` ones are in the colour of the room, the rest white.
const PIECES = {
  home: [[0, 0, 100, 100, 'hue']],
  contact: [[0, 0, 100, 100, 'hue']],
  experience: [[0, 52, 24, 90], [38, 26, 24, 116], [76, 0, 24, 142]],
  code: Array.from({ length: 9 }, (_, i) => [(i % 3) * 36, Math.floor(i / 3) * 36, 28, 28]),
  art: [[0, 0, 82, 82], [52, 52, 48, 48, 'hue']],
  design: [[36, 0, 64, 64, 'hue'], [0, 36, 64, 64]],
}

export default function Relief({ page }) {
  return (
    <div className="relief" data-piece={page} aria-hidden="true">
      {PIECES[page].map(([x, y, w, h, hue], i) => (
        <i key={i} data-hue={Boolean(hue)} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
      ))}
    </div>
  )
}
