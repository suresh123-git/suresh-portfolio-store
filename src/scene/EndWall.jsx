import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import { colors, profile } from '../data'
import { CEILING, END_Z, WALL_X } from './layout'
import Label from './Label'

const C = colors
const Z = END_Z + 0.04

// Something on the wall you can click: grows a little under the pointer.
function Clickable({ onPress, children, ...props }) {
  const [hover, setHover] = useState(false)
  useCursor(hover)
  return (
    <group
      {...props}
      scale={hover ? 1.06 : 1}
      onClick={(e) => {
        e.stopPropagation()
        onPress()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      {children}
    </group>
  )
}

// One contact sign, in the same ink-framed style as the aisle signs.
function ExitSign({ title, sub, color, onPress, position }) {
  const dark = color === C.sun
  return (
    <Clickable onPress={onPress} position={position}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.8, 0.7, 0.06]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[1.68, 0.58, 0.02]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Label size={0.19} color={dark ? C.ink : '#ffffff'} position={[0, 0.08, 0.04]} whiteSpace="nowrap">
        {title}
      </Label>
      <Label size={0.105} color={dark ? C.ink : '#ffffff'} position={[0, -0.15, 0.04]} weight="semi" whiteSpace="nowrap">
        {sub}
      </Label>
    </Clickable>
  )
}

// "Store hours": the one thing a recruiter wants to know, said in the store's language.
function Plaque({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[2.36, 1.16, 0.05]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[2.26, 1.06, 0.02]} />
        <meshStandardMaterial color={C.paper} />
      </mesh>
      <mesh position={[0, 0.39, 0.025]}>
        <planeGeometry args={[2.26, 0.28]} />
        <meshBasicMaterial color={C.teal} />
      </mesh>
      <Label size={0.13} color="#ffffff" position={[0, 0.39, 0.03]}>
        STORE HOURS
      </Label>
      <Label size={0.16} position={[0, 0.1, 0.03]} whiteSpace="nowrap">
        Open to senior roles
      </Label>
      <Label size={0.12} color={C.teal} position={[0, -0.13, 0.03]} weight="semi" whiteSpace="nowrap">
        Backend & agentic AI
      </Label>
      <Label size={0.1} color="#6f5b4e" position={[0, -0.34, 0.03]} weight="semi" whiteSpace="nowrap">
        Based in Hyderabad, India
      </Label>
    </group>
  )
}

// A shop door with a lit sign: tap it to glide back to the entrance and walk again.
function WalkAgainDoor({ onPress, position }) {
  return (
    <Clickable onPress={onPress} position={position}>
      {/* frame */}
      <mesh position={[0, 1.0, -0.02]}>
        <boxGeometry args={[1.5, 2.0, 0.08]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {[-0.35, 0.35].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.95, 0.03]}>
            <boxGeometry args={[0.64, 1.8, 0.03]} />
            <meshStandardMaterial color="#bfe9e3" transparent opacity={0.85} />
          </mesh>
          <mesh position={[x > 0 ? x - 0.23 : x + 0.23, 0.95, 0.06]}>
            <boxGeometry args={[0.04, 0.45, 0.04]} />
            <meshStandardMaterial color={C.ink} />
          </mesh>
        </group>
      ))}
      {/* lit sign over the door */}
      <mesh position={[0, 2.2, 0.01]}>
        <boxGeometry args={[1.5, 0.38, 0.08]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 2.2, 0.052]}>
        <planeGeometry args={[1.4, 0.28]} />
        <meshBasicMaterial color={C.teal} />
      </mesh>
      <Label size={0.15} color="#ffffff" position={[0, 2.21, 0.06]} whiteSpace="nowrap">
        WALK AGAIN
      </Label>
      <mesh position={[0, 1.42, 0.055]}>
        <planeGeometry args={[1.2, 0.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Label size={0.1} position={[0, 1.42, 0.06]} weight="semi" whiteSpace="nowrap">
        back to the entrance
      </Label>
    </Clickable>
  )
}

const open = (href) => window.open(href, '_blank', 'noopener,noreferrer')

function downloadResume() {
  const a = document.createElement('a')
  a.href = profile.resume
  a.download = profile.resumeFile
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// The yellow wall at the far end of the store: thanks, contact signs, store hours and a way back.
export default function EndWall({ onRestart }) {
  return (
    <group>
      <mesh position={[0, CEILING / 2, END_Z]}>
        <planeGeometry args={[WALL_X * 2, CEILING]} />
        <meshBasicMaterial color={C.sun} />
      </mesh>
      <Label size={0.36} position={[0, 3.8, Z]}>
        Thanks for walking the floor!
      </Label>
      <Label size={0.15} position={[0, 3.45, Z]} weight="semi">
        Lingala Suresh · backend & agentic AI · Hyderabad
      </Label>
      <ExitSign title="EMAIL ME" sub="Say hello" color={C.tomato} position={[-1.95, 2.85, Z]} onPress={() => (window.location.href = `mailto:${profile.email}`)} />
      <ExitSign title="LINKEDIN" sub="in/lingalasuresh" color={C.teal} position={[0, 2.85, Z]} onPress={() => open(profile.linkedin)} />
      <ExitSign title="RESUME" sub="Download PDF" color={C.sun} position={[1.95, 2.85, Z]} onPress={downloadResume} />
      <WalkAgainDoor onPress={onRestart} position={[-1.15, 0, Z]} />
      <Plaque position={[1.3, 1.2, Z]} />
    </group>
  )
}
