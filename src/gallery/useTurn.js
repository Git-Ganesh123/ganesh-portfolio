import { useEffect, useRef, useState } from 'react'

const START = 8 // pixels a finger moves before it is turning the room, not tapping a work
const FAR = 60 // pixels that make a swipe from one open work to the next
const GIVE = 0.3 // how much of that the easel follows

// Turns a room of easels by hand: drag or swipe across it, or swipe sideways on a trackpad.
// `turn` is the easel in the middle. It follows the hand, then settles on the nearest one.
// While a work is open there is `onSwipe`, which gets 1 or -1 to move on by one work.
export default function useTurn({ count, loop, enabled, pitch, onSwipe }) {
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState(false)
  const drag = useRef(null)
  const wheel = useRef({ timer: 0, at: 0, size: 0, sum: 0, done: false })
  const limit = (t) => (loop ? t : Math.max(-0.35, Math.min(t, count - 0.65)))
  const settle = (t) => setTurn(loop ? Math.round(t) : Math.max(0, Math.min(Math.round(t), count - 1)))

  const onPointerDown = (e) => {
    if ((!enabled && !onSwipe) || e.button !== 0 || e.target.closest('.turner')) return
    if (onSwipe && e.pointerType === 'mouse' && e.target.closest('.sheet')) return // there a mouse selects text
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
    if (onSwipe) e.currentTarget.style.setProperty('--pull', `${(dx * GIVE).toFixed(1)}px`)
    else setTurn(limit(d.from - dx / pitch))
  }
  const end = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (!d.moved) return
    setHeld(false)
    e.currentTarget.style.removeProperty('--pull')
    const thrown = e.timeStamp - d.at < 80 ? d.speed * 160 : 0 // where a flick would carry it
    const far = d.last - d.x + thrown
    if (!onSwipe) settle(d.from - far / pitch)
    else if (Math.abs(far) > FAR && e.type !== 'pointercancel') onSwipe(far < 0 ? 1 : -1)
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
  latest.current = { enabled, onSwipe, pitch, limit, settle }
  useEffect(() => {
    const state = wheel.current
    const onWheel = (e) => {
      const { enabled, onSwipe, pitch, limit, settle } = latest.current
      const room = e.target.closest?.('.room')
      if ((!enabled && !onSwipe) || !room || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault() // or the browser goes back a page
      if (onSwipe) {
        // One work for each swipe, however long the trackpad glides on after it. A new swipe
        // comes after a pause, or is a fresh push.
        const size = Math.abs(e.deltaX)
        if (e.timeStamp - state.at > 160 || (state.done && size > state.size * 1.6 + 6)) Object.assign(state, { sum: 0, done: false })
        Object.assign(state, { at: e.timeStamp, size, sum: state.sum + e.deltaX })
        if (!state.done && Math.abs(state.sum) > FAR) {
          state.done = true
          onSwipe(Math.sign(state.sum))
        }
        return
      }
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
