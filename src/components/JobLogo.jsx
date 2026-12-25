// Drop a file named after the job id (novicate.png, phoenixdx.svg) into
// src/assets/logos and it replaces the initials.
const files = import.meta.glob('../assets/logos/*.{svg,png,webp}', { eager: true, import: 'default' })
const logos = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
)

export const isCurrent = (job, now = new Date()) => {
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return job.from <= ym && ym <= job.to
}

export default function JobLogo({ job }) {
  return (
    <span className="logo" data-job={job.id} aria-hidden="true">
      {logos[job.id] ? <img src={logos[job.id]} alt="" /> : job.initials}
    </span>
  )
}
