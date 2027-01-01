import { artProjects } from '../data.js'
import Room from '../gallery/Room.jsx'

const pieces = artProjects.map((p) => ({
  id: p.id,
  title: p.title,
  ratio: p.size[0] / p.size[1],
  alt: p.title,
  face: <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} />,
  detail: (
    <>
      <p className="sheet-text">{p.description}</p>
      <div className="sheet-foot">
        <p className="mono">
          {p.medium}, {p.date}
        </p>
      </div>
    </>
  ),
}))

export default function Art() {
  return (
    <Room page="art" title="Art" intro="Mostly pencil and charcoal, sometimes paint. Pick a piece to see it up close." pieces={pieces} area={255} step={24} columns={0.44} />
  )
}
