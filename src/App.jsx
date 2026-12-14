import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Preload } from '@react-three/drei'
import { stops } from './data'
import Store from './scene/Store'
import { Cart, Rig } from './scene/Rig'
import { AisleNav, ItemCard, Loader, Panel, PhotoBox, TopBar } from './ui/Overlay'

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
  const [item, setItem] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [webgl] = useState(hasWebGL)
  const modalOpen = !!(item || photo)

  const go = useCallback((i) => {
    target.current = Math.min(Math.max(i, 0), LAST)
    setMoved(true)
  }, [])

  // Scroll, swipe and arrow keys all nudge the same target, which snaps to the nearest stop.
  useEffect(() => {
    if (modalOpen) return undefined
    const snap = () => {
      clearTimeout(snapTimer.current)
      snapTimer.current = setTimeout(() => go(Math.round(target.current)), 260)
    }
    const inUi = (e) => e.target instanceof Element && e.target.closest('.panel, .nav, .top, .modal')
    const onWheel = (e) => {
      if (inUi(e)) return
      const dy = Math.max(-80, Math.min(80, e.deltaY))
      target.current = Math.min(Math.max(target.current + dy * 0.004, 0), LAST)
      setMoved(true)
      snap()
    }
    let touchY = null
    const onTouchStart = (e) => {
      touchY = inUi(e) ? null : e.touches[0].clientY
    }
    const onTouchMove = (e) => {
      if (touchY === null) return
      const y = e.touches[0].clientY
      target.current = Math.min(Math.max(target.current + (touchY - y) * 0.006, 0), LAST)
      touchY = y
      setMoved(true)
      snap()
    }
    const onTouchEnd = () => {
      touchY = null
    }
    const onKey = (e) => {
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      const cur = Math.round(target.current)
      if (['ArrowDown', 'ArrowRight', 'PageDown', 's', 'd'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault()
        go(cur + 1)
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp', 'w', 'a'].includes(e.key) || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault()
        go(cur - 1)
      } else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(LAST)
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
        <Canvas flat camera={{ fov: 58, near: 0.1, far: 120, position: [0, 1.6, 7.5] }} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <color attach="background" args={['#fdf6e3']} />
          <fog attach="fog" args={['#fdf6e3', 18, 46]} />
          <ambientLight intensity={0.95} />
          <hemisphereLight args={['#fffaf0', '#e8d9b8', 0.7]} />
          <directionalLight position={[4, 10, 6]} intensity={1.1} />
          <directionalLight position={[-5, 8, -30]} intensity={0.5} />
          <Suspense fallback={null}>
            <Store onSelect={setItem} onPhoto={setPhoto} />
            <Preload all />
          </Suspense>
          <Rig target={target} onStop={setStop} reduced={reducedMotion} />
          <Cart />
          <AdaptiveDpr pixelated />
        </Canvas>
      </div>
      <TopBar />
      <Panel stop={stops[stop]} onItem={setItem} onPhoto={setPhoto} />
      <AisleNav active={stop} onGo={go} />
      {!moved && stop === 0 && (
        <p className="hint" aria-hidden="true">
          <span className="mouse" /> Scroll, swipe or press ↓ to walk
        </p>
      )}
      {item && <ItemCard item={item} color={stops[stop].color} onClose={() => setItem(null)} />}
      {photo && <PhotoBox photo={photo} onClose={() => setPhoto(null)} />}
      <Loader />
    </>
  )
}
