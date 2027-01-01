import wall from '../assets/wall.webp'

// Every page hangs in the same white gallery. Home and the cube look at the foot of its
// wall; the longer pages look higher up, so no text ever crosses the line of the floor.
export default function Backdrop({ page }) {
  return (
    <div className="backdrop" data-room={page} aria-hidden="true">
      <img src={wall} alt="" width="1920" height="1192" decoding="sync" />
    </div>
  )
}
