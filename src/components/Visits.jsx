import { useEffect, useState } from 'react'
import { loadVisits } from '../visits.js'

// A live visit count. It shows nothing until there is a real number, so a
// blocked or failed request leaves no gap.
export default function Visits({ path, suffix = '' }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadVisits(path).then((n) => !cancelled && setCount(n))
    return () => {
      cancelled = true
    }
  }, [path])

  if (!count) return null
  return (
    <span className="visits">
      {count.toLocaleString('en-AU')} {count === 1 ? 'visit' : 'visits'}
      {suffix}
    </span>
  )
}
