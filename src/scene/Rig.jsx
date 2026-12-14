import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { colors } from '../data'
import { camStops } from './layout'
import { easeInOutCubic, easeOutCubic, hermite, motion } from './motion'

const C = colors
const EYE = 1.6
const tmp = new Vector3()

function sample(p) {
  const last = camStops.length - 1
  const c = Math.min(Math.max(p, 0), last)
  const i = Math.min(Math.floor(c), last - 1)
  const f = c - i
  const a = camStops[i]
  const b = camStops[i + 1]
  const e = f * f * (3 - 2 * f)
  // Look down the corridor while walking, then turn toward the aisle on arrival.
  const glance = 1 - 0.85 * Math.sin(Math.PI * f)
  return { z: a.z + (b.z - a.z) * f, yaw: (a.yaw + (b.yaw - a.yaw) * e) * glance }
}

export const INTRO_Z = 17.5

// Phones and tablets have no hover, so the mouse-parallax look is for fine pointers only.
const finePointer = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

// Glides the camera between stops on a timed, eased path. `target.current` is the stop to reach.
// While a finger drags (`motion.drag`), the cart leans toward the next stop; on release it
// walks there on the same timed glide as a scroll, starting at the speed it already had. The head turns separately (`motion.look`).
export function Rig({ target, onStop, reduced, ready }) {
  const { camera, pointer, size, clock } = useThree()
  // Portrait phones see a narrow slice, so widen the lens and turn further to face a shelf.
  const narrow = size.width / size.height < 0.9
  const fov = narrow ? 76 : 58
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  motion.lookMax = narrow ? 0.7 : 0.5
  const travel = useRef({ from: 0, to: 0, t0: 0, dur: 1, ease: easeInOutCubic, v: 0, dragged: false })
  const p = useRef(0)
  const seq = useRef(0)
  const vel = useRef(0) // the cart's speed along the route, in stops per second
  const look = useRef({ yaw: 0, pitch: 0, head: 0 })
  const lastStop = useRef(-1)
  const phase = useRef(0)
  const introStart = useRef(null)

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    const now = clock.elapsedTime
    const tr = travel.current
    const prev = p.current

    if (motion.drag !== null) {
      // The finger only leans the cart a little; follow it with light smoothing.
      p.current += (motion.drag - p.current) * (1 - Math.exp(-d * 14))
      tr.from = tr.to = p.current
      tr.t0 = now
      tr.dur = 0.01
      tr.dragged = true
    } else {
      if (target.current !== tr.to || motion.seq !== seq.current) {
        seq.current = motion.seq
        const dist = target.current - p.current
        tr.from = p.current
        tr.to = target.current
        tr.t0 = now
        tr.v = 0
        tr.ease = easeInOutCubic
        if (reduced) {
          tr.ease = easeOutCubic
          tr.dur = 0.35
        } else if (Math.abs(dist) < 0.5) {
          tr.dur = 0.5 + Math.abs(dist) * 1.2
        } else {
          tr.dur = Math.min(1.25 + Math.abs(dist) * 0.55, 3.4)
        }
        // Coming off a drag: carry the cart's current speed into the glide (never backwards,
        // never so fast it overshoots), so there is no jolt when the finger lifts.
        if (tr.dragged && !reduced && Math.abs(dist) > 1e-3) {
          const v = (vel.current * tr.dur) / dist
          tr.v = Math.min(Math.max(v, 0), 2.5)
          tr.ease = null
        }
        tr.dragged = false
      }
      const k = Math.min((now - tr.t0) / tr.dur, 1)
      const e = tr.ease ? tr.ease(k) : hermite(k, tr.v)
      p.current = tr.from + (tr.to - tr.from) * e
    }
    vel.current += ((p.current - prev) / Math.max(d, 1e-4) - vel.current) * Math.min(d * 20, 1)
    motion.p = p.current
    const speed = Math.abs(p.current - prev) / Math.max(d, 1e-4)

    // Opening scene: the doors slide open, then the cart rolls in.
    if (ready && introStart.current === null) introStart.current = now
    if (introStart.current !== null && motion.intro < 1) {
      motion.intro = reduced ? 1 : Math.min((now - introStart.current) / 3.4, 1)
    }
    const walkIn = easeInOutCubic(Math.min(Math.max((motion.intro - 0.28) / 0.72, 0), 1))

    let { z, yaw } = sample(p.current)
    if (narrow) yaw *= 2.6
    if (motion.intro < 1) z = INTRO_Z + (z - INTRO_Z) * walkIn
    const introSpeed = motion.intro > 0.28 && motion.intro < 1 ? Math.sin(Math.PI * walkIn) : 0
    const moving = Math.min(speed * 0.9 + introSpeed, 1)
    phase.current += d * (4 + 7 * moving)

    const lk = look.current
    const kl = 1 - Math.exp(-d * 3)
    const px = finePointer ? pointer.x : 0
    const py = finePointer ? pointer.y : 0
    lk.yaw += (-px * 0.16 - lk.yaw) * kl
    lk.pitch += (py * 0.07 - lk.pitch) * kl
    // The head tracks a dragging finger tightly, and eases into place after a tap or key.
    const kh = 1 - Math.exp(-d * (motion.lookDragging ? 20 : reduced ? 30 : 5))
    lk.head += (motion.look - lk.head) * kh

    const bob = reduced ? 0 : Math.sin(phase.current) * 0.022 * moving
    const sway = reduced ? 0 : Math.sin(phase.current * 0.5) * 0.008 * moving
    motion.walkYaw = yaw
    camera.position.set(0, EYE + bob, z)
    camera.rotation.set(-0.05 + lk.pitch, yaw + lk.yaw + lk.head, sway, 'YXZ')

    const s = Math.round(p.current)
    if (s !== lastStop.current) {
      lastStop.current = s
      onStop(s)
    }
  })
  return null
}

// The shopping cart rides just below the camera, like the visitor is pushing it.
export function Cart() {
  const cart = useRef()
  const { camera } = useThree()
  useFrame(() => {
    if (!cart.current) return
    const yaw = motion.walkYaw
    tmp.set(0.0, -1.0, -1.75).applyAxisAngle(new Vector3(0, 1, 0), yaw)
    cart.current.position.copy(camera.position).add(tmp)
    cart.current.position.y = 0
    cart.current.rotation.set(0, yaw, 0)
  })
  const bar = (args, position, color = C.ink) => (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
  return (
    <group ref={cart}>
      <group position={[0, 0, 0]}>
        {/* basket */}
        {bar([0.9, 0.04, 0.6], [0, 0.6, 0], C.sun)}
        {bar([0.9, 0.42, 0.035], [0, 0.8, 0.3], C.sun)}
        {bar([0.9, 0.42, 0.035], [0, 0.8, -0.3], C.sun)}
        {bar([0.035, 0.42, 0.6], [0.45, 0.8, 0], C.sun)}
        {bar([0.035, 0.42, 0.6], [-0.45, 0.8, 0], C.sun)}
        {bar([0.94, 0.05, 0.05], [0, 1.02, 0.3])}
        {bar([0.94, 0.05, 0.05], [0, 1.02, -0.3])}
        {/* handle */}
        {bar([0.9, 0.06, 0.06], [0, 1.12, 0.42], C.tomato)}
        {bar([0.04, 0.12, 0.04], [0.4, 1.06, 0.36])}
        {bar([0.04, 0.12, 0.04], [-0.4, 1.06, 0.36])}
        {/* legs and wheels */}
        {[
          [-0.38, -0.24],
          [0.38, -0.24],
          [-0.38, 0.24],
          [0.38, 0.24],
        ].map(([x, z]) => (
          <group key={`${x}${z}`}>
            {bar([0.035, 0.52, 0.035], [x, 0.32, z])}
            <mesh position={[x, 0.06, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
              <meshStandardMaterial color={C.ink} />
            </mesh>
          </group>
        ))}
        {/* what's in the cart */}
        {bar([0.28, 0.3, 0.22], [-0.22, 0.77, -0.05], C.teal)}
        {bar([0.22, 0.22, 0.2], [0.12, 0.73, 0.08], C.tomato)}
        {bar([0.18, 0.36, 0.18], [0.3, 0.8, -0.12], C.plum)}
      </group>
    </group>
  )
}
