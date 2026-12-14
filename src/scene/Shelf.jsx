import { useMemo, useState } from 'react'
import { Instances, Instance, useCursor } from '@react-three/drei'
import { colors } from '../data'
import { SHELF_DEPTH, rng } from './layout'
import Label from './Label'

const BOARDS = [0.12, 0.72, 1.32, 1.92]
const HEIGHT = 2.35

function stock(length, seed, palette) {
  const r = rng(seed)
  const boxes = []
  const cans = []
  BOARDS.forEach((by) => {
    let z = -0.12
    while (z > -length + 0.3) {
      const w = 0.18 + r() * 0.24
      const h = 0.18 + r() * 0.3
      const d = 0.28 + r() * 0.26
      const color = palette[Math.floor(r() * palette.length)]
      if (r() < 0.28) {
        const rad = w / 2
        cans.push({ p: [SHELF_DEPTH / 2 - rad - 0.04, by + 0.02 + h / 2, z - rad], s: [rad, h, rad], color })
      } else {
        boxes.push({ p: [SHELF_DEPTH / 2 - d / 2 - 0.03, by + 0.02 + h / 2, z - w / 2], s: [d, h, w], color })
      }
      z -= w + 0.03 + r() * 0.05
    }
  })
  return { boxes, cans }
}

export function TagCard({ item, color, onSelect, position, rotation }) {
  const [hover, setHover] = useState(false)
  useCursor(hover)
  return (
    <group
      position={position}
      rotation={rotation}
      scale={hover ? 1.08 : 1}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(item)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      <mesh>
        <boxGeometry args={[1.12, 0.6, 0.03]} />
        <meshStandardMaterial color={hover ? '#fffbe9' : colors.paper} />
      </mesh>
      <mesh position={[0, 0.25, 0.016]}>
        <planeGeometry args={[1.12, 0.1]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.2, 0.68, 0.01]} />
        <meshBasicMaterial color={colors.ink} />
      </mesh>
      <Label size={0.1} position={[0, 0.1, 0.02]} weight="semi" maxWidth={1}>
        {item.tag}
      </Label>
      <Label size={0.16} color={color === colors.sun ? colors.ink : color} position={[0, -0.1, 0.02]} maxWidth={1.05}>
        {item.price}
      </Label>
    </group>
  )
}

// One run of shelving. Built in local space with its front facing +x; `flip` turns it to face -x.
export default function Shelf({ x, zStart, length, color, palette, seed, flip = false, title, tags = [], onSelect }) {
  const { boxes, cans } = useMemo(() => stock(length, seed, palette), [length, seed, palette])
  const pos = flip ? [x, 0, zStart - length] : [x, 0, zStart]
  const rot = flip ? [0, Math.PI, 0] : [0, 0, 0]
  const mid = -length / 2

  return (
    <group position={pos} rotation={rot}>
      {/* back, sides and boards */}
      <mesh position={[-SHELF_DEPTH / 2, HEIGHT / 2, mid]}>
        <boxGeometry args={[0.05, HEIGHT, length]} />
        <meshStandardMaterial color={colors.creamDeep} />
      </mesh>
      {[0, -length].map((z) => (
        <mesh key={z} position={[0, HEIGHT / 2, z]}>
          <boxGeometry args={[SHELF_DEPTH, HEIGHT, 0.06]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {BOARDS.map((y) => (
        <group key={y}>
          <mesh position={[0, y, mid]}>
            <boxGeometry args={[SHELF_DEPTH, 0.04, length]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
          <mesh position={[SHELF_DEPTH / 2 + 0.005, y - 0.01, mid]}>
            <boxGeometry args={[0.02, 0.07, length]} />
            <meshStandardMaterial color={colors.sun} />
          </mesh>
        </group>
      ))}
      {/* header strip */}
      <mesh position={[SHELF_DEPTH / 2 - 0.05, HEIGHT + 0.12, mid]}>
        <boxGeometry args={[0.08, 0.28, length]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {title && (
        <Label size={0.16} color="#ffffff" position={[SHELF_DEPTH / 2, HEIGHT + 0.12, mid]} rotation={[0, Math.PI / 2, 0]}>
          {title}
        </Label>
      )}

      <Instances limit={boxes.length} range={boxes.length}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.6} />
        {boxes.map((b, i) => (
          <Instance key={i} position={b.p} scale={b.s} color={b.color} />
        ))}
      </Instances>
      <Instances limit={cans.length} range={cans.length}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshStandardMaterial roughness={0.4} />
        {cans.map((c, i) => (
          <Instance key={i} position={c.p} scale={c.s} color={c.color} />
        ))}
      </Instances>

      {tags.map((t, i) => {
        const col = Math.floor(i / 2)
        const row = i % 2
        return (
          <TagCard
            key={t.tag}
            item={t}
            color={color}
            onSelect={onSelect}
            // Keep tags at the near end of the run, whichever way the shelf faces.
            position={[SHELF_DEPTH / 2 + 0.08, row === 0 ? 1.62 : 1.02, flip ? -length + 1.1 + col * 1.4 : -1.1 - col * 1.4]}
            rotation={[0, Math.PI / 2, 0]}
          />
        )
      })}
    </group>
  )
}
