import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshPhysicalMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'

const NX = 40
const STEP = 1 / 60
const GRAVITY = -2.6
const REACH = 0.1 // how close to the pointer the cloth is taken hold of

// How far the canvas runs past the frame, as parts of the frame's width, so the
// cloth has room to hang over the edges and to fall.
export const MARGIN = { side: 0.12, top: 0.06, bottom: 0.34 }

const GOLD = '#a9854f'

// Burgundy velvet: a fine nap, and a thin gold line sewn in above the hem.
function velvet(h) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = Math.round(512 * h)
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#6a1029'
  ctx.fillRect(0, 0, c.width, c.height)
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(20,0,6,0.10)' : 'rgba(190,70,95,0.07)'
    ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 1, 3 + Math.random() * 5)
  }
  ctx.fillStyle = GOLD
  ctx.fillRect(0, c.height - 26, c.width, 3)
  ctx.fillRect(0, c.height - 19, c.width, 1)
  const texture = new CanvasTexture(c)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// A velvet cover over a picture. The frame is 1 wide and `h` tall, centred on 0.
// Points move by Verlet integration: position, last position, and links that
// pull neighbours back to their resting distance.
export class Cloth {
  constructor(canvas, { ratio, onFall, onGone }) {
    this.canvas = canvas
    this.options = { onFall, onGone }
    this.h = 1 / ratio
    this.ny = Math.max(20, Math.round(NX * this.h * 1.05))
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    this.scene = new Scene()
    const { side, top, bottom } = MARGIN
    this.camera = new OrthographicCamera(-0.5 - side, 0.5 + side, this.h / 2 + top, -this.h / 2 - bottom, 0.1, 10)
    this.camera.position.z = 5
    const light = new DirectionalLight('#fff4ea', 3.1)
    light.position.set(-2.4, 1.2, 1.25)
    this.scene.add(light, new AmbientLight('#dfe7f5', 0.62))

    this.width = 1.05
    this.geometry = new PlaneGeometry(this.width, this.h * 1.07, NX, this.ny)
    const map = velvet(this.h)
    this.mesh = new Mesh(this.geometry, new MeshPhysicalMaterial({ map, roughness: 0.82, sheen: 0.6, sheenColor: '#c04a68', sheenRoughness: 0.35, side: DoubleSide }))
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
    this.build()
    this.resize()
    // Let it hang into its folds before it is seen.
    for (let i = 0; i < 90; i++) this.step()
    this.still = 0
    this.draw()
  }

  build() {
    const cols = NX + 1
    const rows = this.ny + 1
    const p = this.geometry.attributes.position.array
    const slack = 1.22 // extra cloth across, which has to go into folds
    const dx = (this.width * slack) / NX
    const dy = (this.h * 1.07) / this.ny
    this.pins = new Map()
    this.links = []
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        const across = c / NX
        const fold = Math.sin(across * 44 + Math.sin(across * 8) * 1.3) * 0.75 + Math.sin(across * 15 + 1) * 0.25
        p[i * 3] = (across - 0.5) * this.width
        p[i * 3 + 1] = this.h / 2 + 0.022 - r * dy
        p[i * 3 + 2] = 0.03 + fold * 0.026 * (0.35 + (0.65 * r) / rows)
        if (r === 0) this.pins.set(i, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
        if (c < NX) this.links.push([i, i + 1, dx, 0.7])
        if (r < this.ny) this.links.push([i, i + cols, dy, 1])
        if (c < NX && r < this.ny) {
          const d = Math.hypot(dx, dy)
          this.links.push([i, i + cols + 1, d, 0.25], [i + 1, i + cols, d, 0.25])
        }
        if (c < NX - 1) this.links.push([i, i + 2, dx * 2, 0.12])
        if (r < this.ny - 1) this.links.push([i, i + cols * 2, dy * 2, 0.2])
      }
    this.p = p
    this.last = Float32Array.from(p)
  }

  step() {
    const { p, last, links, pins, held } = this
    const pull = GRAVITY * STEP * STEP
    this.motion = 0
    for (let i = 0; i < p.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const v = (p[i + k] - last[i + k]) * (this.falling ? 0.992 : 0.965)
        last[i + k] = p[i + k]
        p[i + k] += v + (k === 1 ? pull : 0)
        this.motion = Math.max(this.motion, Math.abs(v))
      }
    }
    for (let n = 0; n < 7; n++) {
      for (const [a, b, rest, stiff] of links) {
        const [i, j] = [a * 3, b * 3]
        const x = p[j] - p[i]
        const y = p[j + 1] - p[i + 1]
        const z = p[j + 2] - p[i + 2]
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6
        const f = ((d - rest) / d) * 0.5 * stiff
        p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f
        p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f
      }
      if (held) for (const [i, ox, oy] of held.points) {
        p[i * 3] += (held.x + ox - p[i * 3]) * 0.6
        p[i * 3 + 1] += (held.y + oy - p[i * 3 + 1]) * 0.6
        p[i * 3 + 2] += (0.12 - p[i * 3 + 2]) * 0.3
      }
      for (const [i, at] of pins) p.set(at, i * 3)
    }
    // The picture is behind it, and the cloth can't pass through.
    for (let i = 2; i < p.length; i += 3) p[i] = Math.min(0.4, Math.max(0.006, p[i]))
  }

  draw() {
    this.geometry.attributes.position.needsUpdate = true
    this.geometry.computeVertexNormals()
    this.renderer.render(this.scene, this.camera)
  }

  wake() {
    if (this.frame || this.gone) return
    this.still = 0
    this.before = performance.now()
    this.owed = 0
    const tick = (now) => {
      this.owed = Math.min(0.05, this.owed + (now - this.before) / 1000)
      this.before = now
      while (this.owed >= STEP) {
        this.step()
        this.owed -= STEP
      }
      this.draw()
      this.still = this.motion < 0.00012 && !this.held ? this.still + 1 : 0
      if (this.falling && now - this.falling > 1500) {
        this.gone = true
        this.frame = 0
        this.options.onGone()
        return
      }
      this.frame = this.still > 20 ? 0 : requestAnimationFrame(tick)
    }
    this.frame = requestAnimationFrame(tick)
  }

  // From a point on the page to a point on the cloth.
  at(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect()
    const { left, right, top, bottom } = this.camera
    return [left + ((clientX - r.left) / r.width) * (right - left), top - ((clientY - r.top) / r.height) * (top - bottom)]
  }

  grab(clientX, clientY) {
    if (this.falling) return
    const [x, y] = this.at(clientX, clientY)
    const points = []
    for (let i = 0; i < this.p.length / 3; i++) {
      const [ox, oy] = [this.p[i * 3] - x, this.p[i * 3 + 1] - y]
      if (Math.hypot(ox, oy) < REACH * 0.55) points.push([i, ox * 0.6, oy * 0.6])
    }
    this.held = { x, y, from: [x, y], points }
    this.wake()
  }

  pull(clientX, clientY) {
    if (!this.held) return
    const [x, y] = this.at(clientX, clientY)
    this.held.x = x
    this.held.y = y
    const far = Math.hypot(x - this.held.from[0], y - this.held.from[1])
    // The first tug strains against the hooks; then they let go one by one,
    // nearest the hand first; a proper pull brings the whole cloth away.
    if (far > 0.22) this.fall()
    else if (far > 0.05) {
      const keep = Math.round((NX + 1) * (1 - (far - 0.05) / 0.2))
      const byReach = [...this.pins].sort((a, b) => Math.abs(b[1][0] - x) - Math.abs(a[1][0] - x))
      if (byReach.length > keep) this.pins = new Map(byReach.slice(0, keep))
    }
    this.wake()
  }

  release() {
    if (!this.held) return
    const { x, y, from } = this.held
    if (Math.hypot(x - from[0], y - from[1]) > 0.1) this.fall()
    this.held = null
  }

  // `flick` starts the fall from one corner, for a tap or the keyboard.
  fall(flick = false) {
    if (this.falling) return
    this.falling = performance.now()
    if (flick) {
      const cols = NX + 1
      for (let i = 0; i < this.p.length / 3; i++) {
        const across = (i % cols) / NX
        this.last[i * 3] -= 0.004 * across
        this.last[i * 3 + 1] += 0.012 * across
        this.last[i * 3 + 2] -= 0.004
      }
    }
    const pins = [...this.pins.keys()].sort((a, b) => b - a)
    pins.forEach((i, n) => setTimeout(() => this.pins.delete(i), flick ? n * 7 : 0))
    this.options.onFall()
    this.wake()
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.draw()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.gone = true
    this.geometry.dispose()
    this.mesh.material.map.dispose()
    this.mesh.material.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
