const Icon = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
    {children}
  </svg>
)

export const ArrowOut = ({ size }) => (
  <Icon size={size}><path d="M7 17 17 7M8.5 7H17v8.5" /></Icon>
)
export const ArrowRight = ({ size }) => (
  <Icon size={size}><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" /></Icon>
)
export const ArrowLeft = ({ size }) => (
  <Icon size={size}><path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5" /></Icon>
)
export const File = ({ size }) => (
  <Icon size={size}><path d="M6 3.5h8l4.5 4.5v12.5H6zM13.5 4v4.5H18M9.5 13h5.5M9.5 16.5h5.5" /></Icon>
)
export const Close = ({ size }) => (
  <Icon size={size}><path d="M6 6l12 12M18 6 6 18" /></Icon>
)
export const Expand = ({ size }) => (
  <Icon size={size}><path d="M14 4.5h5.5V10M10 19.5H4.5V14M19 5l-6 6M5 19l6-6" /></Icon>
)
export const GitHub = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1.8a10.4 10.4 0 0 0-3.3 20.3c.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.5-1.2-1.5-.9-.7.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.4-2.3-.3-4.7-1.2-4.7-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.8 0 0 .9-.3 2.9 1.1a9.9 9.9 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.4 4.9-4.7 5.1.4.4.7 1 .7 2v2.9c0 .3.2.6.7.5A10.4 10.4 0 0 0 12 1.8Z" />
  </svg>
)
export const Mail = ({ size = 18 }) => (
  <Icon size={size}><path d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6" /></Icon>
)
export const Phone = ({ size = 18 }) => (
  <Icon size={size}><path d="M6.6 3.8h3l1.5 4-2 1.5a11 11 0 0 0 5.6 5.6l1.5-2 4 1.5v3c0 1-.8 1.8-1.8 1.8A14.6 14.6 0 0 1 4.8 5.6c0-1 .8-1.8 1.8-1.8Z" /></Icon>
)
export const Lock = ({ open }) => (
  <svg className="lock" data-open={open} width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="lock-shackle" d="M8 11V7.5a4 4 0 0 1 8 0V11" />
    <rect x="5" y="11" width="14" height="9.5" rx="2.6" fill="currentColor" />
  </svg>
)
export const LinkedIn = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5.1 3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.3 9h3.6v12H3.3V9Zm5.9 0h3.4v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5V21h-3.6v-6c0-1.4 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9.2V9Z" />
  </svg>
)
export const CubeMark = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} className={`mark mark-${i}`} x={1 + (i % 3) * 8.5} y={1 + Math.floor(i / 3) * 8.5} width="7" height="7" rx="1.5" />
    ))}
  </svg>
)
