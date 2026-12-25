import { LinkedIn } from '../components/Icons.jsx'
import JobLogo, { isCurrent } from '../components/JobLogo.jsx'
import Magnetic from '../components/Magnetic.jsx'
import { education, jobs, LINKEDIN, skills } from '../data.js'
import RoomHead from '../gallery/RoomHead.jsx'
import Scroll from '../gallery/Scroll.jsx'
import { useRoom } from '../gallery/room.js'

const ids = [...jobs.map((j) => j.id), 'education', 'skills']

const month = (ym) =>
  new Date(`${ym}-15T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

export default function Experience() {
  const room = useRoom(ids)
  const scroll = (id, i) => ({
    open: room.done.has(id),
    auto: room.all,
    delay: i * 0.09,
    onOpen: () => room.finish(id),
    onClose: () => room.cover(id),
  })

  return (
    <div className="wrap">
      <RoomHead title="Experience" room={room} past="unrolled" action="Unroll them all" reset="Roll them back up">
        Every role is a rolled canvas. Pull one down to see the rest of it.
      </RoomHead>

      <section className="rail" aria-label="Work">
        {jobs.map((job, i) => (
          <Scroll
            key={job.id}
            name={job.company}
            {...scroll(job.id, i)}
            peek={
              <>
                <JobLogo job={job} />
                <h2>{job.company}</h2>
                <p>{job.role}</p>
              </>
            }
          >
            <p>{job.description}</p>
            <p className="scroll-date">
              {month(job.from)} – {month(job.to)}
              {isCurrent(job) && <strong>Now</strong>}
              {job.note && <span className="muted">{job.note}</span>}
            </p>
          </Scroll>
        ))}
      </section>

      <section className="rail rail-wide" aria-label="Education and skills">
        <Scroll
          name="education"
          {...scroll('education', 4)}
          peek={
            <>
              <h2>Education</h2>
              <p>Bachelor of Design at the University of Melbourne</p>
            </>
          }
        >
          <ul className="entries">
            {education.map((e) => (
              <li key={e.school}>
                <h3>{e.school}</h3>
                <p>{e.description}</p>
                <p className="muted">{e.date}</p>
              </li>
            ))}
          </ul>
        </Scroll>
        <Scroll
          name="skills"
          {...scroll('skills', 5)}
          peek={
            <>
              <h2>Skills</h2>
              <p>Across code, design and art</p>
            </>
          }
        >
          <ul className="entries">
            {Object.entries(skills).map(([name, items]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{items.join(', ')}</p>
              </li>
            ))}
          </ul>
        </Scroll>
      </section>

      <p className="room-end">
        <Magnetic href={LINKEDIN} target="_blank" rel="noreferrer" className="primary">
          <LinkedIn size={20} /> Connect on LinkedIn
        </Magnetic>
      </p>
    </div>
  )
}
