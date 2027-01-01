import wall from '../assets/wall.webp'

// Every page hangs on the same white wall, in the same daylight.
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <img src={wall} alt="" width="1920" height="1192" decoding="sync" />
    </div>
  )
}
