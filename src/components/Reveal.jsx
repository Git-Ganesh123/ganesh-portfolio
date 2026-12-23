import { motion } from 'framer-motion'

// Content rises 16px once, the first time it scrolls into view.
export default function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0, 0, 1] }}
      {...props}
    >
      {children}
    </Tag>
  )
}
