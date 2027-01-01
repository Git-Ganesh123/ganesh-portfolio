// A piece on the gallery wall, one for each room: plain white panels and one in the
// colour of the room (`--hue`). Each panel is [x, y, width, height] in hundredths of the
// whole piece, and the coloured one says so.
const PIECES = {
  home: [[0, 0, 100, 100, 'hue']],
  cube: [[0, 0, 100, 100]],
  experience: [[0, 52, 24, 48], [38, 26, 24, 74], [76, 0, 24, 100, 'hue']],
  code: Array.from({ length: 9 }, (_, i) => [(i % 3) * 36, Math.floor(i / 3) * 36, 28, 28, i === 2 && 'hue']),
  art: [[0, 0, 82, 82], [52, 52, 48, 48, 'hue']],
  design: [[36, 0, 64, 64, 'hue'], [0, 36, 64, 64]],
  contact: [[0, 0, 100, 100, 'hue']],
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
