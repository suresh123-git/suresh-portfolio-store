import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerfProbe, PerfPanel } from '../perf/PerfMeter.jsx';

const SHOW_PERF = import.meta.env.VITE_SHOW_PERF !== 'false';
import { createClock } from './clock.js';
import { ClockDriver, useClock, beatAt } from './anim.js';

const RATES = [1, 1.25, 1.5, 0.75];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const I = {
  back: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>,
  play: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>,
  pause: <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>,
  rew: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5" /></svg>,
  fwd: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" /></svg>,
  quiz: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4FE3FF" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17h.01" /></svg>,
  close: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>,
};

export default function Player({ explainer, closing = false, watchedBefore = false, onFinished, onQuiz, onExit }) {
  const { script, Scene } = explainer;
  const clock = useMemo(() => createClock(script.duration), [script]);
  useClock(clock);
  const yaw = useRef(0);
  const drag = useRef(null);
  const [hint, setHint] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [card, setCard] = useState(null);
  const resumeAfterCard = useRef(false);
  const resumeAfterScrub = useRef(false);

  // Start playing on open; optional narration becomes the time source.
  useEffect(() => {
    if (script.audio) clock.audio = new Audio(script.audio);
    clock.play();
    const onHide = () => { if (document.hidden) clock.pause(); };
    document.addEventListener('visibilitychange', onHide);
    return () => { clock.pause(); document.removeEventListener('visibilitychange', onHide); };
  }, [clock, script]);

  useEffect(() => { const id = setTimeout(() => setHint(false), 7000); return () => clearTimeout(id); }, []);

  // Reaching the end counts as watched (XP and streak are saved by the parent).
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (clock.ended && !finished) { setFinished(true); onFinished?.(); }
  }, [clock.ended, finished, onFinished]);
  const quizOpen = finished || watchedBefore;

  const openCard = (h) => { resumeAfterCard.current = clock.playing; clock.pause(); setCard(h); };
  const closeCard = () => { setCard(null); if (resumeAfterCard.current) clock.play(); };

  // Drag sideways on the viewport to look around (the scripted camera keeps going).
  const onPointerDown = (e) => { drag.current = { x: e.clientX, yaw: yaw.current }; setHint(false); };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    yaw.current = Math.max(-0.75, Math.min(0.75, drag.current.yaw - (e.clientX - drag.current.x) * 0.006));
  };
  const onPointerUp = () => { drag.current = null; };

  const beat = beatAt(script.beats, clock.time);
  const caption = script.beats[beat].caption;
  const nextRate = RATES[(RATES.indexOf(clock.rate) + 1) % RATES.length];

  return (
    <div className="player">
      <header className="player__top">
        <button className="icon-btn" onClick={onExit} aria-label="Back to the universe">{I.back}</button>
        <div className="player__titles">
          <h1>{script.title}</h1>
          <p>{script.planet} · moon {script.moonNumber} of 6</p>
        </div>
        <span className="chip">+{script.xp} XP</span>
      </header>

      <div
        className="viewport"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onPointerLeave={onPointerUp}
      >
        <Canvas dpr={[1, 2]} camera={{ fov: 45, position: [0, 2, 10] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <Suspense fallback={null}>
            {!closing && <Scene clock={clock} yaw={yaw} onHotspot={openCard} />}
          </Suspense>
          <ClockDriver clock={clock} />
          {SHOW_PERF && <PerfProbe />}
        </Canvas>
        {hint && <span className="viewport__hint">Drag to look around · tap the numbered dots</span>}
        {script.note && <span className="viewport__note">{script.note}</span>}
        {SHOW_PERF && <div className="perf-slot"><PerfPanel /></div>}

        {card && (
          <div className="hotcard" role="dialog" aria-label={card.title}>
            <div className="hotcard__head">
              <span className="hotcard__num">{card.number}</span>
              <strong>{card.title}</strong>
              <button className="icon-btn icon-btn--small" onClick={closeCard} aria-label="Close and keep watching">{I.close}</button>
            </div>
            <p>{card.body}</p>
          </div>
        )}

        {clock.ended && !card && (
          <div className="endcard">
            <p className="endcard__eyebrow">END OF EXPLAINER</p>
            <p className="endcard__title">{script.title}</p>
            <p className="endcard__body">Three quick questions to lock it in. Get all three right for +20 XP.</p>
            <button className="cta" onClick={onQuiz}>Take the quiz</button>
            <div className="endcard__row">
              <button className="cta cta--ghost" onClick={() => clock.play()}>Watch again</button>
              <button className="cta cta--ghost" onClick={onExit}>Back to the universe</button>
            </div>
          </div>
        )}
      </div>

      <div className="player__body">
        <p className="caption" aria-live="polite">{captions ? caption : ' '}</p>

        <div className="scrub">
          <input
            type="range" min={0} max={script.duration} step={0.1} value={clock.time}
            aria-label="Position in explainer" aria-valuetext={`${fmt(clock.time)} of ${fmt(script.duration)}`}
            style={{ '--p': `${(clock.time / script.duration) * 100}%` }}
            onPointerDown={() => { resumeAfterScrub.current = clock.playing; clock.pause(); }}
            onPointerUp={() => { if (resumeAfterScrub.current) clock.play(); }}
            onChange={(e) => clock.seek(Number(e.target.value))}
          />
          <div className="scrub__ticks" aria-hidden="true">
            {script.beats.slice(1).map((b) => <span key={b.t} style={{ left: `${(b.t / script.duration) * 100}%` }} />)}
          </div>
        </div>
        <div className="times"><span>{fmt(clock.time)}</span><span>Beat {beat + 1} of {script.beats.length}</span><span>{fmt(script.duration)}</span></div>

        <div className="controls">
          <button className="pill-btn" onClick={() => clock.setRate(nextRate)} aria-label={`Speed ${clock.rate}×, change to ${nextRate}×`}>{clock.rate}×</button>
          <button className="icon-btn" onClick={() => clock.skip(-10)} aria-label="Back 10 seconds">{I.rew}</button>
          <button className="play-btn" onClick={() => clock.toggle()} aria-label={clock.playing ? 'Pause' : 'Play'}>{clock.playing ? I.pause : I.play}</button>
          <button className="icon-btn" onClick={() => clock.skip(10)} aria-label="Forward 10 seconds">{I.fwd}</button>
          <button className={`pill-btn ${captions ? 'is-on' : ''}`} onClick={() => setCaptions((c) => !c)} aria-pressed={captions} aria-label="Captions">CC</button>
        </div>
      </div>

      <button className="nextup" disabled={!quizOpen} onClick={onQuiz}>
        {I.quiz}
        <div><p className="nextup__title">{quizOpen ? 'Take the 3-question quiz' : 'Then: 3-question quiz'}</p><p className="nextup__sub">+20 XP for 3 of 3 · {quizOpen ? 'ready' : 'opens at the end'}</p></div>
      </button>
    </div>
  );
}
