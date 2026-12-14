import { stops } from '../data'

// The floor is one long corridor running toward -z. Each stop sits GAP metres further in.
export const GAP = 16
export const WALL_X = 4.2
export const SHELF_X = 3.25 // centre of each shelf run
export const SHELF_DEPTH = 0.7
export const CEILING = 4.6
export const END_Z = -(stops.length - 1) * GAP - 5

export const stopZ = (i) => -i * GAP

// Where the camera parks for each stop: z position and yaw (positive yaw turns left).
// Aisles have tags on both shelves, so the camera parks facing straight down the aisle and the
// visitor turns their head (drag sideways, the side buttons or the arrow keys) to read a side.
export const camStops = stops.map((s, i) => {
  if (s.id === 'entrance') return { z: 7.5, yaw: 0 }
  if (s.checkout) return { z: stopZ(i) + 3.5, yaw: 0 } // close enough to read the end wall
  return { z: stopZ(i) + 5, yaw: 0 }
})

// A tiny seeded random so shelves look the same on every load.
export function rng(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
