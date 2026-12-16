// One master clock per explainer. The 3D scene reads `clock.time` every frame
// (no React re-render); the controls and captions subscribe and re-render about
// ten times a second. Everything on screen is a function of `time`, so seeking
// and scrubbing always land on the right picture.
export function createClock(duration) {
  const listeners = new Set();
  let lastTick = -1;
  const clock = {
    time: 0,
    duration,
    playing: false,
    rate: 1,
    ended: false,
    audio: null, // optional HTMLAudioElement; when set, it is the time source while playing
    version: 0,

    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit() { clock.version++; listeners.forEach((fn) => fn()); },

    play() {
      if (clock.ended || clock.time >= duration) clock.seek(0);
      clock.playing = true;
      clock.ended = false;
      if (clock.audio) { clock.audio.currentTime = clock.time; clock.audio.playbackRate = clock.rate; clock.audio.play().catch(() => {}); }
      clock.emit();
    },
    pause() {
      clock.playing = false;
      clock.audio?.pause();
      clock.emit();
    },
    toggle() { (clock.playing ? clock.pause : clock.play)(); },
    seek(t) {
      clock.time = Math.min(Math.max(t, 0), duration);
      clock.ended = false;
      if (clock.audio) clock.audio.currentTime = clock.time;
      clock.emit();
    },
    skip(dt) { clock.seek(clock.time + dt); },
    setRate(r) {
      clock.rate = r;
      if (clock.audio) clock.audio.playbackRate = r;
      clock.emit();
    },

    // Called once per rendered frame by <ClockDriver/>.
    advance(dt) {
      if (!clock.playing) return;
      if (clock.audio && !clock.audio.paused) clock.time = clock.audio.currentTime;
      else clock.time += Math.min(dt, 0.1) * clock.rate; // cap dt so a stalled frame doesn't jump
      if (clock.time >= duration) {
        clock.time = duration;
        clock.playing = false;
        clock.ended = true;
        clock.audio?.pause();
        clock.emit();
        return;
      }
      const tick = Math.floor(clock.time * 10);
      if (tick !== lastTick) { lastTick = tick; clock.emit(); }
    },
  };
  return clock;
}
