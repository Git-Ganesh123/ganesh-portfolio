import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three'

const NX = 44 // links across the cloth that is simulated
const FINE = 3 // each one is drawn as this many, along a smooth curve
const STEP = 1 / 60
const GRAVITY = -1.5 // unhurried, like silk in slow motion
const EYE = 2.7 // how far back the viewer stands, in frame widths
const FRAME = 0.03 // how far the frame stands off the wall
const GRIP = 0.07 // how much cloth a hand takes hold of

// Letting go: the hooks slip from one side to the other, the cloth hangs from
// the last corner for a moment, and then that slips too.
const UNHOOK = 1.15
const HANG = 2.3
const GONE = 7 // long enough for any screen; it normally leaves sooner

// How far the canvas runs past the frame, as parts of the frame's width, so the
// cloth has room to hang over the edges and to fall.
export const MARGIN = { side: 0.2, top: 0.08, bottom: 0.3 }

// Tall windows in a dim room. Satin is mostly what it reflects, and these are
// the long bright streaks down its folds.
function studio() {
  const scene = new Scene()
  scene.background = new Color(0.22, 0.17, 0.18)
  const window = (x, y, z, w, h, light) => {
    const pane = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(light, light * 0.95, light * 0.9), side: DoubleSide }))
    pane.position.set(x, y, z)
    pane.lookAt(0, 0, 0)
    scene.add(pane)
  }
  window(-5, 2.5, 3, 2.4, 6, 4.6)
  window(-1.5, 5, 4, 4, 2, 2.4)
  window(5, 1, 2.5, 1.4, 6, 2.6)
  window(1.5, -4, 5, 5, 1, 0.8)
  return scene
}

// A satin sheet over a picture. The frame is 1 wide and `h` tall, centred on 0.
// Points move by Verlet integration: position, last position, and links that
// pull neighbours back to their resting distance.
export class Cloth {
  constructor(canvas, { ratio, onFall, onGone }) {
    this.canvas = canvas
    this.options = { onFall, onGone }
    this.h = 1 / ratio
    // The same small overhang on every piece, whatever its shape.
    const over = Math.min(1, this.h)
    this.rise = 0.025 * over
    this.width = 1 + 0.035 * over
    this.long = this.h + 0.05 * over
    this.ny = Math.max(18, Math.round((NX * this.long) / (this.width * 1.2)))
    this.view = { left: -0.5 - MARGIN.side, right: 0.5 + MARGIN.side, top: this.h / 2 + MARGIN.top, bottom: -this.h / 2 - MARGIN.bottom }

    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap
    this.scene = new Scene()
    this.lightScene()
    // Standing square to the frame, so its face lines up with the page, while
    // whatever comes forward of it is seen in perspective.
    this.camera = new PerspectiveCamera()
    this.camera.position.set(0, 0, EYE)
    this.frameView()

    this.build()
    this.buildSurface()
    this.resize()
    // Let it hang into its folds before it is seen.
    for (let i = 0; i < 130; i++) this.step()
    this.draw()
  }

  frameView() {
    const near = 0.5
    const k = near / EYE
    const { left, right, top, bottom } = this.view
    this.camera.projectionMatrix.makePerspective(left * k, right * k, top * k, bottom * k, near, 6)
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert()
  }

  // While it falls the canvas grows to the edges of the window, so the cloth
  // leaves by the bottom of the screen and not by the bottom of its own box.
  openView() {
    const { style, parentElement } = this.canvas
    const box = parentElement.getBoundingClientRect()
    const across = document.documentElement.clientWidth
    const down = Math.max(window.innerHeight, box.bottom + this.canvas.offsetHeight * 0.1)
    const up = Math.min(0, box.top - MARGIN.top * box.width)
    Object.assign(style, { left: `${-box.left}px`, top: `${up - box.top}px`, width: `${across}px`, height: `${down - up}px` })
    const y = (px) => this.h / 2 - (px - box.top) / box.width
    this.view = { left: -box.left / box.width - 0.5, right: (across - box.left) / box.width - 0.5, top: y(up), bottom: y(down) }
    this.frameView()
    this.resize()
  }

  lightScene() {
    const key = new DirectionalLight('#fff1e4', 2.6)
    key.position.set(-1.5, 1.7, 1.9)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    const reach = Math.max(1, this.h) * 1.05
    Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 6 })
    key.shadow.bias = -0.0015
    key.shadow.normalBias = 0.012
    key.shadow.radius = 5
    this.scene.add(key, new AmbientLight('#ffe9ea', 0.35))

    const pmrem = new PMREMGenerator(this.renderer)
    const room = studio()
    this.reflections = pmrem.fromScene(room, 0.04)
    this.scene.environment = this.reflections.texture
    this.scene.environmentIntensity = 0.9
    room.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    pmrem.dispose()

    // The wall and the picture only show the shadow that falls on them.
    this.wall = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ color: '#2a1420', opacity: 0.2 }))
    this.wall.receiveShadow = true
    this.scene.add(this.wall)
  }

  build() {
    const cols = NX + 1
    const rows = this.ny + 1
    const p = new Float32Array(cols * rows * 3)
    const slack = 1.26 // extra cloth across, which has to go into folds
    const dx = (this.width * slack) / NX
    const dy = this.long / this.ny
    // Uneven folds, a few of them deep. No two covers hang alike.
    const [a, b, c] = [Math.random() * 6, Math.random() * 6, Math.random() * 6]
    const fold = (u, v) =>
      Math.sin(u * 27 + a + Math.sin(u * 7 + b) * 1.5 + v * 0.7) * 0.62 + Math.sin(u * 13 + c - v * 0.9) * 0.38
    this.pins = new Map()
    const links = []
    for (let r = 0; r < rows; r++)
      for (let col = 0; col < cols; col++) {
        const i = r * cols + col
        const u = col / NX
        const v = r / this.ny
        p[i * 3] = (u - 0.5) * this.width
        p[i * 3 + 1] = this.h / 2 + this.rise - r * dy
        p[i * 3 + 2] = FRAME + 0.05 + fold(u, v) * (0.022 + 0.045 * Math.min(1, v * 2.2))
        if (r === 0) this.pins.set(i, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])
        if (col < NX) links.push(i, i + 1, dx, 0.8)
        if (r < this.ny) links.push(i, i + cols, dy, 1)
        if (col < NX && r < this.ny) {
          const d = Math.hypot(dx, dy)
          links.push(i, i + cols + 1, d, 0.3, i + 1, i + cols, d, 0.3)
        }
        // Heavy cloth bends in wide curves and never creases.
        if (col < NX - 2) links.push(i, i + 3, dx * 3, 0.14)
        if (r < this.ny - 1) links.push(i, i + cols * 2, dy * 2, 0.4)
        if (r < this.ny - 3) links.push(i, i + cols * 4, dy * 4, 0.12)
      }
    this.links = Float32Array.from(links)
    this.p = p
    this.last = Float32Array.from(p)
  }

  // The surface that is drawn: finer than the cloth that is simulated.
  buildSurface() {
    this.fx = NX * FINE + 1
    this.fy = this.ny * FINE + 1
    const count = this.fx * this.fy
    const index = []
    for (let r = 0; r < this.fy - 1; r++)
      for (let c = 0; c < this.fx - 1; c++) {
        const i = r * this.fx + c
        index.push(i, i + this.fx, i + 1, i + 1, i + this.fx, i + this.fx + 1)
      }
    this.geometry = new BufferGeometry()
    this.geometry.setIndex(index)
    for (const name of ['position', 'normal', 'color']) this.geometry.setAttribute(name, new BufferAttribute(new Float32Array(count * 3), 3))
    this.rowsFine = new Float32Array((this.ny + 1) * this.fx * 3)
    const satin = new MeshPhysicalMaterial({
      color: '#6c0a26',
      vertexColors: true,
      side: DoubleSide,
      roughness: 0.37,
      specularIntensity: 0.85,
      specularColor: '#ffc2cb',
      sheen: 0.55,
      sheenColor: '#d8486c',
      sheenRoughness: 0.5,
    })
    this.mesh = new Mesh(this.geometry, satin)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
  }

  // Catmull-Rom curves through the simulated points, first across, then down.
  smooth() {
    const { p, rowsFine: mid, fx, fy, ny } = this
    const cols = NX + 1
    const out = this.geometry.attributes.position.array
    const curve = (from, to, base, step, n, target, targetStep) => {
      for (let s = 0; s < n; s++) {
        const i0 = base + Math.max(0, s - 1) * step
        const i1 = base + s * step
        const i2 = base + (s + 1) * step
        const i3 = base + Math.min(n, s + 2) * step
        for (let f = 0; f < FINE + (s === n - 1 ? 1 : 0); f++) {
          const t = f / FINE
          const o = target + (s * FINE + f) * targetStep
          for (let k = 0; k < 3; k++) {
            const [A, B, C, D] = [from[i0 + k], from[i1 + k], from[i2 + k], from[i3 + k]]
            to[o + k] = B + 0.5 * t * (C - A + t * (2 * A - 5 * B + 4 * C - D + t * (3 * (B - C) + D - A)))
          }
        }
      }
    }
    for (let r = 0; r <= ny; r++) curve(p, mid, r * cols * 3, 3, NX, r * fx * 3, 3)
    for (let c = 0; c < fx; c++) curve(mid, out, c * 3, fx * 3, ny, c * 3, fx * 3)

    // Light can't get into the bottom of a fold: darken what lies behind its
    // surroundings.
    const shade = this.geometry.attributes.color.array
    const reach = FINE * 2
    for (let r = 0; r < fy; r++)
      for (let c = 0; c < fx; c++) {
        const i = r * fx + c
        const z = out[i * 3 + 2]
        const near = (out[(r * fx + Math.max(0, c - reach)) * 3 + 2] + out[(r * fx + Math.min(fx - 1, c + reach)) * 3 + 2]) / 2
        const far = (out[(r * fx + Math.max(0, c - reach * 2)) * 3 + 2] + out[(r * fx + Math.min(fx - 1, c + reach * 2)) * 3 + 2]) / 2
        const depth = Math.max(0, near - z) * 9 + Math.max(0, far - z) * 5
        const lit = 1 / (1 + depth * 1.9)
        shade[i * 3] = lit
        shade[i * 3 + 1] = shade[i * 3 + 2] = lit * lit
      }
  }

  step() {
    const { p, last, links, pins, held, h } = this
    const pull = GRAVITY * STEP * STEP
    const drag = this.falling ? 0.984 : 0.955
    this.motion = 0
    for (let i = 0; i < p.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const v = (p[i + k] - last[i + k]) * drag
        last[i + k] = p[i + k]
        p[i + k] += v + (k === 1 ? pull : 0)
        this.motion = Math.max(this.motion, Math.abs(v))
      }
    if (this.falling) this.unhook()
    for (let n = 0; n < 9; n++) {
      for (let l = 0; l < links.length; l += 4) {
        const i = links[l] * 3
        const j = links[l + 1] * 3
        const x = p[j] - p[i]
        const y = p[j + 1] - p[i + 1]
        const z = p[j + 2] - p[i + 2]
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6
        const f = ((d - links[l + 2]) / d) * 0.5 * links[l + 3]
        p[i] += x * f
        p[i + 1] += y * f
        p[i + 2] += z * f
        p[j] -= x * f
        p[j + 1] -= y * f
        p[j + 2] -= z * f
      }
      if (held)
        for (const [i, ox, oy] of held.points) {
          p[i * 3] += (held.x + ox - p[i * 3]) * 0.5
          p[i * 3 + 1] += (held.y + oy - p[i * 3 + 1]) * 0.5
          p[i * 3 + 2] += (0.2 - p[i * 3 + 2]) * 0.2
        }
      for (const [i, at] of pins) p.set(at, i * 3)
      // The frame stands off the wall, and the cloth passes through neither.
      for (let i = 0; i < p.length; i += 3) {
        const back = Math.abs(p[i]) < 0.5 && Math.abs(p[i + 1]) < h / 2 ? FRAME + 0.008 : 0.006
        if (p[i + 2] < back) p[i + 2] = back
        // At rest it hangs straight, clear of its neighbours and their labels.
        if (this.falling || held) continue
        const over = Math.abs(p[i]) - this.width / 2 - 0.005
        if (over > 0) p[i] -= Math.sign(p[i]) * over * 0.3
      }
    }
  }

  // One step of the cover coming away, on the simulation's own clock.
  unhook() {
    const t = (this.fallTime += STEP)
    if (t > HANG) {
      this.pins.clear()
      return
    }
    // The last few hooks hold the corner, and slide together into a gather.
    const side = this.corner
    const last = 0.2
    const gone = Math.min(1, t / UNHOOK) ** 1.4 * (1 - last)
    for (const [i, at] of this.pins) {
      const u = side > 0 ? i / NX : 1 - i / NX // 1 at the corner that holds
      if (u < gone) {
        this.pins.delete(i)
        continue
      }
      if (u < 1 - last) continue
      const into = (u - (1 - last)) / last
      const x = side * (0.43 + into * 0.09)
      at[0] += (x - at[0]) * 0.06
      at[2] += (FRAME + 0.05 + Math.sin(into * 14) * 0.035 - at[2]) * 0.06
    }
  }

  draw() {
    this.smooth()
    this.geometry.attributes.position.needsUpdate = true
    this.geometry.attributes.color.needsUpdate = true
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
      this.still = this.motion < 0.0002 && !this.held ? this.still + 1 : 0
      if (this.falling && (this.fallTime > GONE || this.highest() < this.view.bottom - 0.05)) {
        this.gone = true
        this.frame = 0
        this.options.onGone()
        return
      }
      this.frame = this.still > 20 ? 0 : requestAnimationFrame(tick)
    }
    this.frame = requestAnimationFrame(tick)
  }

  highest() {
    let top = -Infinity
    for (let i = 1; i < this.p.length; i += 3) top = Math.max(top, this.p[i])
    return top
  }

  // From a point on the page to a point on the cloth.
  at(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect()
    const { left, right, top, bottom } = this.view
    return [left + ((clientX - r.left) / r.width) * (right - left), top - ((clientY - r.top) / r.height) * (top - bottom)]
  }

  grab(clientX, clientY) {
    if (this.falling) return
    const [x, y] = this.at(clientX, clientY)
    const points = []
    for (let i = 0; i < this.p.length / 3; i++) {
      const [ox, oy] = [this.p[i * 3] - x, this.p[i * 3 + 1] - y]
      if (Math.hypot(ox, oy) < GRIP) points.push([i, ox * 0.5, oy * 0.5])
    }
    this.held = { x, y, from: [x, y], points }
    this.wake()
  }

  pull(clientX, clientY) {
    if (!this.held) return
    const [x, y] = this.at(clientX, clientY)
    this.held.x = x
    this.held.y = y
    // It gives a little under the hand, and then the hooks start to slip.
    if (Math.hypot(x - this.held.from[0], y - this.held.from[1]) > 0.16) this.fall()
    this.wake()
  }

  release() {
    this.held = null
  }

  // It hangs on to the corner it is being pulled away from; pulled straight
  // down, the one further from the hand. A tap has no direction.
  fall() {
    if (this.falling) return
    this.falling = true
    this.fallTime = 0
    const { x = 0, from = [-1] } = this.held ?? {}
    const across = x - from[0]
    this.corner = !this.held ? 1 : Math.abs(across) > 0.08 ? Math.sign(across) : x > 0.1 ? -1 : 1
    this.options.onFall()
    this.openView()
    this.wake()
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth) return
    // A whole window at full sharpness is more than moving cloth needs.
    const sharp = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.2e6 / (clientWidth * clientHeight)))
    this.renderer.setPixelRatio(sharp)
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.draw()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.gone = true
    this.geometry.dispose()
    this.mesh.material.dispose()
    this.wall.geometry.dispose()
    this.wall.material.dispose()
    this.reflections.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
