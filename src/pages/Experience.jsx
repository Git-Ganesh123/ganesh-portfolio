import { LinkedIn } from '../components/Icons.jsx'
import JobLogo, { isCurrent } from '../components/JobLogo.jsx'
import Magnetic from '../components/Magnetic.jsx'
import Reveal from '../components/Reveal.jsx'
import { education, jobs, LINKEDIN, skills } from '../data.js'
import Easel from '../gallery/Easel.jsx'
import RoomHead from '../gallery/RoomHead.jsx'

const month = (ym) =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

function Board({ children }) {
  return (
    <Reveal as="article" className="board">
      <Easel>{children}</Easel>
    </Reveal>
  )
}

export default function Experience() {
  return (
    <div className="wrap">
      <RoomHead title="Experience">Where I’ve worked, what I study and what I use.</RoomHead>

      <section className="rail" aria-label="Work, education and skills">
        {jobs.map((job) => (
          <Board key={job.id}>
            <JobLogo job={job} />
            <h2>{job.company}</h2>
            <p className="board-role">{job.role}</p>
            <p>{job.description}</p>
            <p className="board-date">
              {month(job.from)} – {month(job.to)}
              {isCurrent(job) && <strong>Now</strong>}
              {job.note && <span>{job.note}</span>}
            </p>
          </Board>
        ))}
        <Board>
          <h2>Education</h2>
          <ul className="entries">
            {education.map((e) => (
              <li key={e.school}>
                <h3>{e.school}</h3>
                <p>{e.description}</p>
                <p>{e.date}</p>
              </li>
            ))}
          </ul>
        </Board>
        <Board>
          <h2>Skills</h2>
          <ul className="entries">
            {Object.entries(skills).map(([name, items]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{items.join(', ')}</p>
              </li>
            ))}
          </ul>
        </Board>
      </section>

      <p className="room-end">
        <Magnetic href={LINKEDIN} target="_blank" rel="noreferrer" className="primary">
          <LinkedIn size={20} /> Connect on LinkedIn
        </Magnetic>
      </p>
    </div>
  )
}
