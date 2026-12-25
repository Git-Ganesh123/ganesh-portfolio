import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { coverCrop, drawSketch } from './sketch.js'
import { brush, pencil } from './tools.js'

const COLS = 22
const ROWS = 14
const ENOUGH = 0.6 // how much a visitor covers before the rest fills itself in
const AUTO_MS = 1150
const FADE_MS = 520

const kinds = {
  brush: { tool: brush, sketch: 1, verb: 'Paint in' },
  pencil: { tool: pencil, sketch: 0.34, verb: 'Shade in' },
}

// A picture under a sheet of paper. Working over it with the tool reveals it; a
// tap, a click or Enter has it done. The real <img> is always underneath, so if
// the canvas can't run the picture simply shows.
export default function Painting({
  kind = 'brush', src, alt, size, title, done, auto = false, delay = 0, onDone, onOpen, position = [0.5, 0.3], className = '', style,
}) {
  const { tool: makeTool, sketch, verb } = kinds[kind]
  const reduced = useReducedMotion()
  const box = useRef(null)
  const picture = useRef(null)
  const sheet = useRef(null)
  const work = useRef(null)
  const press = useRef(null)
  const [ready, setReady] = useState(done)
  const [covered, setCovered] = useState(!done)
  const [clearing, setClearing] = useState(false)
  const report = useRef(onDone)
  report.current = onDone

  // Draw the paper once the piece is close to view.
  useEffect(() => {
    if (!covered) return
    let cancelled = false
    const prepare = async () => {
      try {
        const image = picture.current
        image.loading = 'eager'
        await image.decode()
        if (cancelled) return
        const canvas = sheet.current
        const { width, height } = box.current.getBoundingClientRect()
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        const ctx = canvas.getContext('2d')
        const crop = coverCrop(image.naturalWidth, image.naturalHeight, width, height, ...position)
        ctx.drawImage(drawSketch(image, crop, canvas.width, canvas.height, sketch), 0, 0, canvas.width, canvas.height)
        work.current = { ctx, tool: makeTool(ctx, canvas.width), cells: new Set(), last: null, frame: 0, finishing: false }
      } catch {
        setCovered(false)
        report.current?.()
      }
      if (!cancelled) setReady(true)
    }
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        prepare()
      },
      { rootMargin: '500px' },
    )
    near.observe(box.current)
    return () => {
      cancelled = true
      near.disconnect()
      cancelAnimationFrame(work.current?.frame)
      work.current = null
    }
    // The paper is drawn once for each mount; the room remounts pieces to reset.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const strokeTo = (x, y) => {
    const w = work.current
    const { width, height } = sheet.current
    if (w.last) w.tool.stroke(w.last[0], w.last[1], x, y)
    w.last = [x, y]
    const reach = w.tool.size * 0.42
    const [cw, ch] = [width / COLS, height / ROWS]
    for (let c = Math.max(0, Math.floor((x - reach) / cw)); c <= Math.min(COLS - 1, Math.floor((x + reach) / cw)); c++)
      for (let r = Math.max(0, Math.floor((y - reach) / ch)); r <= Math.min(ROWS - 1, Math.floor((y + reach) / ch)); r++)
        w.cells.add(r * COLS + c)
  }

  const clear = () => {
    setClearing(true)
    report.current?.()
  }

  // Works down the picture in long strokes, then lets the last of the paper go.
  const complete = () => {
    const w = work.current
    if (!w || w.finishing) return
    w.finishing = true
    if (reduced) {
      clear()
      return
    }
    const { width, height } = sheet.current
    const rows = Math.max(3, Math.ceil(height / (w.tool.size * 0.62)))
    const start = performance.now()
    let row = -1
    const tick = (now) => {
      const t = Math.min(1, (now - start) / AUTO_MS)
      const target = (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) * rows
      let from = w.at ?? 0
      while (from < target) {
        from = Math.min(target, from + 0.07)
        const r = Math.min(rows - 1, Math.floor(from))
        if (r !== row) {
          row = r
          w.last = null
          w.tool.lift()
        }
        const along = r % 2 ? 1 - (from - r) : from - r
        const x = (along * 1.2 - 0.1) * width
        strokeTo(x, ((r + 0.5) / rows) * height + Math.sin(along * 5 + r) * w.tool.size * 0.09)
      }
      w.at = from
      if (t < 1) w.frame = requestAnimationFrame(tick)
      else clear()
    }
    w.last = null
    w.frame = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (!auto || !covered || clearing) return
    if (!ready) {
      report.current?.() // out of view: it counts now, and paints when it is reached
      return
    }
    const timer = setTimeout(complete, reduced ? 0 : delay)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, ready])

  useEffect(() => {
    if (!clearing) return
    const timer = setTimeout(() => setCovered(false), FADE_MS)
    return () => clearTimeout(timer)
  }, [clearing])

  const onPointerMove = (e) => {
    const w = work.current
    if (!w || w.finishing || !covered) return
    const canvas = sheet.current
    const r = canvas.getBoundingClientRect()
    const scale = canvas.width / r.width
    for (const p of e.nativeEvent.getCoalescedEvents?.() ?? [e]) strokeTo((p.clientX - r.left) * scale, (p.clientY - r.top) * scale)
    if (w.cells.size >= COLS * ROWS * ENOUGH) complete()
  }
  const lift = () => {
    const w = work.current
    if (!w || w.finishing) return
    w.last = null
    w.tool.lift()
  }

  const onClick = (e) => {
    // Letting go after a drag also counts as a click, but it isn't one.
    const from = press.current
    if (from && e.detail && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) return
    if (covered && !clearing) complete()
    else onOpen?.()
  }

  return (
    <button
      ref={box}
      type="button"
      className={`painting painting-${kind} ${className}`}
      style={style}
      data-covered={covered && !clearing}
      aria-label={covered && !clearing ? `${verb} ${title}` : `Open ${title}`}
      onPointerDown={(e) => {
        press.current = [e.clientX, e.clientY]
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={lift}
      onPointerCancel={lift}
      onClick={onClick}
    >
      <img
        ref={picture}
        src={src}
        alt={alt}
        width={size[0]}
        height={size[1]}
        loading="lazy"
        draggable={false}
        style={{ objectPosition: position.map((p) => `${p * 100}%`).join(' '), visibility: ready ? undefined : 'hidden' }}
      />
      {covered && <canvas ref={sheet} aria-hidden="true" data-clearing={clearing} />}
    </button>
  )
}
