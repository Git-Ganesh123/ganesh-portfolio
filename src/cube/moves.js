// Moves are { axis: 'x'|'y'|'z', layer: -1|0|1, turns: 1|2|3 } where `turns`
// counts quarter turns by the right-hand rule around +axis.

const mod4 = (n) => ((n % 4) + 4) % 4

export const FACE_MOVES = {
  R: { axis: 'x', layer: 1, turns: 3 },
  L: { axis: 'x', layer: -1, turns: 1 },
  U: { axis: 'y', layer: 1, turns: 3 },
  D: { axis: 'y', layer: -1, turns: 1 },
  F: { axis: 'z', layer: 1, turns: 3 },
  B: { axis: 'z', layer: -1, turns: 1 },
}

export const invert = (m) => ({ ...m, turns: mod4(-m.turns) })

// Append a move, merging it with an earlier turn of the same layer when only
// parallel layers sit between them. The history's length is then the number of
// moves left if you undo it.
export function pushMove(history, move) {
  const turns = mod4(move.turns)
  if (!turns) return history
  for (let i = history.length - 1; i >= 0 && history[i].axis === move.axis; i--) {
    if (history[i].layer !== move.layer) continue
    const merged = mod4(history[i].turns + turns)
    const rest = history.filter((_, j) => j !== i)
    return merged ? [...rest.slice(0, i), { ...move, turns: merged }, ...rest.slice(i)] : rest
  }
  return [...history, { ...move, turns }]
}

// Two or three quarter turns, never two in a row on one axis, using only the
// three faces the visitor can see.
export function scramble(random = Math.random) {
  const count = random() < 0.5 ? 2 : 3
  const faces = ['R', 'U', 'F']
  const moves = []
  let last = null
  while (moves.length < count) {
    const face = faces[Math.floor(random() * faces.length)]
    if (face === last) continue
    last = face
    const move = FACE_MOVES[face]
    moves.push(random() < 0.5 ? move : invert(move))
  }
  return moves
}

// A full scramble. Twenty-five random turns mix the cube completely, and all
// but about 1 in 5,000 mixed cubes need fifteen moves or more to solve.
export function fullScramble(random = Math.random) {
  const faces = Object.keys(FACE_MOVES)
  const moves = []
  while (moves.length < 25) {
    const face = FACE_MOVES[faces[Math.floor(random() * faces.length)]]
    const [last, before] = [moves[moves.length - 1], moves[moves.length - 2]]
    if (last?.axis === face.axis && (last.layer === face.layer || before?.axis === face.axis)) continue
    moves.push({ ...face, turns: 1 + Math.floor(random() * 3) })
  }
  return moves
}

// The side faces in the order a quarter turn of the whole cube carries them.
const RING = ['F', 'R', 'B', 'L']

// The cube's own face that sits where `letter` is expected, once the whole cube
// has been turned `quarters` quarter turns. Top and bottom never change.
export function faceInView(letter, quarters) {
  const i = RING.indexOf(letter)
  return i < 0 ? letter : RING[mod4(i - quarters)]
}
