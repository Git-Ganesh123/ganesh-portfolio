import Light from '../components/Light.jsx'

// The title of a room, across from its light piece.
export default function RoomHead({ title, page, children }) {
  return (
    <header className="room-head">
      <div className="room-title">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <Light page={page} />
    </header>
  )
}
