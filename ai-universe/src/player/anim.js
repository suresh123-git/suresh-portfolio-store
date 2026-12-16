import { useSyncExternalStore } from 'react';
import { useFrame } from '@react-three/fiber';

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
// Progress of `t` through [a, b], eased, 0 before and 1 after.
export const seg = (t, a, b) => smooth((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;

// React hook for the DOM side: re-renders when the clock emits.
export function useClock(clock) {
  useSyncExternalStore(clock.subscribe, () => clock.version);
  return clock;
}

// Inside the Canvas: moves the clock forward once per frame.
export function ClockDriver({ clock }) {
  useFrame((_, dt) => clock.advance(dt));
  return null;
}

// The beat whose start time is the latest one at or before `t`.
export function beatAt(beats, t) {
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (beats[k].t <= t + 1e-6) i = k;
  return i;
}
