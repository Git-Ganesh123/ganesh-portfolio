import { useRef } from 'react'

// Five wide brush strokes paint over the page, then carry on off the far side.
// Each change starts from the side the last one ended on, so the strokes are
// plain CSS transitions and can turn round part-way.
const STEP = 45
const BANDS = 5
export const COVER_MS = 380 + STEP * (BANDS - 1)

export default function PaintTransition({ covering, page, label }) {
  const side = useRef(-1)
  const was = useRef(covering)
  if (was.current !== covering) {
    was.current = covering
    if (!covering) side.current = -side.current
  }
  return (
    <div className="strokes" data-covering={covering} data-page={page} style={{ '--at': covering ? 0 : side.current }} aria-hidden="true">
      {Array.from({ length: BANDS }, (_, i) => (
        <div key={i} style={{ transitionDelay: `${i * STEP}ms` }} />
      ))}
      <span>{label}</span>
    </div>
  )
}
