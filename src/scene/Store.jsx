import { Grid } from '@react-three/drei'
import { colors, stops, ticker } from '../data'
import { CEILING, END_Z, SHELF_X, WALL_X, stopZ } from './layout'
import Shelf from './Shelf'
import Label from './Label'
import { BuildBoard, Counter, Doors, Entrance, JarsDisplay, KafkaDisplay, MoonDisplay, PhotoWall, PrinterDisplay, ReviewWall, RobotDisplay, StarDisplay, Ticker } from './Props'

const C = colors
const RUN = 12
const START_Z = 20

const palettes = {
  teal: [C.teal, '#5cc8bc', C.sun, '#ffffff', C.tomato, '#c9f0ea'],
  sun: [C.sun, C.sunDeep, '#ffffff', C.tomato, '#fff1d6', C.teal],
  tomato: [C.tomato, '#ff8a6b', C.sun, '#ffffff', C.teal, '#ffe0d6'],
  plum: [C.plum, '#a487f0', '#ebe2ff', C.sun, '#ffffff', '#5b3aa8'],
}

const props = { kafka: KafkaDisplay, printer: PrinterDisplay, robot: RobotDisplay, moon: MoonDisplay, jars: JarsDisplay, star: StarDisplay }

function HangingSign({ z, stop, color }) {
  return (
    <group position={[0, 3.55, z]}>
      {[-1.4, 1.4].map((x) => (
        <mesh key={x} position={[x, 0.75, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.1]} />
          <meshStandardMaterial color={C.ink} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[4.6, 0.9, 0.06]} />
        <meshStandardMaterial color={C.ink} />
      </mesh>
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[4.45, 0.76, 0.02]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-1.85, 0, 0.03]}>
        <boxGeometry args={[0.6, 0.6, 0.02]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <Label size={0.3} position={[-1.85, 0, 0.05]}>
        {stop.no}
      </Label>
      <Label size={0.25} color={color === C.sun ? C.ink : '#ffffff'} position={[0.35, 0.1, 0.05]} whiteSpace="nowrap">
        {(stop.sign || stop.title).toUpperCase()}
      </Label>
      <Label size={0.11} color={color === C.sun ? C.ink : '#ffffff'} position={[0.35, -0.2, 0.05]} weight="semi" whiteSpace="nowrap">
        {stop.kicker}
      </Label>
    </group>
  )
}

function Shell() {
  const length = START_Z - END_Z
  const midZ = (START_Z + END_Z) / 2
  const lights = []
  for (let z = START_Z - 2; z > END_Z; z -= 4) lights.push(z)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, midZ]}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshBasicMaterial color="#f7efdc" />
      </mesh>
      <Grid
        position={[0, 0.002, midZ]}
        args={[WALL_X * 2, length]}
        cellSize={0.6}
        cellThickness={0.6}
        cellColor="#e2d0a8"
        sectionSize={2.4}
        sectionThickness={1}
        sectionColor="#cfb47e"
        fadeDistance={45}
        fadeStrength={1.2}
        followCamera={false}
      />
      {[-WALL_X, WALL_X].map((x) => (
        <mesh key={x} position={[x, CEILING / 2, midZ]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[length, CEILING]} />
          <meshBasicMaterial color={x < 0 ? '#f6e6c4' : '#f3e1bc'} />
        </mesh>
      ))}
      <mesh position={[0, CEILING, midZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_X * 2, length]} />
        <meshBasicMaterial color="#fffaee" />
      </mesh>
      {lights.map((z) => (
        <mesh key={z} position={[0, CEILING - 0.02, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.35]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {/* back wall behind the entrance and the end wall */}
      <mesh position={[0, CEILING / 2, START_Z]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[WALL_X * 2, CEILING]} />
        <meshBasicMaterial color="#f6e6c4" />
      </mesh>
      <mesh position={[0, CEILING / 2, END_Z]}>
        <planeGeometry args={[WALL_X * 2, CEILING]} />
        <meshBasicMaterial color={C.sun} />
      </mesh>
      <Label size={0.42} position={[0, 3.35, END_Z + 0.02]}>
        Thanks for walking the floor!
      </Label>
      <Label size={0.18} position={[0, 2.9, END_Z + 0.02]} weight="semi">
        Lingala Suresh · backend & agentic AI · Hyderabad
      </Label>
    </group>
  )
}

export default function Store({ onSelect, onPhoto, active }) {
  return (
    <group>
      <Shell />
      <Entrance />
      <Doors z={11} />
      <BuildBoard onSelect={onSelect} />
      <Ticker text={ticker} position={[0, 4.13, 0.05]} />
      {stops.map((stop, i) => {
        if (stop.id === 'entrance') return null
        const z0 = stopZ(i)
        const color = C[stop.color]
        if (stop.checkout) {
          return (
            <group key={stop.id}>
              <HangingSign z={z0 + 0.5} stop={stop} color={color} />
              <Counter position={[-1.7, 0, z0 - 1]} active={active === i} />
            </group>
          )
        }
        const Prop = props[stop.prop]
        // Split the tags across both shelves: the first half on the right, the rest on the left.
        const half = Math.ceil(stop.items.length / 2)
        const sides = [
          { x: SHELF_X, items: stop.items.slice(0, half), seed: i * 7 + 1, brands: stop.brands || [] },
          { x: -SHELF_X, items: stop.items.slice(half), seed: i * 7 + 4, brands: stop.brands ? [...stop.brands.slice(4), ...stop.brands.slice(0, 4)] : [] },
        ]
        return (
          <group key={stop.id}>
            <HangingSign z={z0 - 1.5} stop={stop} color={color} />
            {sides.map((side) =>
              stop.reviews ? (
                <ReviewWall key={side.x} items={side.items} color={color} onSelect={onSelect} x={side.x} flip={side.x > 0} zStart={z0 + 3} length={RUN} />
              ) : (
                <Shelf
                  key={side.x}
                  x={side.x}
                  flip={side.x > 0}
                  zStart={z0 + 3}
                  length={RUN}
                  color={color}
                  palette={palettes[stop.color]}
                  seed={side.seed}
                  title={`${stop.no} · ${stop.label.toUpperCase()}`}
                  tags={side.items}
                  onSelect={onSelect}
                  brands={side.brands}
                  brandBoard={3}
                />
              ),
            )}
            {Prop && <Prop position={[-1.4, 0, z0 - 6]} />}
            {stop.photos && (
              <PhotoWall photos={stop.photos} onOpen={onPhoto} facing={-1} position={[SHELF_X - 0.38, 3.12, z0 - 0.4]} />
            )}
          </group>
        )
      })}
    </group>
  )
}

