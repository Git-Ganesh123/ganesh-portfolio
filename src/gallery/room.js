import { useCallback, useState } from 'react'

// What has been revealed so far, kept while the visitor walks between rooms.
const seen = new Set()

export function useRoom(ids) {
  const [done, setDone] = useState(() => new Set(ids.filter((id) => seen.has(id))))
  const [all, setAll] = useState(false) // the visitor asked for the whole room
  const [round, setRound] = useState(0) // remounts every piece when the room is reset

  const finish = useCallback((id) => {
    seen.add(id)
    setDone((d) => (d.has(id) ? d : new Set(d).add(id)))
  }, [])

  const cover = useCallback((id) => {
    seen.delete(id)
    setAll(false)
    setDone((d) => {
      const next = new Set(d)
      next.delete(id)
      return next
    })
  }, [])

  const complete = done.size === ids.length

  const toggleAll = () => {
    if (!complete) {
      setAll(true)
      return
    }
    ids.forEach((id) => seen.delete(id))
    setDone(new Set())
    setAll(false)
    setRound((r) => r + 1)
  }

  return { done, all, round, finish, cover, complete, toggleAll, total: ids.length }
}
