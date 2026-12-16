import { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { planetLLM, lockedPlanets } from '../data/universe.js';

const PINK = '#FF4FD8';
const CYAN = '#4FE3FF';
const ORBIT_RADIUS = 4.2;
const ORBIT_TILT = 0.32; // radians, tips the orbit toward the camera

// Small seeded random so the star field is the same on every launch.
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One soft radial texture, reused by every glow sprite (no post-processing bloom).
function useGlowTexture() {
  return useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function Glow({ color, scale, opacity = 0.6, texture }) {
  return (
    <sprite scale={[scale, scale, 1]}>
      <spriteMaterial map={texture} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

function Stars({ count = 1200 }) {
  const positions = useMemo(() => {
    const rand = mulberry32(7);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const r = 40 + rand() * 30;
      const s = Math.sqrt(1 - u * u);
      arr[i * 3] = r * s * Math.cos(phi);
      arr[i * 3 + 1] = r * u;
      arr[i * 3 + 2] = r * s * Math.sin(phi);
    }
    return arr;
  }, [count]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#F1F0FA" size={0.18} sizeAttenuation transparent opacity={0.8} depthWrite={false} />
    </points>
  );
}

function Label({ children, tone = 'normal' }) {
  return (
    <Html center distanceFactor={undefined} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`scene-label scene-label--${tone}`}>{children}</span>
    </Html>
  );
}

function Moon({ moon, angle, selected, onSelect, glow }) {
  const pulse = useRef();
  const x = Math.cos(angle) * ORBIT_RADIUS;
  const z = Math.sin(angle) * ORBIT_RADIUS;
  const explored = moon.status === 'explored';
  const next = moon.status === 'next';

  useFrame(({ clock }) => {
    if (pulse.current) {
      const s = 1.5 + Math.sin(clock.elapsedTime * 2.4) * 0.25;
      pulse.current.scale.set(s, s, 1);
    }
  });

  const color = explored ? CYAN : next ? '#07070F' : '#3A3766';
  const emissive = explored ? CYAN : next ? PINK : '#1E1C3A';

  return (
    <group position={[x, 0, z]}>
      <mesh
        onClick={(e) => { e.stopPropagation(); onSelect(moon.id); }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
      >
        <sphereGeometry args={[0.3, 24, 16]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={explored ? 0.55 : next ? 0.25 : 0.6} roughness={0.6} />
      </mesh>
      {/* Bigger invisible sphere: an easier tap target on a phone. */}
      <mesh visible={false} onClick={(e) => { e.stopPropagation(); onSelect(moon.id); }}>
        <sphereGeometry args={[0.7, 8, 6]} />
      </mesh>
      {next && (
        <sprite ref={pulse}>
          <spriteMaterial map={glow} color={PINK} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      )}
      {next && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.04, 8, 40]} />
          <meshBasicMaterial color={PINK} />
        </mesh>
      )}
      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.02, 6, 40]} />
          <meshBasicMaterial color="#F1F0FA" />
        </mesh>
      )}
      <group position={[0, -0.7, 0]}>
        <Label tone={next ? 'accent' : explored ? 'normal' : 'muted'}>{moon.short ?? moon.name}</Label>
      </group>
    </group>
  );
}

function OrbitPath() {
  const geometry = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * ORBIT_RADIUS, 0, Math.sin(a) * ORBIT_RADIUS));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  return (
    <lineLoop geometry={geometry}>
      <lineDashedMaterial color="#3A3870" dashSize={0.18} gapSize={0.22} />
    </lineLoop>
  );
}

function PlanetLLM({ glow }) {
  const ring = useRef();
  useFrame((_, dt) => { if (ring.current) ring.current.rotation.z += dt * 0.15; });
  return (
    <group>
      <Glow color={PINK} scale={6.5} opacity={0.35} texture={glow} />
      <mesh>
        <sphereGeometry args={[1.5, 48, 32]} />
        <meshStandardMaterial color="#C93BB0" emissive="#5A1450" emissiveIntensity={0.6} roughness={0.55} />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[2.05, 0.05, 8, 80]} />
        <meshBasicMaterial color="#FF8BE6" transparent opacity={0.75} />
      </mesh>
      <Label tone="planet">LLMs</Label>
    </group>
  );
}

function LockedPlanet({ planet, glow }) {
  return (
    <group position={planet.position}>
      <Glow color={planet.color} scale={2.6} opacity={0.18} texture={glow} />
      <mesh>
        <sphereGeometry args={[0.75, 32, 20]} />
        <meshStandardMaterial color={planet.color} roughness={0.8} transparent opacity={0.45} />
      </mesh>
      <group position={[0, -1.25, 0]}>
        <Label tone="muted">{planet.name} · soon</Label>
      </group>
    </group>
  );
}

// Keeps the whole orbit in view on a narrow portrait phone, and lifts the scene
// into the gap between the top bar and the bottom card.
function CameraFit() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const needHalfWidth = ORBIT_RADIUS + 2.4; // room for moon labels
    const distance = Math.max(11, needHalfWidth / (Math.tan(halfFov) * aspect));
    camera.position.setLength(distance);
    camera.setViewOffset(size.width, size.height, 0, size.height * 0.08, size.width, size.height);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function Universe({ selectedId, onSelect }) {
  const glow = useGlowTexture();
  const moons = useRef();
  const count = planetLLM.moons.length;

  // Slow drift of the moons; the user can also drag to rotate the whole view.
  useFrame((_, dt) => { if (moons.current) moons.current.rotation.y += dt * 0.04; });

  return (
    <>
      <color attach="background" args={['#07070F']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[6, 6, 8]} intensity={60} color="#FFFFFF" />
      <pointLight position={[-8, -2, 4]} intensity={30} color={CYAN} />
      <Stars />
      <group rotation={[ORBIT_TILT, 0, 0]}>
        <PlanetLLM glow={glow} />
        <OrbitPath />
        <group ref={moons}>
          {planetLLM.moons.map((moon, i) => (
            <Moon
              key={moon.id}
              moon={moon}
              angle={(i / count) * Math.PI * 2 + Math.PI / 2}
              selected={moon.id === selectedId}
              onSelect={onSelect}
              glow={glow}
            />
          ))}
        </group>
      </group>
      {lockedPlanets.map((p) => <LockedPlanet key={p.id} planet={p} glow={glow} />)}
      <CameraFit />
      <OrbitControls enablePan={false} enableZoom={false} enableDamping dampingFactor={0.08} rotateSpeed={0.6} minPolarAngle={Math.PI * 0.25} maxPolarAngle={Math.PI * 0.7} />
    </>
  );
}
