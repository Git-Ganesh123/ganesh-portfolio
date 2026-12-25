export default function RoomHead({ title, children }) {
  return (
    <header className="room-head">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  )
}
