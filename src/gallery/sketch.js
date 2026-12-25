// Turns a picture into the pencil underdrawing that waits beneath the paint.

const PAPER = [246, 248, 251]
const LEAD = [38, 50, 74]

// The part of the picture a box shows, as object-fit: cover would crop it.
export function coverCrop(iw, ih, w, h, x = 0.5, y = 0.3) {
  const scale = Math.max(w / iw, h / ih)
  const sw = w / scale
  const sh = h / scale
  return [(iw - sw) * x, (ih - sh) * y, sw, sh]
}

function boxBlur(src, w, h, r) {
  const mid = new Float32Array(src.length)
  const out = new Float32Array(src.length)
  const n = 2 * r + 1
  const pass = (from, to, lines, length, step, stride) => {
    for (let l = 0; l < lines; l++) {
      const at = (i) => l * stride + Math.min(length - 1, Math.max(0, i)) * step
      let sum = 0
      for (let i = -r; i <= r; i++) sum += from[at(i)]
      for (let i = 0; i < length; i++) {
        to[at(i)] = sum / n
        sum += from[at(i + r + 1)] - from[at(i - r)]
      }
    }
  }
  pass(src, mid, h, w, 1, w)
  pass(mid, out, w, h, w, 1)
  return out
}

// strength 1 is a full underdrawing. Lower leaves only a ghost of it.
export function drawSketch(image, crop, w, h, strength = 1) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1100 / w)
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, ...crop, 0, 0, canvas.width, canvas.height)
  const picture = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const px = picture.data
  const grey = new Float32Array(px.length / 4)
  for (let i = 0; i < grey.length; i++)
    grey[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255
  const soft = boxBlur(grey, canvas.width, canvas.height, Math.max(2, Math.round(canvas.width / 320)))
  for (let i = 0; i < grey.length; i++) {
    // Lines where a pixel differs from its surroundings, over a little tone.
    const line = Math.min(1, (Math.abs(grey[i] - soft[i]) / (0.16 + soft[i] * 0.5)) * 2.1)
    const tone = (1 - soft[i]) * 0.045
    const grain = (Math.random() - 0.5) * 0.035
    const lead = Math.max(0, Math.min(1, Math.max(line * 0.85, tone) * strength + grain))
    for (let c = 0; c < 3; c++) px[i * 4 + c] = PAPER[c] + (LEAD[c] - PAPER[c]) * lead
    px[i * 4 + 3] = 255
  }
  ctx.putImageData(picture, 0, 0)
  return canvas
}
