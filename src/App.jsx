import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { stops } from './data'
import Store, { sceneColors } from './scene/Store'
import { Cart, INTRO_Z, Rig } from './scene/Rig'
import { motion } from './scene/motion'
import { AisleNav, EmailCard, emailMe, ItemCard, Loader, LookButtons, Panel, PhotoBox, RouteMap, TopBar } from './ui/Overlay'

const LAST = stops.length - 1
const DWELL = 2000 // Auto walk waits this long at each aisle
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const target = useRef(0)
  const snapTimer = useRef()
  const stageRef = useRef()
  const [stop, setStop] = useState(0)
  const [moved, setMoved] = useState(false)
  const [ready, setReady] = useState(false)
  const [item, setItem] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [webgl] = useState(hasWebGL)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('store-theme') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('store-theme', theme)
    } catch {
      // private mode: the choice just isn't remembered
    }
  }, [theme])
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const sc = sceneColors[theme]
  const [emailOpen, setEmailOpen] = useState(false)
  const openEmail = useCallback(() => emailMe(() => setEmailOpen(true)), [])
  const modalOpen = !!(item || photo || emailOpen)

  // Walk to a stop. `go` is a visitor's own move, so it also stops Auto walk.
  const walkTo = useCallback((i) => {
    if (motion.intro < 1) return
    target.current = Math.min(Math.max(i, 0), LAST)
    motion.look = 0
    setMoved(true)
  }, [])
  const [auto, setAuto] = useState(false)
  const go = useCallback(
    (i) => {
      setAuto(false)
      walkTo(i)
    },
    [walkTo],
  )

  // Auto walk: glide to the next aisle, glance right and left during a DWELL ms stop, repeat, and
  // stop at checkout. Starting at checkout goes back to the entrance first.
  const toggleAuto = useCallback(() => {
    if (motion.intro < 1) return
    if (auto) {
      setAuto(false)
      return
    }
    walkTo(target.current >= LAST ? 0 : target.current + 1)
    setAuto(true)
  }, [auto, walkTo])
  useEffect(() => {
    // An open card pauses the tour; the wait starts over when it closes.
    if (!auto || modalOpen) return undefined
    let raf
    let arrived = null
    let written = null // the last head turn the tour set
    // Recentre after the swing, unless the visitor has turned the head themselves since.
    const stopLooking = () => {
      if (written === null) return
      if (motion.look === written) {
        motion.look = 0
        motion.lookDragging = false
      }
      written = null
    }
    const tick = (t) => {
      const settled = motion.drag === null && Math.abs(motion.p - target.current) < 0.002
      if (!settled) arrived = null
      else if (arrived === null) arrived = t
      else if (t - arrived >= DWELL) {
        stopLooking()
        if (target.current >= LAST) {
          setAuto(false)
          return
        }
        walkTo(target.current + 1)
        arrived = null
      } else if (target.current < LAST) {
        // Glance at both shelves during the stop: right, then left, then back to centre, as
        // one smooth swing. The clipped sine holds briefly at each shelf.
        const phase = (t - arrived) / DWELL
        const swing = Math.max(-1, Math.min(1, 1.4 * Math.sin(2 * Math.PI * phase)))
        motion.look = -swing * motion.lookMax
        motion.lookDragging = true // track the swing closely instead of lagging behind it
        written = motion.look
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      stopLooking()
    }
  }, [auto, modalOpen, walkTo])

  // Turn the head one notch toward a side (1 = left, -1 = right): centre, then that shelf.
  const turn = useCallback((dir) => {
    if (motion.intro < 1) return
    setAuto(false)
    const m = motion.lookMax
    const now = Math.round(motion.look / m)
    motion.look = Math.min(Math.max(now + dir, -1), 1) * m
  }, [])

  // One scroll gesture, swipe or key press = one aisle, so every move is a single smooth glide.
  useEffect(() => {
    if (modalOpen) return undefined
    let acc = 0
    let lockedUntil = 0
    let lockCap = 0
    const ready = () => motion.intro >= 1
    const step = (dir) => {
      const now = performance.now()
      if (now < lockedUntil || !ready()) return
      const next = Math.min(Math.max(Math.round(target.current) + dir, 0), LAST)
      if (next === target.current) return
      lockedUntil = now + 900
      lockCap = now + 1800
      go(next)
    }
    const inUi = (e) => e.target instanceof Element && e.target.closest('.panel, .nav, .top, .modal')
    const onWheel = (e) => {
      if (inUi(e)) return
      // Trackpads keep sending momentum events after the fingers lift: while they keep coming,
      // hold the lock (up to 1.8 s) so one gesture can never skip two aisles.
      const now = performance.now()
      if (now < lockedUntil) {
        lockedUntil = Math.min(Math.max(lockedUntil, now + 260), lockCap)
        acc = 0
        return
      }
      acc += e.deltaY
      clearTimeout(snapTimer.current)
      snapTimer.current = setTimeout(() => (acc = 0), 180)
      if (Math.abs(acc) > 35) {
        step(Math.sign(acc))
        acc = 0
      }
    }
    // Drags on the 3D view (finger or mouse): up and down walks, following the finger and
    // gliding on into the nearest aisle when it lifts; sideways turns the head toward a shelf.
    const stage = stageRef.current
    let g = null
    const perStop = () => Math.min(window.innerHeight * 0.6, 480) // px of drag per aisle
    // While the finger is down the cart only leans toward the next aisle (at most this far);
    // the walk itself is the same timed, eased glide as on desktop.
    const LEAN = 0.3
    const perTurn = () => Math.min(window.innerWidth * 0.7, 520) // px of drag per full side look
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi)
    const onDown = (e) => {
      if (!ready() || (e.pointerType === 'mouse' && e.button !== 0)) return
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null, p0: motion.p, look0: motion.look, pts: [] }
      dragged = false
    }
    // A mouse drag still ends in a click; swallow it so a drag never opens the tag under it.
    let dragged = false
    const onClick = (e) => {
      if (dragged) e.stopPropagation()
      dragged = false
    }
    const onMove = (e) => {
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (!g.axis) {
        if (Math.hypot(dx, dy) < 10) return
        dragged = true
        // Pick one direction per drag, so walking never turns your head and vice versa.
        g.axis = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y'
        g.x = e.clientX
        g.y = e.clientY
        setAuto(false)
        if (g.axis === 'y') {
          motion.look = 0
          g.p0 = motion.p
          setMoved(true)
        } else {
          motion.lookDragging = true
        }
        return
      }
      g.pts.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
      if (g.pts.length > 8) g.pts.shift()
      if (g.axis === 'y') {
        // Finger up = walk forward, like pushing the floor behind you. The lean eases off
        // smoothly (tanh), so a long drag never yanks the camera.
        g.raw = -dy / perStop()
        motion.drag = clamp(g.p0 + LEAN * Math.tanh(g.raw / LEAN), 0, LAST)
      } else {
        const m = motion.lookMax
        // Finger right pulls the view right, which turns you left.
        motion.look = clamp(g.look0 + (dx / perTurn()) * m * 2, -m * 1.2, m * 1.2)
      }
    }
    const onUp = (e) => {
      if (!g || e.pointerId !== g.id) return
      const pts = g.pts.filter((q) => e.timeStamp - q.t < 120)
      const first = pts[0]
      const span = first ? Math.max(e.timeStamp - first.t, 16) : 1
      const vx = first ? (e.clientX - first.x) / span : 0 // px per ms
      const vy = first ? (e.clientY - first.y) / span : 0
      if (g.axis === 'y' && motion.drag !== null) {
        const v = (-vy * 1000) / perStop() // finger speed, in aisles per second
        const raw = g.raw || 0
        const from = Math.round(g.p0)
        // One swipe = one aisle, like a scroll on desktop: a long enough drag or a quick flick
        // walks on; a small nudge glides back.
        const dir = Math.abs(raw) > 0.12 ? Math.sign(raw) : Math.abs(v) > 0.6 ? Math.sign(v) : 0
        target.current = clamp(from + dir, 0, LAST)
        motion.drag = null
        motion.seq++
      } else if (g.axis === 'x') {
        const m = motion.lookMax
        const v = ((vx * 1000) / perTurn()) * m * 2 // radians per second
        const aim = motion.look + v * 0.25
        motion.look = Math.abs(aim) < m * 0.45 ? 0 : Math.sign(aim) * m
        motion.lookDragging = false
      }
      g = null
    }
    const onKey = (e) => {
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      if (['ArrowLeft', 'a'].includes(e.key)) {
        e.preventDefault()
        turn(1)
      } else if (['ArrowRight', 'd'].includes(e.key)) {
        e.preventDefault()
        turn(-1)
      } else if (['ArrowDown', 'PageDown', 's'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault()
        step(1)
      } else if (['ArrowUp', 'PageUp', 'w'].includes(e.key) || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault()
        step(-1)
      } else if (e.key === 'Home' && ready()) go(0)
      else if (e.key === 'End' && ready()) go(LAST)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('click', onClick, true)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('click', onClick, true)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (motion.drag !== null) {
        motion.drag = null
        motion.seq++
      }
      motion.lookDragging = false
      window.removeEventListener('keydown', onKey)
      clearTimeout(snapTimer.current)
    }
  }, [go, turn, modalOpen])

  if (!webgl) {
    return (
      <div className="fallback">
        <TopBar theme={theme} onTheme={toggleTheme} />
        <div className="fallback-card">
          <h1>This tour needs 3D graphics</h1>
          <p>Your browser can't run WebGL, so the walk-through won't load here. The classic portfolio has everything in a fast, scrollable page.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="stage" aria-hidden="true" ref={stageRef}>
        <Canvas flat camera={{ fov: 58, near: 0.1, far: 120, position: [0, 1.6, INTRO_Z] }} dpr={[1, coarse ? 1.5 : 1.75]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <color attach="background" args={[sc.sky]} />
          <fog attach="fog" args={[sc.sky, 18, 46]} />
          <ambientLight intensity={sc.ambient} />
          <hemisphereLight args={sc.hemi} />
          <directionalLight position={[4, 10, 6]} intensity={sc.sun} />
          <directionalLight position={[-5, 8, -30]} intensity={sc.fill} />
          <Suspense fallback={null}>
            <Store onSelect={setItem} onPhoto={setPhoto} onRestart={() => go(0)} onEmail={openEmail} active={stop} dark={theme === 'dark'} />
            <Preload all />
          </Suspense>
          <Rig target={target} onStop={setStop} reduced={reducedMotion} ready={ready} />
          <Cart />
        </Canvas>
      </div>
      <TopBar theme={theme} onTheme={toggleTheme} />
      <Panel stop={stops[stop]} onItem={setItem} onPhoto={setPhoto} onEmail={openEmail} />
      <AisleNav active={stop} onGo={go} auto={auto} onAuto={toggleAuto} />
      <RouteMap onGo={go} />
      {ready && <LookButtons onTurn={turn} />}
      {ready && !moved && stop === 0 && (
        <p className="hint" aria-hidden="true">
          {coarse ? (
            <>
              <span className="finger" /> Drag up to walk, sideways to look
            </>
          ) : (
            <>
              <span className="mouse" /> Scroll to walk, ← → to look around
            </>
          )}
        </p>
      )}
      {emailOpen && <EmailCard onClose={() => setEmailOpen(false)} />}
      {item && <ItemCard item={item} color={stops[stop].color} onClose={() => setItem(null)} />}
      {photo && <PhotoBox photo={photo} onClose={() => setPhoto(null)} />}
      <Loader onDone={() => setReady(true)} />
    </>
  )
}
