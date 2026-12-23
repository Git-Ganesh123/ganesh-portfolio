import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const LIFE = 380

// A hairline of paint that dries behind the brush cursor. The brush itself is a
// native CSS cursor (see index.css), so it never lags the pointer.
export default function BrushTrail() {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine || reduced) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let points = []
    let frame = 0

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas.width = window.innerWidth * ratio
      canvas.height = window.innerHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const draw = (now) => {
      points = points.filter((p) => now - p.t < LIFE)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#1F6BFF'
      for (let i = 2; i < points.length; i++) {
        const [a, b, c] = [points[i - 2], points[i - 1], points[i]]
        const life = 1 - (now - c.t) / LIFE
        ctx.globalAlpha = life * 0.38
        ctx.lineWidth = 0.4 + life * 2
        ctx.beginPath()
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
        ctx.stroke()
      }
      frame = points.length ? requestAnimationFrame(draw) : 0
    }

    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      points.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      frame ||= requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [reduced])

  return <canvas ref={ref} className="trail" aria-hidden="true" />
}
