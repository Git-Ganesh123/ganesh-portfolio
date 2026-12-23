// Nine cells, like one face of the cube, close over the page and open again.
// They are plain CSS transitions, so changing page mid-way just turns them round.
const STEP = 32
export const COVER_MS = 320 + STEP * 4 + 40

const cells = Array.from({ length: 9 }, (_, i) => ({ row: Math.floor(i / 3), col: i % 3 }))

export default function CellTransition({ covering, page, label }) {
  return (
    <div className="cells" data-covering={covering} data-page={page} aria-hidden="true">
      {cells.map(({ row, col }, i) => (
        <div key={i} className="cell" style={{ transitionDelay: `${(row + col) * STEP}ms` }}>
          {i === 4 && <span>{label}</span>}
        </div>
      ))}
    </div>
  )
}
