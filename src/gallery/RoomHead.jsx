import Magnetic from '../components/Magnetic.jsx'

// The top of a gallery: what it holds, how to work it, and a way to skip ahead.
export default function RoomHead({ title, children, room, past, action, reset }) {
  return (
    <header className="room-head">
      <h1>{title}</h1>
      <p>{children}</p>
      <div className="room-tools">
        <Magnetic as="button" type="button" className="glass small" onClick={room.toggleAll}>
          {room.complete ? reset : action}
        </Magnetic>
        <p className="muted" aria-live="polite">
          {room.done.size} of {room.total} {past}
        </p>
      </div>
    </header>
  )
}
