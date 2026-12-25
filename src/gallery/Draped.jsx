import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// A picture under a linen cloth, as it would hang before an opening. Pull the
// cloth sideways or down and it comes off; a tap or Enter drops it.
export default function Draped({ src, alt, size, title, done, auto, delay = 0, onDone }) {
  const reduced = useReducedMotion()
  const canvas = useRef(null)
  const cloth = useRef(null)
  const press = useRef(null)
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

  const letGo = () => cloth.current?.release()

  return (
    <div className="draped" data-covered={covered && !falling}>
      <img src={src} alt={alt} width={size[0]} height={size[1]} style={{ visibility: ready ? undefined : 'hidden' }} />
      {covered && (
        <>
          <canvas ref={canvas} aria-hidden="true" style={{ '--h': size[1] / size[0] }} data-falling={falling} />
          {!falling && (
            <button
              type="button"
              aria-label={`Unveil ${title}`}
              onPointerDown={(e) => {
                if (e.button) return
                e.currentTarget.setPointerCapture(e.pointerId)
                press.current = [e.clientX, e.clientY]
                if (!reduced) cloth.current?.grab(e.clientX, e.clientY)
              }}
              onPointerMove={(e) => cloth.current?.pull(e.clientX, e.clientY)}
              onPointerUp={letGo}
              onPointerCancel={letGo}
              onClick={(e) => {
                const from = press.current
                if (e.detail && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) return
                drop()
              }}
            />
          )}
        </>
      )}
    </div>
  )
}
