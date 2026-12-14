// Shared, mutable motion state. The camera rig writes it every frame; input handlers, the doors
// and the route map read or nudge it without causing React re-renders.
export const motion = {
  p: 0, // where the camera is along the route, in stops (fractional while walking)
  intro: 0, // 0 = outside the doors, 1 = walked in
  drag: null, // route position under a finger or mouse while dragging, else null
  release: 0, // how fast (stops/s) the drag let go, so the glide carries that speed on
  seq: 0, // bumped to start a fresh glide even when the target stop is unchanged
  look: 0, // where the head should turn, in radians (+ = left, - = right)
  lookDragging: false,
  lookMax: 0.5, // how far a full look to one side turns; the rig sets it per screen shape
  walkYaw: 0, // the body's heading without the head turn; the cart follows this
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOutCubic = (t) => 1 - (1 - t) ** 3
