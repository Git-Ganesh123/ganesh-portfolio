import Reveal from './Reveal.jsx'
import { jobs } from '../data.js'

// Drop a file named after the job id (novicate.png, phoenixdx.svg) into
// src/assets/logos and it replaces the initials.
const files = import.meta.glob('../assets/logos/*.{svg,png,webp}', { eager: true, import: 'default' })
const logos = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
)

const month = (ym) =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

export const isCurrent = (job, now = new Date()) => {
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return job.from <= ym && ym <= job.to
}

export function JobLogo({ job }) {
  return (
    <span className="logo" data-job={job.id} aria-hidden="true">
      {logos[job.id] ? <img src={logos[job.id]} alt="" /> : job.initials}
    </span>
  )
}

export default function Jobs() {
  return (
    <ol className="jobs">
      {jobs.map((job) => (
        <Reveal as="li" key={job.id} className="job">
          <JobLogo job={job} />
          <div className="job-title">
            <h3>{job.company}</h3>
            <p>{job.role}</p>
            {job.note && <p className="muted job-note">{job.note}</p>}
          </div>
          <p className="muted job-text">{job.description}</p>
          <p className="job-date">
            {month(job.from)} – {month(job.to)}
            {isCurrent(job) && <span className="now">Now</span>}
          </p>
        </Reveal>
      ))}
    </ol>
  )
}
