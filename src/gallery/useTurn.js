import { useEffect, useRef, useState } from 'react'

const START = 8 // pixels a finger moves before it is turning the room, not tapping a work

// Turns a room of easels by hand: drag or swipe across it, or swipe sideways on a trackpad.
// `turn` is the easel in the middle. It follows the hand, then settles on the nearest one.
export default function useTurn({ count, loop, enabled, pitch }) {
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState(false)
  const drag = useRef(null)
  const wheel = useRef({ timer: 0 })
  const node = useRef(null)
  const limit = (t) => (loop ? t : Math.max(-0.35, Math.min(t, count - 0.65)))
  const settle = (t) => setTurn(loop ? Math.round(t) : Math.max(0, Math.min(Math.round(t), count - 1)))

  const onPointerDown = (e) => {
    node.current = e.currentTarget
    if (!enabled || e.button !== 0 || e.target.closest('.turner')) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: turn, moved: false, last: e.clientX, at: e.timeStamp, speed: 0 }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < START || Math.abs(dx) < Math.abs(e.clientY - d.y)) return
      d.moved = true
      setHeld(true)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const dt = Math.max(1, e.timeStamp - d.at)
    d.speed = 0.7 * ((e.clientX - d.last) / dt) + 0.3 * d.speed
    d.last = e.clientX
    d.at = e.timeStamp
    setTurn(limit(d.from - dx / pitch))
  }
  const end = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.moved) return
    setHeld(false)
    const thrown = e.timeStamp - d.at < 80 ? d.speed * 160 : 0 // where a flick would carry it
    settle(d.from - (d.last - d.x + thrown) / pitch)
  }
  // The click that ends a drag opens nothing.
  const onClickCapture = (e) => {
    if (!dragged.current) return
    dragged.current = false
    e.preventDefault()
    e.stopPropagation()
  }
  const dragged = useRef(false)
  useEffect(() => {
    if (held) dragged.current = true
    else if (dragged.current) {
      const timer = setTimeout(() => (dragged.current = false), 60)
      return () => clearTimeout(timer)
    }
  }, [held])

  const latest = useRef(null)
  latest.current = { enabled, pitch, limit, settle }
  useEffect(() => {
    const state = wheel.current
    const onWheel = (e) => {
      const { enabled, pitch, limit, settle } = latest.current
      const room = e.target.closest?.('.room')
      if (!enabled || !room || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault() // or the browser goes back a page
      setHeld(true)
      setTurn((t) => limit(t + e.deltaX / (pitch * 1.4)))
      clearTimeout(state.timer)
      state.timer = setTimeout(() => {
        setHeld(false)
        setTurn((t) => {
          settle(t)
          return t
        })
      }, 110)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      clearTimeout(state.timer)
    }
  }, [])

  return { turn, setTurn, held, onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onClickCapture }
}
