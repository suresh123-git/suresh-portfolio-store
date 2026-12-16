import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import Universe from './scene/Universe.jsx';
import Player from './player/Player.jsx';
import { PerfProbe, PerfPanel } from './perf/PerfMeter.jsx';
import { planetLLM, player } from './data/universe.js';
import { explainers } from './explainers/index.js';
import { TopBar, MoonCard, BottomNav } from './ui/HomeOverlay.jsx';

// The meter is on by default during testing. Build with VITE_SHOW_PERF=false to hide it.
const SHOW_PERF = import.meta.env.VITE_SHOW_PERF !== 'false';

function Home({ selectedId, onSelect, onLand, leaving = false }) {
  const moon = planetLLM.moons.find((m) => m.id === selectedId);
  const explored = planetLLM.moons.filter((m) => m.status === 'explored').length;
  return (
    <div className="app">
      <Canvas className="app__canvas" dpr={[1, 2]} camera={{ fov: 50, position: [0, 3, 11], near: 0.1, far: 200 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <Suspense fallback={null}>
          {!leaving && <Universe selectedId={selectedId} onSelect={onSelect} />}
        </Suspense>
        {SHOW_PERF && <PerfProbe />}
      </Canvas>
      <TopBar player={player} />
      <MoonCard moon={moon} total={planetLLM.moons.length} explored={explored} available={Boolean(explainers[moon.id])} onLand={() => onLand(moon.id)} />
      <BottomNav />
      {SHOW_PERF && <PerfPanel />}
    </div>
  );
}

export default function App() {
  const firstNext = planetLLM.moons.find((m) => m.status === 'next') ?? planetLLM.moons[0];
  const [selectedId, setSelectedId] = useState(firstNext.id);
  const [playing, setPlaying] = useState(null); // moon id of the open explainer
  const [closing, setClosing] = useState(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  // Switch screens in two steps: empty the outgoing 3D scene first (its HTML labels
  // clean up while the canvas still exists), then swap screens a couple of frames later.
  const exitPlayer = () => {
    setClosing(true);
    requestAnimationFrame(() => requestAnimationFrame(() => { setPlaying(null); setClosing(false); }));
  };
  const enterPlayer = (id) => {
    setClosing(true);
    requestAnimationFrame(() => requestAnimationFrame(() => { setPlaying(id); setClosing(false); }));
  };
  const exitRef = useRef(exitPlayer);
  exitRef.current = exitPlayer;

  // Android back button: leave the player first, then close the app.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = NativeApp.addListener('backButton', () => {
      if (playingRef.current) exitRef.current();
      else NativeApp.exitApp();
    });
    return () => { sub.then((h) => h.remove()); };
  }, []);

  // Only one 3D scene is alive at a time: Home unmounts while the player is open.
  if (playing) {
    return (
      <div className="app">
        <Suspense fallback={<div className="loading">Loading…</div>}>
          <Player explainer={explainers[playing]} closing={closing} onExit={exitPlayer} />
        </Suspense>
      </div>
    );
  }
  return <Home selectedId={selectedId} onSelect={setSelectedId} onLand={enterPlayer} leaving={closing} />;
}
