// Shared, mutable motion state. The camera rig writes it every frame; the doors and the
// route map read it without causing React re-renders.
export const motion = {
  p: 0, // where the camera is along the route, in stops (fractional while walking)
  intro: 0, // 0 = outside the doors, 1 = walked in
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOutCubic = (t) => 1 - (1 - t) ** 3
