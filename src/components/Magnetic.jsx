import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

const spring = { stiffness: 260, damping: 32, mass: 0.6 }

// Leans toward a mouse while it is over the control. The label travels a little
// further than the surface, which is what makes the pull feel physical.
export default function Magnetic({ as = 'a', className = '', children, pull = 0.28, ...props }) {
  const reduced = useReducedMotion()
  const x = useSpring(useMotionValue(0), spring)
  const y = useSpring(useMotionValue(0), spring)
  const innerX = useTransform(x, (v) => v * 0.45)
  const innerY = useTransform(y, (v) => v * 0.45)
  const Tag = motion[as]

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    // The box has already moved by x and y, so measure from where it rests.
    x.set((e.clientX - r.left - r.width / 2 + x.get()) * pull)
    y.set((e.clientY - r.top - r.height / 2 + y.get()) * pull)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <Tag
      className={`button ${className}`}
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      {...props}
    >
      <motion.span className="button-label" style={{ x: innerX, y: innerY }}>
        {children}
      </motion.span>
    </Tag>
  )
}
