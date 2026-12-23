import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  Euler,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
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
  { normal: [1, 0, 0], color: '#EE3E46' },
  { normal: [-1, 0, 0], color: '#FF8A3D' },
  { normal: [0, 1, 0], color: '#FFFFFF' },
  { normal: [0, -1, 0], color: '#FFC933' },
  { normal: [0, 0, 1], color: '#1F6BFF' },
  { normal: [0, 0, -1], color: '#1FB57A' },
]

const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export class CubeScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ surface: HTMLElement, onReady, onChange, onSolved, reducedMotion: boolean }} options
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
    this.lastInput = performance.now()
    this.hoveredAt = -Infinity

    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(22, 1, 0.1, 60)

    const pmrem = new PMREMGenerator(this.renderer)
    const room = new RoomEnvironment()
    this.envTarget = pmrem.fromScene(room, 0.04)
    this.scene.environment = this.envTarget.texture
    this.scene.environmentIntensity = 0.42
    room.dispose()
    pmrem.dispose()

    const key = new DirectionalLight('#ffffff', 1.55)
    key.position.set(3, 6, 6)
    this.scene.add(key, new AmbientLight('#e6efff', 1.15))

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
    canvas.addEventListener('contextmenu', this.onMenu)

    this.frame = requestAnimationFrame(this.tick)
    this.intro()
  }

  buildCube() {
    const body = new MeshPhysicalMaterial({
      color: '#0d1d3a',
      roughness: 0.32,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
    })
    const bodyGeometry = new RoundedBoxGeometry(0.985, 0.985, 0.985, 4, 0.11)
    const tileGeometry = new RoundedBoxGeometry(0.85, 0.85, 0.05, 4, 0.024)
    const tileMaterials = FACES.map(
      ({ color }) =>
        new MeshPhysicalMaterial({
          color,
          // Barely glossy: a glare on the side facing you would hide its colours.
          roughness: 0.62,
          specularIntensity: 0.5,
          clearcoat: 0.18,
          clearcoatRoughness: 0.35,
        }),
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
          cubie.add(new Mesh(bodyGeometry, body))
          FACES.forEach(({ normal }, face) => {
            const n = new Vector3(...normal)
            if (n.dot(cubie.position) < 0.5) return
            const tile = new Mesh(tileGeometry, tileMaterials[face])
            tile.position.copy(n).multiplyScalar(0.487)
            tile.quaternion.setFromUnitVectors(AXES.z, n)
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
    g.addColorStop(0, 'rgba(20,60,140,0.42)')
    g.addColorStop(0.45, 'rgba(20,60,140,0.16)')
    g.addColorStop(1, 'rgba(20,60,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    this.shadow = new Mesh(
      new PlaneGeometry(5, 5),
      new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }),
    )
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.position.y = -2.7
    this.scene.add(this.shadow)
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // Fit a sphere around the cube in the tighter direction.
    const half = MathUtils.degToRad(this.camera.fov / 2)
    const tight = Math.min(half, Math.atan(Math.tan(half) * this.camera.aspect))
    this.distance = 2.95 / Math.sin(tight)
    this.camera.position.set(0, 0.5, this.distance)
    this.camera.lookAt(0, -0.15, 0)
    this.camera.updateProjectionMatrix()
    // Radians the cube rolls per pixel, so a drag feels the same at any size.
    const pixelsPerUnit = h / (2 * this.distance * Math.tan(half))
    this.rollRate = ROLL / (1.5 * pixelsPerUnit)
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
    const dt = Math.min(now - (this.lastTick ?? now), 50)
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
      this.options.reducedMotion || this.hard || this.spinning || this.drag || now - this.hoveredAt < 1500
    this.sway += ((still ? 0 : Math.sin(now / 2400) * 0.07) - this.sway) * (1 - Math.exp(-dt / 130))
    this.root.quaternion.copy(this.view).premultiply(about('y', this.sway))
    this.renderer.render(this.scene, this.camera)

    const idle = now - this.lastInput > 6000
    if (idle && !this.locked && !this.active && !this.drag && !this.options.reducedMotion) {
      this.lastInput = now
      this.nudge()
    }
    this.frame = requestAnimationFrame(this.tick)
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
    this.lastInput = performance.now()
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
      if (this.active === mine) this.rotateActive(Math.sin(t * Math.PI) * 0.3 * signed)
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
      const spread = 1 + Math.sin(t * Math.PI) * 0.22
      this.cubies.forEach((c, i) => c.position.copy(home[i]).multiplyScalar(spread))
    }, easeInOut)
  }

  // ── Pointer input ──────────────────────────────────────────

  pointer(e) {
    const r = this.canvas.getBoundingClientRect()
    return new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
  }

  hit(e) {
    this.raycaster.setFromCamera(this.pointer(e), this.camera)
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

  onDown = (e) => {
    if (this.solved || e.target.closest('a, button')) return
    this.lastInput = performance.now()
    this.spin.set(0, 0) // a touch catches a cube that is still rolling
    this.goal = null
    this.pointers.set(e.pointerId, new Vector2(e.clientX, e.clientY))
    this.surface.setPointerCapture(e.pointerId)
    if (this.drag) {
      // A second finger means the whole cube, wherever the first one landed.
      if (this.drag.unit) this.release(0)
      this.drag = { orbit: true, time: e.timeStamp }
      return
    }
    this.stopNudge()
    if (!this.locked) this.finish()
    if (this.solved) return
    const turnable = !this.locked && !this.active && e.button === 0 && e.target === this.canvas
    const hit = turnable ? this.hit(e) : null
    this.drag = { start: new Vector2(e.clientX, e.clientY), time: e.timeStamp, hit, orbit: !hit }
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
      if (length < 6) return
      const [best, other] = ['x', 'y', 'z']
        .filter((a) => a !== d.hit.axis)
        .map((a) => {
          const screen = this.project(d.hit.point, AXES[a])
          return { along: AXES[a], screen, match: Math.abs(screen.clone().normalize().dot(delta)) }
        })
        .sort((a, b) => b.match - a.match)
      // Between two directions, wait for a little more before choosing.
      if (length < 16 && best.match < other.match * 1.35) return
      const { along, screen } = best
      const spin = d.hit.normal.clone().cross(along)
      const axis = ['x', 'y', 'z'].find((a) => Math.abs(spin[a]) > 0.5)
      d.sign = Math.sign(spin[axis])
      d.unit = screen
      d.start = now
      this.startedAt ??= performance.now()
      this.grab(axis, MathUtils.clamp(Math.round(d.hit.point[axis]), -1, 1))
      return
    }
    // Arc length over radius, so the layer stays under the pointer.
    const travel = delta.dot(d.unit) / d.unit.lengthSq()
    const angle = MathUtils.clamp((travel / 1.5) * GEAR * d.sign, -2 * QUARTER, 2 * QUARTER)
    d.velocity = (angle - this.active.angle) / Math.max(e.timeStamp - d.time, 1)
    d.time = e.timeStamp
    this.rotateActive(angle)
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
    if (!d.unit) return
    const { axis, layer, angle } = this.active
    const way = Math.sign(angle)
    const next = this.nextMove
    const helps =
      next?.axis === axis &&
      next.layer === layer &&
      (next.turns === 2 || next.turns === (way > 0 ? 1 : 3))
    const whole = Math.floor(Math.abs(angle) / QUARTER)
    const rest = Math.abs(angle) - whole * QUARTER
    const recent = e.timeStamp - d.time < 80
    const flicked = !whole && recent && (d.velocity ?? 0) * way > 0.0015 && rest > 0.1
    // Past a quarter turn, only a clear second one counts.
    const far = rest > (whole ? QUARTER / 2 : this.hard ? EVEN : helps ? HELPFUL : OTHER)
    const turns = e.type === 'pointercancel' ? 0 : way * (whole + (far || flicked ? 1 : 0))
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
    this.canvas.removeEventListener('contextmenu', this.onMenu)
    this.scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    this.envTarget.dispose()
    this.renderer.dispose()
  }
}
