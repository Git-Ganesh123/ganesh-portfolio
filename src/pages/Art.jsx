import { artProjects } from '../data.js'
import Room from '../gallery/Room.jsx'

const pieces = artProjects.map((p) => ({
  ...p,
  ratio: p.size[0] / p.size[1],
  alt: p.title,
  face: <img src={p.image} alt="" width={p.size[0]} height={p.size[1]} decoding="sync" />,
  line: p.medium,
  text: p.description,
  note: p.date,
}))

export default function Art() {
  return (
    <Room page="art" title="Art" intro="Mostly pencil and charcoal, sometimes paint." hint="Pick a piece to see it up close." pieces={pieces} area={255} step={24} columns={0.44} viewer />
  )
}
