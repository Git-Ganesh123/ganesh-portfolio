// The two things a visitor works with. Each lifts the paper off the finished
// picture: `size` is its reach and `stroke` draws one step of its path.

// A flat brush: many bristles side by side, some dry, so a stroke has streaks.
export function brush(ctx, width) {
  const size = Math.max(56, Math.min(width * 0.17, 210))
  const bristles = Array.from({ length: 46 }, (_, i) => {
    const across = (i / 45) * 2 - 1
    const edge = Math.abs(across)
    return {
      at: (across * size) / 2 + (Math.random() - 0.5) * 3,
      lead: (Math.random() - 0.5) * size * 0.2,
      width: (size / 46) * (1.1 + Math.random() * 1.5) * (edge > 0.86 ? 0.5 : 1),
      wet: edge > 0.8 ? 0.15 + Math.random() * 0.5 : 0.45 + Math.random() * 0.55,
    }
  })
  let angle = null
  return {
    size,
    lift: () => (angle = null),
    stroke(x0, y0, x1, y1) {
      const heading = Math.atan2(y1 - y0, x1 - x0)
      if (angle === null) angle = heading
      // The brush turns after the hand, the way real bristles drag round.
      const turn = Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle))
      const before = angle
      angle += turn * 0.3
      const [s0, c0, s1, c1] = [Math.sin(before), Math.cos(before), Math.sin(angle), Math.cos(angle)]
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      for (const b of bristles) {
        ctx.globalAlpha = b.wet
        ctx.lineWidth = b.width
        ctx.beginPath()
        ctx.moveTo(x0 - s0 * b.at + c0 * b.lead, y0 + c0 * b.at + s0 * b.lead)
        ctx.lineTo(x1 - s1 * b.at + c1 * b.lead, y1 + c1 * b.at + s1 * b.lead)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    },
  }
}

// A soft pencil held on its side: short slanted hatching that builds up.
export function pencil(ctx, width) {
  const size = Math.max(64, Math.min(width * 0.2, 230))
  return {
    size,
    lift() {},
    stroke(x0, y0, x1, y1) {
      const marks = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) * 0.9))
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      for (let i = 0; i < marks; i++) {
        const t = Math.random()
        const spread = (Math.random() + Math.random() - 1) * size * 0.55
        const x = x0 + (x1 - x0) * t + spread
        const y = y0 + (y1 - y0) * t + (Math.random() + Math.random() - 1) * size * 0.4
        const slant = -0.95 + (Math.random() - 0.5) * 0.22
        const reach = size * (0.16 + Math.random() * 0.22)
        ctx.globalAlpha = 0.3 + Math.random() * 0.5
        ctx.lineWidth = (width / 700) * (1 + Math.random() * 2.2)
        ctx.beginPath()
        ctx.moveTo(x - Math.cos(slant) * reach, y - Math.sin(slant) * reach)
        ctx.quadraticCurveTo(x + 3, y + 3, x + Math.cos(slant) * reach, y + Math.sin(slant) * reach)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    },
  }
}
