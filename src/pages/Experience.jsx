import { LinkedIn } from '../components/Icons.jsx'
import JobLogo, { isCurrent } from '../components/JobLogo.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { education, jobs, LINKEDIN, skills } from '../data.js'
import Room from '../gallery/Room.jsx'

const month = (ym) =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

const Entries = ({ children }) => <ul className="entries">{children}</ul>

const pieces = [
  ...jobs.map((job) => ({
    id: job.id,
    title: job.company,
    named: true, // on the board itself
    ratio: 3 / 4,
    face: (
      <span className="board">
        <JobLogo job={job} />
        <strong>{job.company}</strong>
        <span className="mono">
          {month(job.from)} – {month(job.to)}
        </span>
      </span>
    ),
    detail: (
      <>
        <p className="sheet-line">{job.role}</p>
        <p className="sheet-text">{job.description}</p>
        <div className="sheet-foot">
          <p className="mono">
            {month(job.from)} – {month(job.to)}
            {isCurrent(job) && <strong>Now</strong>}
            {job.note && <><br />{job.note}</>}
          </p>
        </div>
      </>
    ),
  })),
  {
    id: 'education',
    title: 'Education',
    named: true,
    ratio: 3 / 4,
    face: (
      <span className="board">
        <span className="board-list">{education.map((e) => <span key={e.school}>{e.school.split(',')[0]}</span>)}</span>
        <strong>Education</strong>
      </span>
    ),
    detail: (
      <Entries>
        {education.map((e) => (
          <li key={e.school}>
            <h3>{e.school}</h3>
            <p className="mono">{e.date}</p>
            <p>{e.description}</p>
          </li>
        ))}
      </Entries>
    ),
  },
  {
    id: 'skills',
    title: 'Skills',
    named: true,
    ratio: 3 / 4,
    face: (
      <span className="board">
        <span className="board-list">{Object.keys(skills).map((name) => <span key={name}>{name}</span>)}</span>
        <strong>Skills</strong>
      </span>
    ),
    detail: (
      <Entries>
        {Object.entries(skills).map(([name, items]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{items.join(', ')}</p>
          </li>
        ))}
      </Entries>
    ),
  },
]

export default function Experience() {
  return (
    <>
      <Room page="experience" title="Experience" intro="Where I’ve worked, what I study and what I use. Pick a board to see it up close." pieces={pieces} area={240} step={21} columns={0.44} />
      <p className="room-end wrap">
        <Magnetic href={LINKEDIN} target="_blank" rel="noreferrer" className="primary">
          <LinkedIn size={20} /> Connect on LinkedIn
        </Magnetic>
      </p>
    </>
  )
}
