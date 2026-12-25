import Reveal from '../components/Reveal.jsx'
import { designProjects } from '../data.js'
import Draped from '../gallery/Draped.jsx'
import RoomHead from '../gallery/RoomHead.jsx'
import { useRoom } from '../gallery/room.js'

const ids = designProjects.map((p) => p.id)

export default function Design() {
  const room = useRoom(ids)
  return (
    <div className="wrap">
      <RoomHead title="Design" room={room} past="unveiled" action="Unveil them all" reset="Cover them again">
        Product, brand and web work for real companies, kept under satin until you arrive. Pull a cover away.
      </RoomHead>
      <div className="cases" key={room.round}>
        {designProjects.map((p, i) => (
          <Reveal as="article" key={p.id} className={`case case-${p.id}`} style={{ '--ratio': p.size[0] / p.size[1] }}>
            <Draped
              src={p.image}
              alt={p.alt}
              size={p.size}
              title={p.title}
              done={room.done.has(p.id)}
              auto={room.all}
              delay={i * 350}
              onDone={() => room.finish(p.id)}
            />
            <div className="wall-label">
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <p className="medium">
                {p.fields}, {p.date}. Made with {p.tools.join(', ')}.
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
