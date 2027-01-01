import Relief from '../components/Relief.jsx'

// The title of a room, on a painted banner in its colour, with its piece at the far end.
export default function RoomHead({ title, page, children }) {
  return (
    <header className="banner">
      <div className="banner-title">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <Relief page={page} />
    </header>
  )
}
