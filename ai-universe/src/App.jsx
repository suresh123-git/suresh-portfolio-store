import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import Universe from './scene/Universe.jsx';
import { PerfProbe, PerfPanel } from './perf/PerfMeter.jsx';
import { planetLLM, player } from './data/universe.js';
import { TopBar, MoonCard, BottomNav } from './ui/HomeOverlay.jsx';

// The meter is on by default during week 1 testing. Build with VITE_SHOW_PERF=false to hide it.
const SHOW_PERF = import.meta.env.VITE_SHOW_PERF !== 'false';

export default function App() {
  const firstNext = planetLLM.moons.find((m) => m.status === 'next') ?? planetLLM.moons[0];
  const [selectedId, setSelectedId] = useState(firstNext.id);
  const moon = planetLLM.moons.find((m) => m.id === selectedId);
  const index = planetLLM.moons.indexOf(moon);
  const explored = planetLLM.moons.filter((m) => m.status === 'explored').length;

  return (
    <div className="app">
      <Canvas
        className="app__canvas"
        dpr={[1, 2]}
        camera={{ fov: 50, position: [0, 3, 11], near: 0.1, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Universe selectedId={selectedId} onSelect={setSelectedId} />
        </Suspense>
        {SHOW_PERF && <PerfProbe />}
      </Canvas>

      <TopBar player={player} />
      <MoonCard moon={moon} index={index} total={planetLLM.moons.length} explored={explored} />
      <BottomNav />
      {SHOW_PERF && <PerfPanel />}
    </div>
  );
}
