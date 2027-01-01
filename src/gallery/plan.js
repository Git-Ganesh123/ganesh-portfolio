import { LEDGE, PEAK, SPREAD } from './Easel.jsx'

// The room, in page pixels before it is scaled to the screen. The easels stand on a circle
// and face its middle. The visitor looks in from outside it, from a little above the works.
const EYE = 1500 // from the visitor to the screen
const DEPTH = 375 // from the screen to the easel in the middle
const RADIUS = 812
const GAP = 24 // between the banner and the nearest easel
const LABEL = 52 // a name under the lowest foot, and the air below it

const clamp = (min, v, max) => Math.max(min, Math.min(v, max))
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180)
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180)

// How far from the visitor's eye the circle is `degrees` round, and how large things show there.
const awayAt = (degrees) => EYE + DEPTH - RADIUS * (1 - cos(degrees))
const scaleAt = (degrees, out = 0) => EYE / (awayAt(degrees) - out)
// How far from the middle of the screen the near edge of a turned work comes.
const edgeAt = (degrees, w) => (RADIUS * sin(degrees) + (w / 2) * cos(degrees)) * scaleAt(degrees, (w / 2) * sin(degrees))
// Where a name goes to be centred under the feet of its easel as the visitor sees them, in
// the plane that faces the visitor through the middle of those feet.
const nameAt = (degrees, floor) => {
  const d = Math.min(Math.abs(degrees), 80)
  const [x, away, near] = [RADIUS * sin(d), awayAt(d), SPREAD * sin(d)]
  const feet = (x + SPREAD * cos(d)) / (away - near) + (x - SPREAD * cos(d)) / (away + near)
  return { x: Math.sign(degrees) * ((feet * away) / 2 - x), y: (floor * near) / (away - near), scale: away / EYE }
}

// Every work covers the same area, whatever its shape, so none shouts over the others.
export const sized = ({ ratio, share = 1 }, area) => ({
  w: Math.round(area * share * Math.sqrt(ratio)),
  h: Math.round((area * share) / Math.sqrt(ratio)),
})

export const heightFor = (works) => LEDGE + Math.max(...works.map((w) => w.h)) + PEAK

// Where everything goes for one size of window. `box` is the room and its banner as measured.
export function plan(box, { area, step, columns }, works) {
  const { width, height, top, wrap } = box
  const tall = heightFor(works)
  const widest = Math.max(...works.map((w) => w.w))
  // A narrow or upright screen shows one easel, with the edges of its neighbours.
  const solo = width < 600 || width < height
  const all = !solo && width >= 1000 && works.length <= 6
  const reach = all ? (works.length - 1) / 2 : !solo && width >= 1000 ? 2 : 1 // easels on each side of the middle
  const stacked = solo || width < 900

  // The arc is as large as the width or the height allows, whichever runs out first.
  const under = top + box.banner + GAP
  const bar = all ? 0 : width <= 760 ? 132 : 76 // the bar that turns the room, and a phone's menu
  const high = height - under - LABEL - bar
  const outer = solo ? 0 : reach * step
  const far = scaleAt(0)
  const foot = scaleAt(outer, SPREAD * sin(outer))
  const ends = all ? Math.max(works[0].w, works.at(-1).w) : widest
  const margin = clamp(20, width * 0.035, 56)
  const u = Math.min(solo ? (width * 0.8) / (widest * far) : (width - 2 * margin) / (2 * edgeAt(outer, ends)), high / (foot * tall + (foot - far) * 200), solo && width < 600 ? 1.3 : 2)
  let turn = step
  if (solo) {
    const w = works.map((work) => work.w).sort((a, b) => a - b)[works.length >> 1]
    const inner = (d) => u * (RADIUS * sin(d) - (w / 2) * cos(d)) * scaleAt(d)
    for (turn = 12; turn < 40 && inner(turn) < width / 2 - Math.max(22, width * 0.09); ) turn += 0.5
  }

  // The higher the visitor's eye, the deeper the arc on the screen. It uses up the height that is left.
  const above = solo ? 240 : clamp(200, (high / u - foot * tall) / (foot - far), 440)
  const spare = Math.max(0, high - u * (foot * tall + (foot - far) * above))
  const eye = under + spare / 2 - far * u * above

  // Up close: the work in front of a panel of the room's colour, with its description beside
  // it or under it. Every work in the room gets the same panel.
  const column = stacked ? wrap : Math.round(wrap * columns)
  const most = Math.round(stacked ? height * 0.52 : clamp(372, height - top - Math.max(150, height * 0.25), 760))
  const sizes = works.map(({ w, h }) =>
    Math.min(
      (column - (stacked ? 48 : 96)) / w,
      (most - 74) / (tall - LEDGE),
      // Beside its description an easel shows from top to toe, with room under its feet.
      stacked ? Infinity : (height - top - most / 2 - 32) / (h / 2 + LEDGE + 2),
      stacked ? Infinity : (height - top - 32 - 32) / (tall + 2),
    ),
  )
  const panel = stacked ? Math.round(Math.max(...sizes) * (tall - LEDGE) + 74) : most
  const views = works.map(({ h }, i) => {
    const s = sizes[i]
    const peak = (tall - LEDGE - h) * s // how much of the easel shows above this work
    const y = stacked ? panel - 46 - (h / 2) * s : Math.max(panel / 2, 32 + peak + (h / 2) * s)
    // The visitor steps sideways to stand in front of it, so that it is seen straight on.
    const across = (box.left + column / 2 - width / 2) / u
    return { s, place: `translate(${across}px) perspective(${EYE}px) translate3d(0px, ${(top + y - eye) / s + LEDGE + h / 2}px, ${EYE * (1 - u / s)}px) rotateY(0deg) translateZ(0px)` }
  })
  return {
    u, eye, tall, reach, solo, all, stacked, column, panel, views,
    // An easel's own place on the circle. Written like its place up close, so it can glide between them.
    place: (k) => `translate(0px) perspective(${EYE}px) translate3d(0px, ${above + tall}px, ${RADIUS - DEPTH}px) rotateY(${-k * turn}deg) translateZ(${-RADIUS}px)`,
    fine: Math.max(1, u), // how large to draw the easels, so the nearest are sharp
    pitch: u * far * RADIUS * sin(turn), // how far a hand moves to turn the room by one easel
    name: (k) => {
      const { x, y, scale } = nameAt(k * turn, above + tall)
      return `rotateY(${k * turn}deg) translate(${x}px, ${y}px) scale(${scale / u}) translateY(10px)`
    },
  }
}
