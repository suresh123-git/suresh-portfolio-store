import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCursor, useTexture } from '@react-three/drei'
import { SRGBColorSpace } from 'three'
import { colors } from '../data'
import Label from './Label'

const C = colors

function Podium({ color, w = 1.6, d = 1.6, label, children, ...props }) {
  return (
    <group {...props}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[w, 0.4, d]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <boxGeometry args={[w + 0.06, 0.03, d + 0.06]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {label && (
        <Label size={0.12} color="#ffffff" position={[0, 0.2, d / 2 + 0.005]}>
          {label}
        </Label>
      )}
      <group position={[0, 0.42, 0]}>{children}</group>
    </group>
  )
}

function Steam({ position }) {
  const refs = [useRef(), useRef(), useRef()]
  useFrame(({ clock }) => {
    refs.forEach((r, i) => {
      const t = (clock.elapsedTime * 0.6 + i / 3) % 1
      r.current.position.y = t * 0.35
      r.current.scale.setScalar(0.012 + t * 0.025)
      r.current.material.opacity = 0.35 * (1 - t)
    })
  })
  return (
    <group position={position}>
      {refs.map((r, i) => (
        <mesh key={i} ref={r} position={[(i - 1) * 0.04, 0, 0]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export function Chai({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.18, 16]} />
        <meshStandardMaterial color="#fff8ec" />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.01, 16]} />
        <meshStandardMaterial color="#b9773a" />
      </mesh>
      <mesh position={[0.095, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.04, 0.012, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#fff8ec" />
      </mesh>
      <Steam position={[0, 0.2, 0]} />
    </group>
  )
}

function Photo({ src, w, h, ...props }) {
  const tex = useTexture(src)
  tex.colorSpace = SRGBColorSpace
  return (
    <group {...props}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.04]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ---------- 00 Entrance ----------
export function Entrance() {
  return (
    <group>
      {/* arch */}
      {[-2.7, 2.7].map((x) => (
        <mesh key={x} position={[x, 1.6, 0]}>
          <boxGeometry args={[0.35, 3.2, 0.35]} />
          <meshStandardMaterial color={C.sun} />
        </mesh>
      ))}
      <mesh position={[0, 3.45, 0]}>
        <boxGeometry args={[5.9, 0.75, 0.3]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <Label size={0.36} color={C.sun} position={[0, 3.5, 0.16]}>
        SURESH'S SERVER FLOOR
      </Label>
      <Label size={0.13} color="#ffffff" position={[0, 3.2, 0.16]} weight="semi">
        backends · kafka · agentic AI · since 2021
      </Label>

      {/* reception desk with chai */}
      <group position={[-1.9, 0, 3]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.4, 1, 0.7]} />
          <meshStandardMaterial color={C.teal} />
        </mesh>
        <mesh position={[0, 1.02, 0]}>
          <boxGeometry args={[1.5, 0.05, 0.8]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <Label size={0.14} color="#ffffff" position={[0, 0.6, 0.36]}>
          RECEPTION
        </Label>
        <Chai position={[0.35, 1.045, 0.05]} scale={1.4} />
      </group>

      {/* portrait standee */}
      <group position={[1.9, 0, 3]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.08, 0.9, 0.08]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <Photo src="./photos/me.jpg" w={1.05} h={1.05} position={[0, 1.55, 0]} />
        <mesh position={[0, 0.88, 0.02]}>
          <boxGeometry args={[1.2, 0.3, 0.05]} />
          <meshStandardMaterial color={C.tomato} />
        </mesh>
        <Label size={0.15} color="#ffffff" position={[0, 0.88, 0.06]}>
          Hi, I'm Suresh
        </Label>
      </group>
    </group>
  )
}

// ---------- 01 Kafka racks ----------
function Rack({ position, seed }) {
  const leds = useRef([])
  const lights = useMemo(() => Array.from({ length: 6 }, (_, i) => i), [])
  useFrame(({ clock }) => {
    leds.current.forEach((m, i) => {
      if (m) m.material.color.set(Math.sin(clock.elapsedTime * (2 + i) + seed + i) > 0.3 ? '#3df5b0' : '#0f5f4f')
    })
  })
  return (
    <group position={position}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.6, 2, 0.6]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {lights.map((i) => (
        <group key={i} position={[0, 0.3 + i * 0.3, 0.301]}>
          <mesh>
            <planeGeometry args={[0.5, 0.2]} />
            <meshStandardMaterial color="#3a2a22" />
          </mesh>
          <mesh ref={(m) => (leds.current[i] = m)} position={[-0.17, 0, 0.002]}>
            <circleGeometry args={[0.025, 10]} />
            <meshBasicMaterial color="#3df5b0" />
          </mesh>
          <mesh position={[0.08, 0, 0.002]}>
            <planeGeometry args={[0.24, 0.03]} />
            <meshBasicMaterial color="#7a6a5e" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Conveyor({ length = 1.5 }) {
  const pkts = useRef([])
  const cols = [C.tomato, C.sun, C.plum, C.teal, C.tomato]
  useFrame(({ clock }) => {
    pkts.current.forEach((p, i) => {
      if (!p) return
      const t = (clock.elapsedTime * 0.25 + i / cols.length) % 1
      p.position.x = -length / 2 + t * length
    })
  })
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[length + 0.1, 0.12, 0.42]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      {[-length / 2 + 0.1, length / 2 - 0.1].map((x) => (
        <mesh key={x} position={[x, 0.17, 0]}>
          <boxGeometry args={[0.08, 0.34, 0.3]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
      ))}
      {cols.map((c, i) => (
        <mesh key={i} ref={(m) => (pkts.current[i] = m)} position={[0, 0.55, 0]}>
          <boxGeometry args={[0.2, 0.16, 0.26]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
    </group>
  )
}

export function KafkaDisplay(props) {
  return (
    <Podium color={C.teal} w={1.7} d={1.7} label="KAFKA · 100K+ EVENTS A DAY" {...props}>
      <Rack position={[-0.45, 0, -0.45]} seed={1} />
      <Rack position={[0.35, 0, -0.45]} seed={3} />
      <group position={[0, 0, 0.45]}>
        <Conveyor />
      </group>
    </Podium>
  )
}

// ---------- 02 PDF printer ----------
export function PrinterDisplay(props) {
  const sheets = useRef([])
  useFrame(({ clock }) => {
    sheets.current.forEach((s, i) => {
      if (!s) return
      const t = (clock.elapsedTime * 0.35 + i / 4) % 1
      s.position.z = 0.15 + t * 0.55
      s.position.y = 0.95 - t * 0.2
      s.rotation.x = -Math.PI / 2 + t * 0.4
    })
  })
  return (
    <Podium color={C.sun} w={1.7} d={1.7} label="PDF FACTORY" {...props}>
      <mesh position={[0, 0.45, -0.2]}>
        <boxGeometry args={[1.1, 0.9, 0.8]} />
        <meshStandardMaterial color="#fffaf0" />
      </mesh>
      <mesh position={[0, 0.92, -0.2]}>
        <boxGeometry args={[1.12, 0.06, 0.82]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 0.55, 0.205]}>
        <planeGeometry args={[0.8, 0.06]} />
        <meshBasicMaterial color={C.ink} />
      </mesh>
      <Label size={0.2} position={[0, 0.3, 0.21]} color={C.tomato}>
        PDF
      </Label>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(m) => (sheets.current[i] = m)}>
          <planeGeometry args={[0.55, 0.7]} />
          <meshStandardMaterial color="#ffffff" side={2} />
        </mesh>
      ))}
      {/* a stack of finished PDFs */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0.55, 0.02 + i * 0.03, 0.55]} rotation={[0, i * 0.08, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.62]} />
          <meshStandardMaterial color={i % 2 ? '#ffffff' : '#fff1d6'} />
        </mesh>
      ))}
      {/* AWS crates */}
      {[
        ['S3', -0.55, C.tomato],
        ['ECS', -0.15, C.teal],
      ].map(([t, x, col]) => (
        <group key={t} position={[x, 0.15, 0.55]}>
          <mesh>
            <boxGeometry args={[0.34, 0.3, 0.34]} />
            <meshStandardMaterial color={col} />
          </mesh>
          <Label size={0.09} color="#ffffff" position={[0, 0, 0.175]}>
            {t}
          </Label>
        </group>
      ))}
    </Podium>
  )
}

// ---------- 03 AI lab: robot, trophy, photos ----------
export function RobotDisplay(props) {
  const bot = useRef()
  useFrame(({ clock }) => {
    if (bot.current) bot.current.position.y = Math.sin(clock.elapsedTime * 1.6) * 0.05
  })
  return (
    <Podium color={C.tomato} w={1.7} d={1.7} label="AI LAB · 2ND IN INDIA" {...props}>
      <group ref={bot} position={[-0.25, 0, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.45]} />
          <meshStandardMaterial color={C.sun} />
        </mesh>
        <Label size={0.08} position={[0, 0.45, 0.23]}>
          LangGraph
        </Label>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.75, 0.55, 0.5]} />
          <meshStandardMaterial color={C.teal} />
        </mesh>
        <mesh position={[0, 1.05, 0.252]}>
          <planeGeometry args={[0.58, 0.38]} />
          <meshStandardMaterial color="#fffaf0" />
        </mesh>
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} position={[x, 1.09, 0.255]}>
            <circleGeometry args={[0.045, 16]} />
            <meshBasicMaterial color={C.ink} />
          </mesh>
        ))}
        <mesh position={[0, 0.98, 0.255]} rotation={[0, 0, Math.PI]}>
          <ringGeometry args={[0.05, 0.075, 16, 1, 0, Math.PI]} />
          <meshBasicMaterial color={C.ink} />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.25]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={C.tomato} emissive={C.tomato} emissiveIntensity={0.4} />
        </mesh>
      </group>
      {/* trophy */}
      <group position={[0.5, 0, 0.2]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.32, 0.16, 0.32]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 0.28]} />
          <meshStandardMaterial color="#f2b92a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.17, 0.06, 0.32, 20]} />
          <meshStandardMaterial color="#f2b92a" metalness={0.6} roughness={0.3} />
        </mesh>
        <Label size={0.11} position={[0, 0.08, 0.165]} color={C.sun}>
          2nd
        </Label>
      </group>
    </Podium>
  )
}

export function PhotoWall({ photos, onOpen, facing = 1, ...props }) {
  return (
    <group {...props}>
      {photos.map((p, i) => (
        <PhotoFrame key={p.src} photo={p} onOpen={onOpen} facing={facing} position={[0, 0, -i * 1.35]} />
      ))}
    </group>
  )
}

function PhotoFrame({ photo, onOpen, position, facing }) {
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const w = photo.tall ? 0.56 : 1.1
  const h = photo.tall ? 0.84 : 0.74
  return (
    <group
      position={position}
      rotation={[0, (facing * Math.PI) / 2, 0]}
      scale={hover ? 1.05 : 1}
      onClick={(e) => {
        e.stopPropagation()
        onOpen(photo)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      <Photo src={photo.src} w={w} h={h} />
    </group>
  )
}

// ---------- 04 Moonlight ----------
export function MoonDisplay(props) {
  const moon = useRef()
  useFrame(({ clock }) => {
    if (!moon.current) return
    moon.current.position.y = 1.25 + Math.sin(clock.elapsedTime) * 0.08
    moon.current.rotation.y = clock.elapsedTime * 0.3
  })
  return (
    <Podium color={C.plum} w={1.7} d={1.7} label="MOONLIGHT" {...props}>
      <group ref={moon}>
        <mesh>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshStandardMaterial color="#fff3c4" emissive="#ffe38a" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0.2, 0.1, 0.25]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#f1df9c" />
        </mesh>
        <mesh rotation={[1.15, 0.35, 0]}>
          <torusGeometry args={[0.7, 0.025, 8, 48]} />
          <meshStandardMaterial color={C.plum} emissive={C.plum} emissiveIntensity={0.5} />
        </mesh>
      </group>
      <pointLight position={[0, 1.3, 0.4]} color="#ffe38a" intensity={3} distance={4} />
      {['/review', '/design', '/ship'].map((t, i) => (
        <group key={t} position={[-0.5 + i * 0.5, 0.17, 0.5]}>
          <mesh>
            <boxGeometry args={[0.42, 0.34, 0.34]} />
            <meshStandardMaterial color={i === 1 ? C.sun : '#fffaf0'} />
          </mesh>
          <Label size={0.075} position={[0, 0, 0.175]} color={C.plum}>
            {t}
          </Label>
        </group>
      ))}
    </Podium>
  )
}

// ---------- 05 Checkout ----------
export function Counter(props) {
  return (
    <group {...props}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.1, 1, 3.2]} />
        <meshStandardMaterial color={C.teal} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[1.2, 0.05, 3.3]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0.05, 1.06, 0.4]}>
        <boxGeometry args={[0.7, 0.03, 2.2]} />
        <meshStandardMaterial color="#3a2a22" />
      </mesh>
      <Label size={0.16} color="#ffffff" position={[0.56, 0.6, 0]} rotation={[0, Math.PI / 2, 0]}>
        COUNTER 01 · EXPRESS HIRING
      </Label>
      {/* POS screen */}
      <group position={[0.1, 1.05, -1.2]} rotation={[0, Math.PI / 2 - 0.35, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <mesh position={[0, 0.75, 0]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.95, 0.62, 0.06]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
        <group position={[0, 0.75, 0.035]} rotation={[-0.15, 0, 0]}>
          <mesh>
            <planeGeometry args={[0.86, 0.53]} />
            <meshBasicMaterial color="#123a36" />
          </mesh>
          <Label size={0.06} color="#9ff2e5" position={[0, 0.17, 0.002]} weight="semi">
            SURESH · RECEIPT
          </Label>
          <Label size={0.13} color={C.sun} position={[0, 0.02, 0.002]}>
            TOTAL 4+ YRS
          </Label>
          <Label size={0.05} color="#ffffff" position={[0, -0.15, 0.002]} weight="semi">
            pay with: email · linkedin · resume
          </Label>
        </group>
      </group>
      {/* bagged goods */}
      {[
        [C.tomato, 0.9],
        [C.sun, 1.2],
        [C.plum, 1.5],
      ].map(([c, z], i) => (
        <mesh key={i} position={[0, 1.2, z]}>
          <boxGeometry args={[0.28, 0.26, 0.24]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
    </group>
  )
}
