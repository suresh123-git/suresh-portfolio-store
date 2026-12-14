import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { colors } from '../data'
import { camStops } from './layout'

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
  // Ease each leg so the cart slows into every stop.
  const e = f * f * (3 - 2 * f)
  return { z: a.z + (b.z - a.z) * f, yaw: a.yaw + (b.yaw - a.yaw) * e }
}

// Moves the camera along the corridor toward `target.current` (a stop index, fractional while scrolling).
export function Rig({ target, onStop, reduced }) {
  const { camera, pointer, size } = useThree()
  // Portrait phones see a narrow slice, so widen the lens and turn further toward the tags.
  const narrow = size.width / size.height < 0.9
  const fov = narrow ? 76 : 58
  if (camera.fov !== fov) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  const p = useRef(target.current)
  const look = useRef({ yaw: 0, pitch: 0 })
  const lastStop = useRef(-1)
  const phase = useRef(0)

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    const prev = p.current
    p.current += (target.current - p.current) * (1 - Math.exp(-d * (reduced ? 8 : 2.6)))
    const speed = Math.abs(p.current - prev) / Math.max(d, 1e-4)
    phase.current += d * speed * 9

    const { z, yaw: baseYaw } = sample(p.current)
    const yaw = narrow ? baseYaw * 2.6 : baseYaw
    const lk = look.current
    const k = 1 - Math.exp(-d * 4)
    lk.yaw += (-pointer.x * 0.18 - lk.yaw) * k
    lk.pitch += (pointer.y * 0.08 - lk.pitch) * k

    const bob = reduced ? 0 : Math.sin(phase.current) * 0.02 * Math.min(speed, 1)
    camera.position.set(0, EYE + bob, z)
    camera.rotation.set(-0.05 + lk.pitch, yaw + lk.yaw, 0, 'YXZ')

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
    const yaw = camera.rotation.y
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
