const Icon = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const ArrowOut = () => (
  <Icon><path d="M7 17 17 7M8.5 7H17v8.5" /></Icon>
)
export const ArrowRight = () => (
  <Icon><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" /></Icon>
)
export const ArrowLeft = () => (
  <Icon><path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5" /></Icon>
)
export const Close = () => (
  <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>
)
export const GitHub = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1.8a10.4 10.4 0 0 0-3.3 20.3c.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.5-1.2-1.5-.9-.7.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.4-2.3-.3-4.7-1.2-4.7-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.8 0 0 .9-.3 2.9 1.1a9.9 9.9 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.4 4.9-4.7 5.1.4.4.7 1 .7 2v2.9c0 .3.2.6.7.5A10.4 10.4 0 0 0 12 1.8Z" />
  </svg>
)
export const LinkedIn = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5.1 3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.3 9h3.6v12H3.3V9Zm5.9 0h3.4v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5V21h-3.6v-6c0-1.4 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9.2V9Z" />
  </svg>
)
export const CubeMark = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} className={`mark mark-${i}`} x={1 + (i % 3) * 8.5} y={1 + Math.floor(i / 3) * 8.5} width="7" height="7" rx="1.9" />
    ))}
  </svg>
)
