import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { stops } from './data'
import Store from './scene/Store'
import { Cart, INTRO_Z, Rig } from './scene/Rig'
import { motion } from './scene/motion'
import { AisleNav, ItemCard, Loader, Panel, PhotoBox, RouteMap, TopBar } from './ui/Overlay'

const LAST = stops.length - 1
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
  const [stop, setStop] = useState(0)
  const [moved, setMoved] = useState(false)
  const [ready, setReady] = useState(false)
  const [item, setItem] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [webgl] = useState(hasWebGL)
  const modalOpen = !!(item || photo)

  const go = useCallback((i) => {
    if (motion.intro < 1) return
    target.current = Math.min(Math.max(i, 0), LAST)
    setMoved(true)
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
    let touchY = null
    const onTouchStart = (e) => {
      touchY = inUi(e) ? null : e.touches[0].clientY
    }
    const onTouchMove = (e) => {
      if (touchY === null) return
      const dy = touchY - e.touches[0].clientY
      if (Math.abs(dy) > 45) {
        step(Math.sign(dy))
        touchY = null
      }
    }
    const onTouchEnd = () => {
      touchY = null
    }
    const onKey = (e) => {
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      if (['ArrowDown', 'ArrowRight', 'PageDown', 's', 'd'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault()
        step(1)
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp', 'w', 'a'].includes(e.key) || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault()
        step(-1)
      } else if (e.key === 'Home' && ready()) go(0)
      else if (e.key === 'End' && ready()) go(LAST)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
      clearTimeout(snapTimer.current)
    }
  }, [go, modalOpen])

  if (!webgl) {
    return (
      <div className="fallback">
        <TopBar />
        <div className="fallback-card">
          <h1>This tour needs 3D graphics</h1>
          <p>Your browser can't run WebGL, so the walk-through won't load here. The classic portfolio has everything in a fast, scrollable page.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Canvas flat camera={{ fov: 58, near: 0.1, far: 120, position: [0, 1.6, INTRO_Z] }} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <color attach="background" args={['#fdf6e3']} />
          <fog attach="fog" args={['#fdf6e3', 18, 46]} />
          <ambientLight intensity={0.95} />
          <hemisphereLight args={['#fffaf0', '#e8d9b8', 0.7]} />
          <directionalLight position={[4, 10, 6]} intensity={1.1} />
          <directionalLight position={[-5, 8, -30]} intensity={0.5} />
          <Suspense fallback={null}>
            <Store onSelect={setItem} onPhoto={setPhoto} active={stop} />
            <Preload all />
          </Suspense>
          <Rig target={target} onStop={setStop} reduced={reducedMotion} ready={ready} />
          <Cart />
        </Canvas>
      </div>
      <TopBar />
      <Panel stop={stops[stop]} onItem={setItem} onPhoto={setPhoto} />
      <AisleNav active={stop} onGo={go} />
      <RouteMap onGo={go} />
      {ready && !moved && stop === 0 && (
        <p className="hint" aria-hidden="true">
          <span className="mouse" /> Scroll, swipe or press ↓ to walk
        </p>
      )}
      {item && <ItemCard item={item} color={stops[stop].color} onClose={() => setItem(null)} />}
      {photo && <PhotoBox photo={photo} onClose={() => setPhoto(null)} />}
      <Loader onDone={() => setReady(true)} />
    </>
  )
}
