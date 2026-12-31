// Each page is a room in the same sunlit building. The rooms are renders in
// src/assets/rooms, named after their page; `cube-tall` is for upright screens.
const files = import.meta.glob('../assets/rooms/*.webp', { eager: true, import: 'default' })
const rooms = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]),
)

// Fetch the other rooms once the page is quiet, so walking into one never waits.
const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500))
idle(() => Object.values(rooms).forEach((src) => (new Image().src = src)))

export default function Backdrop({ page }) {
  return (
    <picture className="backdrop" data-room={page} aria-hidden="true">
      {rooms[`${page}-tall`] && <source media="(max-aspect-ratio: 1)" srcSet={rooms[`${page}-tall`]} />}
      <img src={rooms[page]} alt="" decoding="sync" />
    </picture>
  )
}
