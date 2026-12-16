import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import Universe from './scene/Universe.jsx';
import Player from './player/Player.jsx';
import { PerfProbe, PerfPanel } from './perf/PerfMeter.jsx';
import { planetLLM } from './data/universe.js';
import { useProgress, getProgress, levelInfo, currentStreak, recordWatched, recordQuiz } from './data/progress.js';
import Quiz from './screens/Quiz.jsx';
import Reward from './screens/Reward.jsx';
import { explainers } from './explainers/index.js';
import { TopBar, MoonCard, BottomNav } from './ui/HomeOverlay.jsx';

// The meter is on by default during testing. Build with VITE_SHOW_PERF=false to hide it.
const SHOW_PERF = import.meta.env.VITE_SHOW_PERF !== 'false';

// Each moon's status comes from saved progress: explored once watched to the end;
// "next" is the first unexplored moon that has an explainer; the rest are locked.
function moonsWithStatus(progress) {
  const nextId = planetLLM.moons.find((m) => !progress.moons[m.id]?.watched && explainers[m.id])?.id;
  return planetLLM.moons.map((m) => ({
    ...m,
    status: progress.moons[m.id]?.watched ? 'explored' : m.id === nextId ? 'next' : 'locked',
  }));
}

function Home({ moons, selectedId, onSelect, onLand, leaving = false }) {
  const progress = useProgress();
  const moon = moons.find((m) => m.id === selectedId) ?? moons[0];
  const explored = moons.filter((m) => m.status === 'explored').length;
  const player = { ...levelInfo(progress.xp), xp: progress.xp, streak: currentStreak(progress) };
  return (
    <div className="app">
      <Canvas className="app__canvas" dpr={[1, 2]} camera={{ fov: 50, position: [0, 3, 11], near: 0.1, far: 200 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <Suspense fallback={null}>
          {!leaving && <Universe moons={moons} selectedId={moon.id} onSelect={onSelect} />}
        </Suspense>
        {SHOW_PERF && <PerfProbe />}
      </Canvas>
      <TopBar player={player} />
      <MoonCard moon={moon} total={moons.length} explored={explored} available={Boolean(explainers[moon.id])} quizAced={Boolean(progress.moons[moon.id]?.quizAced)} onLand={() => onLand(moon.id)} />
      <BottomNav />
      {SHOW_PERF && <PerfPanel />}
    </div>
  );
}

export default function App() {
  const progress = useProgress();
  const moons = useMemo(() => moonsWithStatus(progress), [progress]);
  const [selectedId, setSelectedId] = useState(() => (moons.find((m) => m.status === 'next') ?? moons.find((m) => explainers[m.id]) ?? moons[0]).id);
  // screen: { name: 'home' } | { name: 'player', id } | { name: 'quiz', id } | { name: 'reward', id, result }
  const [screen, setScreen] = useState({ name: 'home' });
  const [closing, setClosing] = useState(false);
  const session = useRef({ xpBefore: 0, gained: 0 }); // XP earned since the explainer was opened

  // Switch screens in two steps: empty the outgoing 3D scene first, then swap a
  // couple of frames later, so nothing is torn down mid-frame.
  const go = (next) => {
    setClosing(true);
    requestAnimationFrame(() => requestAnimationFrame(() => { setScreen(next); setClosing(false); }));
  };
  const goHome = (id) => { if (id) setSelectedId(id); go({ name: 'home' }); };
  const openExplainer = (id) => {
    session.current = { xpBefore: getProgress().xp, gained: 0 };
    setSelectedId(id);
    go({ name: 'player', id });
  };
  const onFinished = useCallback((id) => { session.current.gained += recordWatched(id); }, []);
  const finishQuiz = (id, correct, total) => {
    session.current.gained += recordQuiz(id, correct, total);
    go({ name: 'reward', id, result: { moonId: id, title: explainers[id].script.title, correct, total, ...session.current } });
  };

  // Android back button: go back one screen, and close the app from home.
  const backRef = useRef();
  backRef.current = () => {
    if (screen.name === 'home') NativeApp.exitApp();
    else goHome(screen.id);
  };
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = NativeApp.addListener('backButton', () => backRef.current());
    return () => { sub.then((h) => h.remove()); };
  }, []);

  if (screen.name === 'player') {
    const ex = explainers[screen.id];
    return (
      <div className="app">
        <Suspense fallback={<div className="loading">Loading…</div>}>
          <Player
            key={screen.id}
            explainer={ex}
            closing={closing}
            watchedBefore={Boolean(progress.moons[screen.id]?.watched)}
            onFinished={() => onFinished(screen.id)}
            onQuiz={() => go({ name: 'quiz', id: screen.id })}
            onExit={() => goHome(screen.id)}
          />
        </Suspense>
      </div>
    );
  }
  if (screen.name === 'quiz') {
    return (
      <div className="app">
        <Quiz script={explainers[screen.id].script} onDone={(c, t) => finishQuiz(screen.id, c, t)} onExit={() => goHome(screen.id)} />
      </div>
    );
  }
  if (screen.name === 'reward') {
    const nextMoon = moons.find((m) => m.status === 'next');
    return (
      <div className="app">
        <Reward result={screen.result} nextMoon={nextMoon} onNext={() => openExplainer(nextMoon.id)} onHome={() => goHome(screen.id)} />
      </div>
    );
  }
  return <Home moons={moons} selectedId={selectedId} onSelect={setSelectedId} onLand={openExplainer} leaving={closing} />;
}
