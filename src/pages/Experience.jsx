import { LinkedIn } from '../components/Icons.jsx'
import JobLogo, { isCurrent } from '../components/JobLogo.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { education, jobs, LINKEDIN, skills } from '../data.js'
import Room from '../gallery/Room.jsx'

const month = (ym) =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

// A white board with its name at the foot, so it needs no other label.
const board = (id, title, top, foot) => ({
  id,
  title,
  named: true,
  ratio: 3 / 4,
  face: (
    <span className="board">
      {top}
      <strong>{title}</strong>
      {foot}
    </span>
  ),
})

const pieces = [
  ...jobs.map((job) => {
    const dates = `${month(job.from)} – ${month(job.to)}`
    return {
      ...board(job.id, job.company, <JobLogo job={job} />, <span className="mono">{dates}</span>),
      line: job.role,
      text: job.description,
      note: (
        <>
          {dates}
          {isCurrent(job) && <> <strong>Now</strong></>}
          {job.note && <><br />{job.note}</>}
        </>
      ),
    }
  }),
  {
    ...board('education', 'Education', <span className="board-list">{education.map((e) => <span key={e.school}>{e.school.split(',')[0]}</span>)}</span>),
    more: (
      <ul className="entries">
        {education.map((e) => (
          <li key={e.school}>
            <h2>{e.school}</h2>
            <p className="mono">{e.date}</p>
            <p>{e.description}</p>
          </li>
        ))}
      </ul>
    ),
  },
  {
    ...board('skills', 'Skills', <span className="board-list">{Object.keys(skills).map((name) => <span key={name}>{name}</span>)}</span>),
    more: (
      <ul className="entries" data-short="true">
        {Object.entries(skills).map(([name, items]) => (
          <li key={name}>
            <h2>{name}</h2>
            <p>{items.join(', ')}</p>
          </li>
        ))}
      </ul>
    ),
  },
]

export default function Experience() {
  return (
    <>
      <Room page="experience" title="Experience" intro="Where I’ve worked, what I study and what I use." hint="Pick a board to see it up close." pieces={pieces} area={240} step={21} columns={0.44} />
      <p className="room-end wrap">
        <Magnetic href={LINKEDIN} target="_blank" rel="noreferrer" className="primary">
          <LinkedIn size={20} /> Connect on LinkedIn
        </Magnetic>
      </p>
    </>
  )
}
