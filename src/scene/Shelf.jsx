import { useMemo, useState } from 'react'
import { Instances, Instance, useCursor } from '@react-three/drei'
import { colors } from '../data'
import { SHELF_DEPTH, rng } from './layout'
import Label from './Label'

const BOARDS = [0.12, 0.72, 1.32, 1.92]
const C_ACCENT = [colors.sun, colors.tomato, colors.teal, colors.plum]
const HEIGHT = 2.35

const SLOT_GAP = 1.45
const SLOT_W = 0.72
export const slotZ = (k) => -0.45 - k * SLOT_GAP

function stock(length, seed, palette, brandBoard, brandCount) {
  const r = rng(seed)
  const boxes = []
  const cans = []
  BOARDS.forEach((by, bi) => {
    let z = -0.12
    while (z > -length + 0.3) {
      // Leave room for the labelled "brand" boxes on this board.
      if (bi === brandBoard) {
        const k = Math.round((-0.45 - z) / SLOT_GAP)
        const sz = slotZ(k)
        if (k >= 0 && k < brandCount && z <= sz + 0.06 && z > sz - SLOT_W - 0.04) {
          z = sz - SLOT_W - 0.05
          continue
        }
      }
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

function BrandBox({ name, accent, position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.42, 0.37, SLOT_W - 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.145, 0]}>
        <boxGeometry args={[0.425, 0.08, SLOT_W - 0.015]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <Label size={0.095} position={[0.212, -0.035, 0]} rotation={[0, Math.PI / 2, 0]} maxWidth={0.66} textAlign="center" lineHeight={1}>
        {name}
      </Label>
    </group>
  )
}

// One run of shelving, built in local space with its front facing +x; `flip` turns it to face -x.
// `brands` puts labelled boxes on one board (`brandBoard`), one per slot.
export default function Shelf({ x, zStart, length, color, palette, seed, flip = false, title, tags = [], onSelect, brands = [], brandBoard = 2 }) {
  const slots = Math.min(brands.length, Math.floor((length - 0.6) / SLOT_GAP) + 1)
  const { boxes, cans } = useMemo(() => stock(length, seed, palette, brandBoard, slots), [length, seed, palette, brandBoard, slots])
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

      {/* Never cull: the batch's bounds sit at the shelf's origin, so turning the head toward
          the shelf would otherwise hide every product on it. */}
      <Instances limit={boxes.length} range={boxes.length} frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.6} />
        {boxes.map((b, i) => (
          <Instance key={i} position={b.p} scale={b.s} color={b.color} />
        ))}
      </Instances>
      <Instances limit={cans.length} range={cans.length} frustumCulled={false}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
        <meshStandardMaterial roughness={0.4} />
        {cans.map((c, i) => (
          <Instance key={i} position={c.p} scale={c.s} color={c.color} />
        ))}
      </Instances>

      {brands.slice(0, slots).map((b, k) => (
        <BrandBox
          key={b}
          name={b}
          accent={k % 2 ? color : C_ACCENT[k % C_ACCENT.length]}
          position={[SHELF_DEPTH / 2 - 0.24, BOARDS[brandBoard] + 0.205, slotZ(k) - SLOT_W / 2]}
        />
      ))}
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
