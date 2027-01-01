import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Euler,
  Float32BufferAttribute,
  FrontSide,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  ShaderChunk,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { FACE_MOVES, fullScramble, invert, pushMove, scramble } from './moves.js'

const QUARTER = Math.PI / 2
const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) }
// How far a layer must be dragged before letting go completes the turn. The
// move that helps needs only a small push; any other needs a clearer one.
const HELPFUL = MathUtils.degToRad(13)
const OTHER = MathUtils.degToRad(26)
// On a full scramble there is no helpful move to favour, so all turn alike.
const EVEN = MathUtils.degToRad(14)
// Layers turn a little faster than the pointer, so a short swipe is enough.
const GEAR = 1.5

// How far the whole cube rolls for a drag across it. At 1 its surface would
// stay under the pointer.
const ROLL = 1.4
// Fingers are less exact than a mouse. A touch this many pixels off the cube
// still counts as on it, and one that moves less than TAP is a tap.
const NEAR = 22
const TAP = 10
const FRICTION = 260 // ms for a spin to lose about two thirds of its speed

const tilt = (pitch, yaw) => new Quaternion().setFromEuler(new Euler(pitch, yaw, 0))
const about = (axis, angle) => new Quaternion().setFromAxisAngle(AXES[axis], angle)
const REST = { yaw: -0.66, pitch: 0.46 }
const REST_VIEW = tilt(REST.pitch, REST.yaw)

// The 24 ways a cube can sit square.
const SQUARE = ['x', 'y', 'z'].reduce(
  (all, axis) => {
    const next = [...all]
    for (const q of all)
      for (let k = 1; k < 4; k++) {
        const turned = about(axis, k * QUARTER).multiply(q)
        if (!next.some((o) => Math.abs(o.dot(turned)) > 0.99)) next.push(turned)
      }
    return next
  },
  [new Quaternion()],
)

const FACES = [
  { normal: [1, 0, 0], color: '#c8102e' },
  { normal: [-1, 0, 0], color: '#f25c05' },
  { normal: [0, 1, 0], color: '#e6e3dd' },
  { normal: [0, -1, 0], color: '#f8c60a' },
  { normal: [0, 0, 1], color: '#1546c0' },
  { normal: [0, 0, -1], color: '#078f4e' },
]

// The gallery, as the cube's plastic reflects it: pale walls, a soft light overhead, a
// window on the left, and the white panel behind.
const ROOM = [
  // colour, brightness, position, size
  ['#e9e6e0', 0.55, [0, 0, 0], [24, 18, 24], BackSide],
  ['#ffffff', 4, [0, 8.6, 3], [9, 0.1, 6]],
  ['#fff4e6', 6, [-11.6, 3, 6], [0.1, 8, 7]],
  ['#ffffff', 5, [11.6, 1, 6], [0.1, 10, 5]],
  ['#ffffff', 4.5, [-11.6, -6.5, 1], [0.1, 3.4, 9]],
  ['#ffffff', 3.5, [11.6, -6.5, 1], [0.1, 3, 7]],
  ['#ffffff', 2, [0, 0, -11.6], [16, 8, 0.1]],
]

// A tile: a square with round corners and a soft edge, built as rings from its foot up to
// its middle. The normals lean out a little more the farther they are from the middle, as
// if it swelled, so light rolls across it instead of filling it flat.
function buildTile({ size = 0.884, corner = 0.15, edge = 0.032, swell = 0.3, arc = 8, steps = 5 } = {}) {
  const half = size / 2
  // Each ring: how far out it reaches, how round its corners are, its height, its slope.
  const rings = [[half, corner, -0.03, 0]]
  for (let i = 0; i <= steps; i++) {
    const slope = (i / steps) * QUARTER
    const inset = edge * (1 - Math.cos(slope))
    rings.push([half - inset, corner - inset, edge * Math.sin(slope), slope])
  }
  const points = []
  const normals = []
  for (const [reach, round, z, slope] of rings) {
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i <= arc; i++) {
        const a = (side + i / arc) * QUARTER
        const x = (side === 0 || side === 3 ? 1 : -1) * (reach - round) + round * Math.cos(a)
        const y = (side < 2 ? 1 : -1) * (reach - round) + round * Math.sin(a)
        const up = Math.sin(slope)
        points.push(x, y, z)
        normals.push(...new Vector3(Math.cos(a) * Math.cos(slope) + x * swell * up, Math.sin(a) * Math.cos(slope) + y * swell * up, up).normalize())
      }
    }
  }
  const around = 4 * (arc + 1)
  const middle = points.length / 3
  points.push(0, 0, edge)
  normals.push(0, 0, 1)
  const faces = []
  for (let r = 0; r < rings.length; r++) {
    for (let i = 0; i < around; i++) {
      const a = r * around + i
      const b = r * around + ((i + 1) % around)
      if (r === rings.length - 1) faces.push(a, b, middle)
      else faces.push(a, b, a + around, b, b + around, a + around)
    }
  }
  const tile = new BufferGeometry()
  tile.setAttribute('position', new Float32BufferAttribute(points, 3))
  tile.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  tile.setIndex(faces)
  return tile
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export class CubeScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ surface: HTMLElement, onReady, onChange, onSolved, onFail, reducedMotion: boolean }} options
   *   surface is the area around the canvas where a drag turns the whole cube.
   *   onChange receives { left, moves } after every turn.
   */
  constructor(canvas, options) {
    this.canvas = canvas
    this.options = options
    this.history = []
    this.moves = 0
    this.hard = false
    this.locked = true
    this.solved = false
    this.disposed = false
    this.tweens = new Set()
    this.view = REST_VIEW.clone() // which way the whole cube is facing
    this.goal = null // where the view is easing to, if anywhere
    this.spin = new Vector2() // leftover speed after a drag, in pixels per ms
    this.sway = 0
    this.pointers = new Map()
    this.coarse = window.matchMedia('(pointer: coarse)').matches
    this.wake()
    this.lastInput = performance.now()
    this.hoveredAt = -Infinity

    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.sharpness = Math.min(window.devicePixelRatio, 2)

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(22, 1, 0.1, 60)

    this.buildReflections()

    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap

    // Daylight from the upper left, as on the wall, and a little of it back off the panel.
    const key = new DirectionalLight('#fffaf2', 1.5)
    key.position.set(-4, 7, 7)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.radius = 5
    key.shadow.bias = -0.0012
    key.shadow.normalBias = 0.035
    Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 2, far: 20 })
    const rim = new DirectionalLight('#fffdf8', 2.2)
    rim.position.set(5, 2.5, -6)
    this.scene.add(key, rim)

    this.root = new Group()
    this.scene.add(this.root)
    this.buildCube()
    this.buildShadow()

    this.raycaster = new Raycaster()
    this.resize = this.resize.bind(this)
    this.observer = new ResizeObserver(this.resize)
    this.observer.observe(canvas.parentElement)
    this.resize()

    this.surface = options.surface ?? canvas
    this.surface.addEventListener('pointerdown', this.onDown)
    this.surface.addEventListener('pointermove', this.onMove)
    this.surface.addEventListener('pointerup', this.onUp)
    this.surface.addEventListener('pointercancel', this.onUp)
    this.surface.addEventListener('lostpointercapture', this.onLostCapture)
    this.surface.addEventListener('touchstart', this.onTouchStart, { passive: false })
    this.surface.addEventListener('touchmove', this.onTouchMove, { passive: false })
    this.surface.addEventListener('gesturestart', this.onMenu)
    canvas.addEventListener('contextmenu', this.onMenu)
    canvas.addEventListener('webglcontextlost', this.onLost)
    canvas.addEventListener('webglcontextrestored', this.onRestored)
    window.addEventListener('blur', this.letGo)
    document.addEventListener('visibilitychange', this.letGo)

    this.frame = requestAnimationFrame(this.tick)
    this.intro()
  }

  buildReflections() {
    const pmrem = new PMREMGenerator(this.renderer)
    const room = new Scene()
    const box = new BoxGeometry()
    for (const [color, brightness, position, size, side = FrontSide] of ROOM) {
      const part = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(brightness), side }))
      part.position.set(...position)
      part.scale.set(...size)
      room.add(part)
    }
    this.envTarget?.dispose()
    this.envTarget = pmrem.fromScene(room, 0.03)
    this.scene.environment = this.envTarget.texture
    this.scene.environmentIntensity = 0.76
    room.traverse((o) => o.material?.dispose())
    box.dispose()
    pmrem.dispose()
  }

  // Phones can take the graphics away, often after switching apps. They usually
  // come back, without the reflections; if not, let the page offer another way in.
  onLost = () => {
    this.lostTimer = setTimeout(() => this.options.onFail?.(), 3000)
  }

  onRestored = () => {
    clearTimeout(this.lostTimer)
    this.buildReflections()
    this.wake()
  }

  // Where only a corner of a pixel is covered, read the normal from inside the shape.
  // Read at the pixel's centre it can point away, which leaves dark specks along edges.
  clean(material) {
    material.onBeforeCompile = (shader) => {
      for (const part of ['vertex', 'fragment']) {
        const name = `normal_pars_${part}`
        const chunk = ShaderChunk[name].replace('varying vec3 vNormal', 'centroid varying vec3 vNormal')
        shader[`${part}Shader`] = shader[`${part}Shader`].replace(`#include <${name}>`, chunk)
      }
    }
    return material
  }

  buildCube() {
    const body = this.clean(
      new MeshPhysicalMaterial({ color: '#0b0c10', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    )
    const bodyGeometry = new RoundedBoxGeometry(0.985, 0.985, 0.985, 4, 0.12)
    const tileGeometry = buildTile()
    // Satin plastic under a clear coat: soft shading, and a sheen at the edges rather than
    // a glare that hides the colours.
    const tileMaterials = FACES.map(({ color }) =>
      this.clean(new MeshPhysicalMaterial({ color, roughness: 0.48, clearcoat: 0.75, clearcoatRoughness: 0.16 })),
    )
    this.cubies = []
    this.tiles = []
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          if (!x && !y && !z) continue
          const cubie = new Group()
          cubie.position.set(x, y, z)
          cubie.userData.home = cubie.position.clone()
          const block = new Mesh(bodyGeometry, body)
          block.castShadow = block.receiveShadow = true
          cubie.add(block)
          FACES.forEach(({ normal }, face) => {
            const n = new Vector3(...normal)
            if (n.dot(cubie.position) < 0.5) return
            const tile = new Mesh(tileGeometry, tileMaterials[face])
            tile.position.copy(n).multiplyScalar(0.487)
            tile.quaternion.setFromUnitVectors(AXES.z, n)
            tile.receiveShadow = true
            cubie.add(tile)
            this.tiles.push({ cubie, face, normal: n })
          })
          this.root.add(cubie)
          this.cubies.push(cubie)
        }
  }

  buildShadow() {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(38,32,22,0.4)')
    g.addColorStop(0.45, 'rgba(38,32,22,0.14)')
    g.addColorStop(1, 'rgba(38,32,22,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    this.shadow = new Mesh(
      new PlaneGeometry(4.6, 2.9),
      new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }),
    )
    this.shadow.rotation.x = -Math.PI / 2
    // A little behind the cube, away from the light, so it ends before the canvas does.
    this.shadow.position.set(0, -2.7, -0.5)
    this.scene.add(this.shadow)
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement
    if (!w || !h) return
    this.renderer.setPixelRatio(this.sharpness)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // Fit a sphere around the cube in the tighter direction.
    const half = MathUtils.degToRad(this.camera.fov / 2)
    const tight = Math.min(half, Math.atan(Math.tan(half) * this.camera.aspect))
    this.distance = 2.72 / Math.sin(tight)
    this.camera.position.set(0, 0.5, this.distance)
    this.camera.lookAt(0, -0.15, 0)
    this.camera.updateProjectionMatrix()
    // Radians the cube rolls per pixel, so a drag feels the same at any size.
    const pixelsPerUnit = h / (2 * this.distance * Math.tan(half))
    this.rollRate = ROLL / (1.5 * pixelsPerUnit)
    // Resizing clears the canvas. Phones do it whenever the address bar moves, so
    // draw again at once or the cube blinks.
    this.renderer.render(this.scene, this.camera)
  }

  // ── Animation ──────────────────────────────────────────────

  tween(duration, update, ease = easeOut) {
    return new Promise((resolve) => {
      this.tweens.add({ start: performance.now(), duration, update, ease, resolve })
    })
  }

  tick = (now) => {
    if (this.disposed) return
    for (const t of [...this.tweens]) {
      const p = MathUtils.clamp((now - t.start) / t.duration, 0, 1)
      t.update(t.ease(p))
      if (p === 1) {
        this.tweens.delete(t)
        t.resolve()
      }
    }
    const gap = now - (this.lastTick ?? now)
    const dt = Math.min(gap, 50)
    this.lastTick = now
    if (!this.spinning) {
      if (this.goal) {
        this.view.slerp(this.goal, 1 - Math.exp(-dt / this.ease))
        if (this.view.angleTo(this.goal) < 0.002) this.goal = null
      } else if (!this.drag && this.spin.lengthSq() > 0.0001) {
        this.roll(this.spin.x * dt, this.spin.y * dt)
        this.spin.multiplyScalar(Math.exp(-dt / FRICTION))
        if (this.spin.lengthSq() <= 0.0001) this.level()
      }
    }
    // Hold still while someone is lining up a turn.
    const still =
      this.options.reducedMotion || this.coarse || this.hard || this.spinning || this.drag || now - this.hoveredAt < 1500
    const before = this.sway
    this.sway += ((still ? 0 : Math.sin(now / 2400) * 0.07) - this.sway) * (1 - Math.exp(-dt / 130))
    this.root.quaternion.copy(this.view).premultiply(about('y', this.sway))
    const moving =
      this.tweens.size || this.goal || this.drag || this.spinning ||
      this.spin.lengthSq() > 0.0001 || Math.abs(this.sway - before) > 1e-5
    if (moving) this.wake()
    // Draw only while something moves, so phones stay cool and quick.
    if (now < this.awakeUntil) {
      this.renderer.render(this.scene, this.camera)
      this.keepUp(gap)
    }

    const idle = now - this.lastInput > 3500
    if (idle && !this.locked && !this.active && !this.drag && !this.options.reducedMotion) {
      this.lastInput = now
      this.nudge()
    }
    this.frame = requestAnimationFrame(this.tick)
  }

  wake() {
    this.awakeUntil = performance.now() + 250
  }

  // On a slow phone, draw fewer pixels rather than fewer frames.
  keepUp(gap) {
    if (gap > 250) return
    this.pace = (this.pace ?? 16) * 0.92 + gap * 0.08
    if (this.pace < 40 || this.sharpness <= 1) return
    this.sharpness = Math.max(1, this.sharpness * 0.75)
    this.pace = 16
    this.resize()
  }

  async intro(from = 0.7) {
    const { reducedMotion } = this.options
    const moves = scramble()
    if (reducedMotion) {
      moves.forEach((m) => this.apply(m))
    } else {
      this.spinning = true
      await this.tween(900, (t) => {
        this.root.scale.setScalar(from + (1 - from) * t)
        this.shadow.material.opacity = t
        this.view = tilt(REST.pitch * t, REST.yaw - (1 - t) * 2.4)
      })
      this.spinning = false
      for (const m of moves) await this.turn(m, 380)
    }
    if (this.disposed) return
    this.begin(moves)
  }

  // Hand the scrambled cube over to the visitor.
  begin(moves) {
    this.history = moves.reduce(pushMove, [])
    this.moves = 0
    this.locked = false
    this.lastInput = performance.now() - 2300 // so the first hint comes soon
    this.wake()
    this.startedAt = null
    this.options.onReady?.({ left: this.history.length })
  }

  // Swap between the short puzzle and a full scramble. Returns false when the
  // cube is busy, or when landing the last turn has just solved it.
  setHard(hard) {
    if (this.locked || this.drag) return false
    this.stopNudge()
    this.finish()
    if (this.locked || this.active) return false
    this.hard = hard
    this.locked = true
    if (hard) this.scrambleFully()
    else this.restart()
    return true
  }

  async scrambleFully() {
    // It goes on top of whatever is already turned.
    const before = this.history
    const moves = fullScramble()
    for (const m of moves) {
      if (this.options.reducedMotion) this.apply(m)
      else await this.turn(m, 80)
    }
    if (!this.disposed) this.begin([...before, ...moves])
  }

  // Shrink away, come back solved, and scramble just a little.
  async restart() {
    const { reducedMotion } = this.options
    if (!reducedMotion) {
      await this.tween(220, (t) => {
        this.root.scale.setScalar(1 - 0.99 * t)
        this.shadow.material.opacity = 1 - t
      })
      if (this.disposed) return
    }
    this.cubies.forEach((c) => {
      c.position.copy(c.userData.home)
      c.quaternion.identity()
    })
    this.goal = null
    this.spin.set(0, 0)
    this.view = REST_VIEW.clone()
    this.intro(0.01)
  }

  // ── Turning the whole cube ─────────────────────────────────

  // Roll the cube by a drag of so many pixels. It turns about the screen's own
  // axes, never the cube's, so every direction works from any position.
  roll(dx, dy) {
    const distance = Math.hypot(dx, dy)
    if (!distance) return
    const axis = new Vector3(dy / distance, dx / distance, 0)
    const step = new Quaternion().setFromAxisAngle(axis, distance * this.rollRate)
    this.view.premultiply(step).normalize()
  }

  // Straighten a cube left leaning, without changing which sides are showing:
  // its most upright edge is brought to vertical.
  level() {
    const [up] = Object.values(AXES)
      .map((a) => a.clone().applyQuaternion(this.view))
      .sort((a, b) => Math.abs(b.y) - Math.abs(a.y))
    const lean = Math.atan2(up.x * Math.sign(up.y), Math.abs(up.y))
    this.ease = 160
    this.goal = about('z', lean).multiply(this.view)
    if (this.options.reducedMotion) this.view.copy(this.goal)
  }

  // The square position closest to how the cube is being held.
  get held() {
    const q = REST_VIEW.clone().invert().multiply(this.goal ?? this.view)
    return SQUARE.reduce((a, b) => (Math.abs(b.dot(q)) > Math.abs(a.dot(q)) ? b : a))
  }

  // Bring the next side round, for people using the keyboard.
  look(axis, quarters) {
    if (this.solved || this.spinning) return
    this.lastInput = performance.now()
    this.spin.set(0, 0)
    this.ease = 90
    this.goal = REST_VIEW.clone().multiply(about(axis, quarters * QUARTER).multiply(this.held))
    if (this.options.reducedMotion) this.view.copy(this.goal)
  }

  // ── Turning layers ─────────────────────────────────────────

  grab(axis, layer) {
    const pivot = new Group()
    this.root.add(pivot)
    const members = this.cubies.filter((c) => Math.round(c.position[axis]) === layer)
    members.forEach((c) => pivot.add(c))
    this.active = { pivot, members, axis, layer, angle: 0 }
    return this.active
  }

  rotateActive(angle) {
    this.active.angle = angle
    this.active.pivot.quaternion.setFromAxisAngle(AXES[this.active.axis], angle)
  }

  release(turns) {
    this.rotateActive(turns * QUARTER)
    const { pivot, members } = this.active
    const q = pivot.quaternion
    members.forEach((c) => {
      c.position.applyQuaternion(q).round()
      c.quaternion.premultiply(q).normalize()
      this.root.add(c)
    })
    this.root.remove(pivot)
    this.root.updateMatrixWorld(true)
    this.active = null
  }

  apply(move) {
    this.grab(move.axis, move.layer)
    this.release(move.turns)
  }

  async turn(move, duration = 320) {
    const signed = move.turns === 3 ? -1 : move.turns
    this.grab(move.axis, move.layer)
    await this.tween(duration, (t) => this.rotateActive(signed * QUARTER * t), easeInOut)
    if (!this.disposed) this.release(signed)
  }

  // Ease the held layer to its final angle, then count the turn. A new touch
  // can land it early through finish(), so fast turning never has to wait.
  settle(turns, duration, ease) {
    const mine = this.active
    const from = mine.angle
    mine.settling = turns
    this.tween(
      duration,
      (t) => {
        if (this.active === mine) this.rotateActive(from + (turns * QUARTER - from) * t)
      },
      ease,
    ).then(() => {
      if (this.active === mine && !this.disposed) this.finish()
    })
  }

  finish() {
    if (this.active?.settling === undefined) return
    const { axis, layer, settling: turns } = this.active
    this.release(turns)
    if (turns % 4) this.commit({ axis, layer, turns })
  }

  // A turn made by the visitor, whether dragged, typed or asked for.
  commit(move) {
    this.history = pushMove(this.history, move)
    this.moves += 1
    this.startedAt ??= performance.now()
    this.lastInput = performance.now()
    const solved = this.isSolved()
    this.options.onChange?.({ left: solved ? 0 : this.history.length, moves: this.moves })
    if (solved) this.celebrate()
  }

  async play(move) {
    if (this.locked || this.drag) return
    this.stopNudge()
    this.finish()
    if (this.locked || this.active) return
    this.startedAt ??= performance.now()
    const turns = move.turns === 3 ? -1 : move.turns
    this.grab(move.axis, move.layer)
    this.settle(turns, this.options.reducedMotion ? 1 : 320, easeInOut)
  }

  playFace(letter, reverse) {
    if (!FACE_MOVES[letter]) return
    // R is whichever side is on the right as the cube is held now.
    const { axis, layer } = FACE_MOVES[letter]
    const side = AXES[axis].clone().multiplyScalar(layer).applyQuaternion(this.held.clone().invert())
    const move = Object.values(FACE_MOVES).find((m) => side.dot(AXES[m.axis]) * m.layer > 0.5)
    this.play(reverse ? invert(move) : move)
  }

  // The turn that leads home. A full scramble gets no hints.
  get nextMove() {
    if (this.hard) return undefined
    const last = this.history[this.history.length - 1]
    return last && invert(last)
  }

  playNext() {
    if (this.nextMove) this.play(this.nextMove)
  }

  // Tip the right layer a little and let it fall back, to show what to do.
  async nudge() {
    const move = this.nextMove
    if (!move || this.locked || this.active || this.drag) return
    const signed = move.turns === 3 ? -1 : 1
    this.grab(move.axis, move.layer)
    const mine = this.active
    mine.nudge = true
    await this.tween(900, (t) => {
      if (this.active === mine) this.rotateActive(Math.sin(t * Math.PI) * 0.38 * signed)
    }, (t) => t)
    if (this.active === mine && !this.disposed) this.release(0)
  }

  stopNudge() {
    if (this.active?.nudge) this.release(0)
  }

  isSolved() {
    const seen = {}
    const n = new Vector3()
    return this.tiles.every(({ cubie, face, normal }) => {
      n.copy(normal).applyQuaternion(cubie.quaternion).round()
      const side = `${n.x + 0},${n.y + 0},${n.z + 0}`
      seen[side] ??= face
      return seen[side] === face
    })
  }

  async celebrate() {
    this.locked = true
    this.solved = true
    const seconds = (performance.now() - this.startedAt) / 1000
    this.options.onSolved?.({ moves: this.moves, seconds })
    if (this.options.reducedMotion) return
    this.spinning = true
    const from = this.root.quaternion.clone()
    const home = this.cubies.map((c) => c.position.clone())
    await this.tween(1300, (t) => {
      this.view = from.clone().slerp(REST_VIEW, t).premultiply(about('y', Math.PI * 2 * t))
      const spread = 1 + Math.sin(t * Math.PI) * 0.14
      this.cubies.forEach((c, i) => c.position.copy(home[i]).multiplyScalar(spread))
    }, easeInOut)
  }

  // ── Pointer input ──────────────────────────────────────────

  pointer(e) {
    const r = this.canvas.getBoundingClientRect()
    return new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
  }

  // What a touch lands on. A finger that just misses is moved in to the cube.
  hit(e) {
    const direct = this.hitAt(e.clientX, e.clientY)
    if (direct || e.pointerType !== 'touch') return direct
    const r = this.canvas.getBoundingClientRect()
    const inward = new Vector2(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY).normalize()
    for (let by = 6; by <= NEAR; by += 4) {
      const near = this.hitAt(e.clientX + inward.x * by, e.clientY + inward.y * by)
      if (near) return near
    }
    return null
  }

  hitAt(clientX, clientY) {
    this.raycaster.setFromCamera(this.pointer({ clientX, clientY }), this.camera)
    const [hit] = this.raycaster.intersectObjects(this.cubies, true)
    if (!hit) return null
    const point = this.root.worldToLocal(hit.point.clone())
    const eye = this.root.worldToLocal(this.camera.position.clone())
    // Take the outer face nearest the touch, of those facing the viewer. Working
    // from the cube, not the part that was hit, means gaps and edges count too.
    const [axis] = ['x', 'y', 'z']
      .filter((a) => Math.abs(eye[a]) > 1.5 && eye[a] * point[a] > 0)
      .sort((a, b) => Math.abs(point[b]) - Math.abs(point[a]))
    if (!axis) return null
    return { point, normal: AXES[axis].clone().multiplyScalar(Math.sign(point[axis])), axis }
  }

  // Pixels that one unit along a cube-local direction covers on screen.
  project(point, direction) {
    const r = this.canvas.getBoundingClientRect()
    const toScreen = (v) => {
      const p = this.root.localToWorld(v.clone()).project(this.camera)
      return new Vector2((p.x * r.width) / 2, (-p.y * r.height) / 2)
    }
    return toScreen(point.clone().add(direction)).sub(toScreen(point))
  }

  onMenu = (e) => e.preventDefault()

  // Safari's back swipe starts at the screen's edges, right beside the cube.
  onTouchStart = (e) => {
    const { clientX: x } = e.changedTouches[0]
    const edge = x < 28 || x > window.innerWidth - 28
    if (edge && e.cancelable && !e.target.closest('a, button')) e.preventDefault()
  }

  // A drag here never scrolls or zooms the page, even where touch-action is
  // ignored. On very short screens the page itself has to scroll.
  onTouchMove = (e) => {
    const ours = e.target === this.canvas || getComputedStyle(this.surface).touchAction === 'none'
    if (ours && e.cancelable) e.preventDefault()
  }

  onLostCapture = (e) => {
    if (e.target === this.surface && this.pointers.has(e.pointerId)) this.letGo()
  }

  // Forget every touch. Phones don't always say when one ended, and a touch that
  // never ends would make each later one look like a second finger.
  letGo = () => {
    this.pointers.clear()
    const d = this.drag
    this.drag = null
    this.spin.set(0, 0)
    if (d?.unit && this.active && this.active.settling === undefined) this.settle(this.landing(d, false), 180, easeOut)
  }

  onDown = (e) => {
    if (this.solved || e.target.closest('a, button')) return
    this.lastInput = performance.now()
    if (e.isPrimary) this.letGo() // the first finger down, so any others are stale
    else if (this.drag?.unit) return // a palm or second finger can't stop a turn
    this.spin.set(0, 0) // a touch catches a cube that is still rolling
    this.goal = null
    this.pointers.set(e.pointerId, new Vector2(e.clientX, e.clientY))
    this.surface.setPointerCapture(e.pointerId)
    if (this.drag) {
      // Two fingers together mean the whole cube, wherever they landed.
      this.drag = { orbit: true, time: e.timeStamp }
      return
    }
    this.stopNudge()
    if (!this.locked) this.finish()
    if (this.solved) return
    const turnable = !this.locked && !this.active && e.button === 0 && e.target === this.canvas
    const hit = turnable ? this.hit(e) : null
    this.drag = {
      start: new Vector2(e.clientX, e.clientY),
      began: e.timeStamp,
      time: e.timeStamp,
      slack: e.pointerType === 'touch' ? TAP : 6,
      hit,
      orbit: !hit,
    }
  }

  onMove = (e) => {
    const d = this.drag
    const last = this.pointers.get(e.pointerId)
    if (!d) this.hoveredAt = performance.now()
    if (!d || !last) return
    const now = new Vector2(e.clientX, e.clientY)
    this.pointers.set(e.pointerId, now)
    this.lastInput = performance.now()
    if (d.orbit) {
      const step = now.clone().sub(last).divideScalar(this.pointers.size)
      if (!this.spinning) this.roll(step.x, step.y)
      // Average the speed over the last few moves, for the throw on release.
      const dt = Math.max(e.timeStamp - d.time, 1)
      this.spin.lerp(step.divideScalar(dt), Math.min(dt / 40, 1))
      d.time = e.timeStamp
      return
    }
    const delta = now.clone().sub(d.start)
    if (!d.unit) {
      const length = delta.length()
      if (length < d.slack) return
      const [best, other] = ['x', 'y', 'z']
        .filter((a) => a !== d.hit.axis)
        .map((a) => {
          const screen = this.project(d.hit.point, AXES[a])
          return { along: AXES[a], screen, match: Math.abs(screen.clone().normalize().dot(delta)) }
        })
        .sort((a, b) => b.match - a.match)
      // Between two directions, wait for a little more before choosing.
      if (length < d.slack + 8 && best.match < other.match * 1.35) return
      const { along, screen } = best
      const spin = d.hit.normal.clone().cross(along)
      const axis = ['x', 'y', 'z'].find((a) => Math.abs(spin[a]) > 0.5)
      d.sign = Math.sign(spin[axis])
      d.unit = screen
      // The layer starts from rest here, but the distance so far still counts.
      d.head = this.angleFor(d, delta)
      d.start = now
      this.startedAt ??= performance.now()
      this.grab(axis, MathUtils.clamp(Math.round(d.hit.point[axis]), -1, 1))
      return
    }
    const angle = this.angleFor(d, delta)
    d.velocity = (angle - this.active.angle) / Math.max(e.timeStamp - d.time, 1)
    d.time = e.timeStamp
    this.rotateActive(angle)
  }

  // Arc length over radius, so the layer stays under the pointer.
  angleFor(d, delta) {
    const travel = delta.dot(d.unit) / d.unit.lengthSq()
    return MathUtils.clamp((travel / 1.5) * GEAR * d.sign, -2 * QUARTER, 2 * QUARTER)
  }

  // How many quarter turns a layer let go of now should land on.
  landing(d, flicked) {
    const { axis, layer, angle } = this.active
    const way = Math.sign(angle)
    const next = this.nextMove
    const helps =
      next?.axis === axis &&
      next.layer === layer &&
      (next.turns === 2 || next.turns === (way > 0 ? 1 : 3))
    const whole = Math.floor(Math.abs(angle) / QUARTER)
    const rest = Math.abs(angle) - whole * QUARTER
    // Past a quarter turn, only a clear second one counts.
    if (whole) return way * (whole + (rest > QUARTER / 2 ? 1 : 0))
    const reach = rest + Math.max(0, d.head * way)
    const far = reach > (this.hard ? EVEN : helps ? HELPFUL : OTHER)
    return far || (flicked && rest > 0.1) ? way : 0
  }

  onUp = (e) => {
    if (!this.pointers.delete(e.pointerId)) return
    const d = this.drag
    if (!d || this.pointers.size) return
    this.drag = null
    if (d.orbit) {
      // Let go while moving and it keeps rolling; pause first and it stays put.
      const paused = e.timeStamp - d.time > 60
      if (paused || this.spinning || this.options.reducedMotion || e.type === 'pointercancel') this.spin.set(0, 0)
      if (!this.spinning && this.spin.lengthSq() <= 0.0001) this.level()
      return
    }
    if (!d.unit) {
      // A tap plays the next turn, so nobody has to swipe to get in.
      if (e.type === 'pointerup' && e.timeStamp - d.began < 600) this.playNext()
      return
    }
    const recent = e.type === 'pointerup' && e.timeStamp - d.time < 80
    const flicked = recent && (d.velocity ?? 0) * Math.sign(this.active.angle) > 0.0015
    const turns = this.landing(d, flicked)
    this.settle(turns, this.options.reducedMotion ? 1 : 180, easeOut)
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.surface.removeEventListener('pointerdown', this.onDown)
    this.surface.removeEventListener('pointermove', this.onMove)
    this.surface.removeEventListener('pointerup', this.onUp)
    this.surface.removeEventListener('pointercancel', this.onUp)
    this.surface.removeEventListener('lostpointercapture', this.onLostCapture)
    this.surface.removeEventListener('touchstart', this.onTouchStart)
    this.surface.removeEventListener('touchmove', this.onTouchMove)
    this.surface.removeEventListener('gesturestart', this.onMenu)
    this.canvas.removeEventListener('contextmenu', this.onMenu)
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onRestored)
    window.removeEventListener('blur', this.letGo)
    document.removeEventListener('visibilitychange', this.letGo)
    clearTimeout(this.lostTimer)
    this.scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    this.envTarget.dispose()
    this.renderer.dispose()
  }
}
