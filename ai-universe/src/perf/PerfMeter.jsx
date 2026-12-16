import { resetProgress } from '../data/progress.js';
import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

// Week 1 gate: "30 fps on a cheap phone". The probe lives inside the Canvas and
// counts frames; the panel lives in the page and reads the numbers twice a second.
const start = performance.now();
const stats = { frames: 0, last: performance.now(), fps: 0, samples: [], calls: 0, triangles: 0, dpr: 1 };

export function PerfProbe() {
  const { gl } = useThree();
  // Each screen measures on its own: start fresh, and skip its first 2 s again.
  useEffect(() => {
    Object.assign(stats, { frames: 0, last: performance.now(), fps: 0, samples: [], started: performance.now() });
  }, []);
  useFrame(() => {
    stats.frames++;
    const now = performance.now();
    if (now - stats.last >= 1000) {
      stats.fps = (stats.frames * 1000) / (now - stats.last);
      // Skip the first 2 seconds: loading and shader compiling are not the steady state.
      if (now - (stats.started ?? start) > 2000) stats.samples.push(stats.fps);
      if (stats.samples.length > 10) stats.samples.shift();
      stats.frames = 0;
      stats.last = now;
      stats.calls = gl.info.render.calls;
      stats.triangles = gl.info.render.triangles;
      stats.dpr = gl.getPixelRatio();
    }
  });
  return null;
}

export function PerfPanel() {
  const [, tick] = useState(0);
  const [open, setOpen] = useState(false);
  const timer = useRef();
  useEffect(() => {
    timer.current = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(timer.current);
  }, []);

  const min = stats.samples.length ? Math.min(...stats.samples) : 0;
  const pass = stats.samples.length >= 5 && min >= 30;
  const label = stats.samples.length < 5 ? 'measuring…' : pass ? 'pass' : 'below 30';

  if (!open) {
    return (
      <button className={`perf perf--closed ${pass ? 'is-pass' : ''}`} onClick={() => setOpen(true)} aria-label="Show performance details">
        {Math.round(stats.fps)} fps · {label}
      </button>
    );
  }
  return (
    <div className="perf" role="status" aria-live="off">
      <div className="perf__row"><strong>{Math.round(stats.fps)} fps</strong><span className={`perf__badge ${pass ? 'is-pass' : ''}`}>{label}</span></div>
      <div className="perf__row"><span>min (10 s)</span><span>{Math.round(min)}</span></div>
      <div className="perf__row"><span>draw calls</span><span>{stats.calls}</span></div>
      <div className="perf__row"><span>triangles</span><span>{(stats.triangles / 1000).toFixed(1)}k</span></div>
      <div className="perf__row"><span>pixel ratio</span><span>{stats.dpr.toFixed(2)}</span></div>
      <button className="perf__hide" onClick={() => setOpen(false)}>Hide</button>
      <button className="perf__reset" onClick={() => { if (window.confirm('Reset XP, streak and explored moons?')) resetProgress(); }}>Reset progress (testing)</button>
    </div>
  );
}
