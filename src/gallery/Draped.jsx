import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// A picture under a velvet cover, as it would hang before an opening. Pull the
// cover down or aside and it comes off; a tap or Enter drops it.
export default function Draped({ src, alt, size, title, done, auto, delay = 0, onDone, onOpen }) {
  const reduced = useReducedMotion()
  const canvas = useRef(null)
  const cloth = useRef(null)
  const press = useRef(null)
  const handle = useRef(null)
  const [covered, setCovered] = useState(!done)
  const [ready, setReady] = useState(done)
  const [falling, setFalling] = useState(false)
  const report = useRef(onDone)
  report.current = onDone

  useEffect(() => {
    if (!covered) return
    let cancelled = false
    const hang = async () => {
      try {
        const { Cloth } = await import('./Cloth.js')
        if (cancelled) return
        cloth.current = new Cloth(canvas.current, {
          ratio: size[0] / size[1],
          onFall: () => {
            setFalling(true)
            report.current()
          },
          onGone: () => setCovered(false),
        })
      } catch {
        // No WebGL: the picture is simply on show.
        if (cancelled) return
        setCovered(false)
        report.current()
      }
      setReady(true)
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        hang()
      },
      { rootMargin: '400px' },
    )
    near.observe(canvas.current)
    const resized = new ResizeObserver(() => cloth.current?.resize())
    resized.observe(canvas.current)
    return () => {
      cancelled = true
      near.disconnect()
      resized.disconnect()
      cloth.current?.dispose()
      cloth.current = null
    }
  }, [covered, size])

  const drop = () => {
    if (falling || !cloth.current) return
    if (!reduced) {
      cloth.current.fall(true)
      return
    }
    setCovered(false)
    report.current()
  }

  useEffect(() => {
    if (!auto || !covered) return
    if (!ready) {
      report.current() // out of view: it counts now, and drops when it is reached
      return
    }
    const timer = setTimeout(drop, delay)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, ready])

  // A finger moving down over a covered piece pulls the cover instead of
  // scrolling. Moving up still scrolls on. Only a listener that isn't passive can
  // decide that in every browser.
  const hidden = covered && !falling
  const hiddenNow = useRef(hidden)
  hiddenNow.current = hidden
  useEffect(() => {
    const el = handle.current
    if (!el) return
    let start = null
    let pulling = false
    const onStart = (e) => {
      start = hiddenNow.current && e.touches.length === 1 ? e.touches[0] : null
      pulling = false
    }
    const onMove = (e) => {
      if (!start || !e.cancelable) return
      pulling ||= e.touches[0].clientY > start.clientY || Math.abs(e.touches[0].clientX - start.clientX) > Math.abs(e.touches[0].clientY - start.clientY)
      if (pulling) e.preventDefault()
    }
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
    }
    // Attached for good: the cover falls mid-pull, and the page must not start
    // scrolling under the same finger.
  }, [])

  const letGo = () => cloth.current?.release()

  return (
    <div className="draped" data-covered={hidden}>
      <img className="frame" src={src} alt={alt} width={size[0]} height={size[1]} style={{ visibility: ready ? undefined : 'hidden' }} />
      {covered && <canvas ref={canvas} aria-hidden="true" style={{ '--h': size[1] / size[0] }} data-falling={falling} />}
      {(hidden || onOpen) && (
        <button
          ref={handle}
          type="button"
          aria-label={hidden ? `Unveil ${title}` : `Open ${title}`}
          onPointerDown={(e) => {
            if (e.button) return
            press.current = [e.clientX, e.clientY]
            if (!hidden) return
            e.currentTarget.setPointerCapture(e.pointerId)
            if (!reduced) cloth.current?.grab(e.clientX, e.clientY)
          }}
          onPointerMove={(e) => cloth.current?.pull(e.clientX, e.clientY)}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onClick={(e) => {
            const from = press.current
            if (e.detail && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) return
            if (hidden) drop()
            else onOpen?.()
          }}
        />
      )}
    </div>
  )
}
