import Relief from '../components/Relief.jsx'

// The title of a room, across from its piece on the wall.
export default function RoomHead({ title, page, children }) {
  return (
    <header className="room-head">
      <div className="room-title">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <Relief page={page} />
    </header>
  )
}
