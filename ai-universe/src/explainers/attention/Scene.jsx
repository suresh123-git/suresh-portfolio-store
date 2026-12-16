import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import DomLabel from '../../three/DomLabel.jsx';
import * as THREE from 'three';
import { seg, lerp } from '../../player/anim.js';
import Hotspot from '../../player/Hotspot.jsx';
import { WORDS, FOCUS, SCORES, script } from './script.js';

// Portrait layout: the sentence reads top to bottom as a column of tokens,
// and attention beams curve out to the right of the column.
const ROW = 0.86;
const COL_X = -0.9;
const BLOCK_W = 2.0;
const Y = (i) => ((WORDS.length - 1) / 2 - i) * ROW;
const RIGHT = COL_X + BLOCK_W / 2; // right edge of a block
const LEFT = COL_X - BLOCK_W / 2;
const SHIFT = 0.35; // "it" slides right when it is singled out

const BASE = new THREE.Color('#3A3766');
const PINK = new THREE.Color('#FF4FD8');
const CYAN = new THREE.Color('#4FE3FF');
const MIXED = new THREE.Color('#B48CFF'); // "it" after blending in "cat"
const tmp = new THREE.Color();

function rightArc(from, to) {
  const start = new THREE.Vector3(RIGHT + SHIFT, Y(from), 0);
  const end = new THREE.Vector3(RIGHT + 0.05, Y(to), 0);
  const mid = new THREE.Vector3(RIGHT + 0.6 + Math.abs(Y(from) - Y(to)) * 0.42, (Y(from) + Y(to)) / 2, 0);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}
function leftArc(from, to) {
  const start = new THREE.Vector3(LEFT - 0.05, Y(from), 0);
  const end = new THREE.Vector3(LEFT - 0.05, Y(to), 0);
  const mid = new THREE.Vector3(LEFT - 0.45 - Math.abs(Y(from) - Y(to)) * 0.3, (Y(from) + Y(to)) / 2, 0);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

// Beat 7: other words attend to each other too (left side, faint cyan).
const EXTRA = [[1, 0], [2, 1], [6, 1], [5, 4], [3, 2], [6, 5]];

// A beam is two tubes: a thin one (beat 3, all equal) that cross-fades into one
// whose thickness matches the score (beat 4). Geometry is built once.
function Beam({ curve, radius, refs, i }) {
  const thin = useMemo(() => new THREE.TubeGeometry(curve, 40, 0.022, 6, false), [curve]);
  const thick = useMemo(() => new THREE.TubeGeometry(curve, 40, radius, 8, false), [curve, radius]);
  return (
    <group ref={(g) => (refs.current[i] = g)} visible={false}>
      <mesh geometry={thin}><meshBasicMaterial color="#FF4FD8" transparent opacity={0} depthWrite={false} /></mesh>
      <mesh geometry={thick}><meshBasicMaterial color={i === 1 ? '#FF8BE6' : '#FF4FD8'} transparent opacity={0} depthWrite={false} /></mesh>
    </group>
  );
}

function Block({ i, refs }) {
  return (
    <group ref={(g) => (refs.current[i] = g)} position={[COL_X, Y(i), 0]} scale={0}>
      <RoundedBox args={[BLOCK_W, 0.6, 0.5]} radius={0.12} smoothness={3}>
        <meshStandardMaterial color={BASE} roughness={0.5} metalness={0.05} />
      </RoundedBox>
      <DomLabel position={[0, 0, 0.26]} className={`word ${i === FOCUS ? 'word--focus' : ''}`} text={WORDS[i]} zIndex={5} />
    </group>
  );
}

// Scripted camera: one key per beat, eased over 2.5 s after each beat starts.
// x, y = what it looks at; d = distance as a share of the "fit everything" distance.
const KEYS = [
  { t: 0, x: -0.9, y: 0, d: 1.0 },
  { t: 10, x: -0.3, y: Y(FOCUS) + 1.0, d: 0.9 },
  { t: 22, x: 0.15, y: 0, d: 1.0 },
  { t: 36, x: 0.15, y: 0.15, d: 1.0 },
  { t: 62, x: 0.0, y: 0.1, d: 1.0 },
  { t: 76, x: -0.2, y: 0, d: 1.06 },
];

function CameraRig({ clock, yaw }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const t = clock.time;
    let k = 0;
    for (let n = 0; n < KEYS.length; n++) if (KEYS[n].t <= t) k = n;
    const a = KEYS[Math.max(0, k - 1)];
    const b = KEYS[k];
    const p = k === 0 ? 1 : seg(t, b.t, b.t + 2.5);
    // Fit the column and its beams (about 5.4 wide by 6.6 tall) in any screen shape.
    const aspect = size.width / size.height;
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fit = Math.max(3.4 / tanH, 2.8 / (tanH * aspect));
    const dist = fit * lerp(a.d, b.d, p);
    const x = lerp(a.x, b.x, p);
    const y = lerp(a.y, b.y, p);
    const ang = yaw.current;
    camera.position.set(x + Math.sin(ang) * dist, y + 0.6, Math.cos(ang) * dist);
    look.set(x, y, 0);
    camera.lookAt(look);
  });
  return null;
}

export default function AttentionScene({ clock, yaw, onHotspot }) {
  const blocks = useRef([]);
  const beams = useRef([]);
  const pct = useRef([]);
  const extras = useRef([]);
  const spark = useRef();

  const curves = useMemo(() => WORDS.map((_, i) => (i === FOCUS ? null : rightArc(FOCUS, i))), []);
  const extraCurves = useMemo(() => EXTRA.map(([a, b]) => leftArc(a, b)), []);
  const extraGeo = useMemo(() => extraCurves.map((c) => new THREE.TubeGeometry(c, 32, 0.018, 5, false)), [extraCurves]);
  const catMid = useMemo(() => curves[1].getPoint(0.5), [curves]);

  useFrame(({ clock: three }) => {
    const t = clock.time;

    // Beat 1: tokens drop in one by one. Beat 2: "it" slides out and turns pink.
    blocks.current.forEach((g, i) => {
      if (!g) return;
      g.scale.setScalar(seg(t, 0.8 + i * 0.9, 1.6 + i * 0.9));
      const mat = g.children[0].material;
      if (i === FOCUS) {
        const on = seg(t, 10, 11.5);
        g.position.x = COL_X + SHIFT * on;
        tmp.copy(BASE).lerp(PINK, on).lerp(MIXED, seg(t, 64, 70)); // beat 6: blends in "cat"
        mat.color.copy(tmp);
        mat.emissive.copy(tmp).multiplyScalar(0.25 * on);
      } else if (i === 1) {
        mat.color.copy(BASE).lerp(CYAN, seg(t, 38, 42));
        mat.emissive.copy(mat.color).multiplyScalar(0.2 * seg(t, 38, 42));
      }
    });

    // Beat 3: equal thin beams. Beat 4: they swap for beams as thick as the score.
    const show = seg(t, 22, 24);
    const grow = seg(t, 36, 40);
    const settle = 1 - 0.4 * seg(t, 76, 79);
    beams.current.forEach((g, i) => {
      if (!g) return;
      g.visible = show > 0.001;
      g.children[0].material.opacity = show * 0.8 * (1 - grow);
      g.children[1].material.opacity = show * grow * (0.45 + SCORES[i] * 0.85) * settle;
    });

    // Beat 5: percentages on each beam.
    const p = seg(t, 50, 52);
    pct.current.forEach((el) => { if (el) el.style.opacity = p; });

    // Beat 6: a spark carries "cat" along its beam into "it", looping.
    if (spark.current) {
      const on = t >= 62 && t < 76;
      spark.current.visible = on;
      if (on) curves[1].getPoint(1 - (((t - 62) / 1.6) % 1), spark.current.position);
    }

    // Beat 7: every word attends to others: faint flickering beams on the left.
    const all = seg(t, 76, 79);
    extras.current.forEach((m, n) => {
      if (!m) return;
      m.visible = all > 0.001;
      m.material.opacity = all * (0.35 + 0.25 * Math.sin(three.elapsedTime * 2.2 + n * 1.3));
    });
  });

  return (
    <>
      <color attach="background" args={['#120F22']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 8]} intensity={1.6} />
      <pointLight position={[-5, 2, 5]} intensity={20} color="#4FE3FF" />

      {WORDS.map((_, i) => <Block key={i} i={i} refs={blocks} />)}

      {curves.map((c, i) => c && <Beam key={i} i={i} curve={c} radius={0.02 + SCORES[i] * 0.17} refs={beams} />)}

      {extraGeo.map((geo, n) => (
        <mesh key={n} ref={(m) => (extras.current[n] = m)} geometry={geo} visible={false}>
          <meshBasicMaterial color="#4FE3FF" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      {curves.map((c, i) => c && (
        <DomLabel key={i} position={c.getPoint(0.8)} className="pct" text={`${Math.round(SCORES[i] * 100)}%`} zIndex={6}
          initialStyle={{ opacity: 0 }} innerRef={(el) => (pct.current[i] = el)} />
      ))}

      <mesh ref={spark} visible={false}>
        <sphereGeometry args={[0.11, 16, 12]} />
        <meshBasicMaterial color="#4FE3FF" />
      </mesh>

      <Hotspot clock={clock} hotspot={script.hotspots[0]} position={[LEFT + SHIFT - 0.3, Y(FOCUS), 0.3]} onOpen={onHotspot} />
      <Hotspot clock={clock} hotspot={script.hotspots[1]} position={[catMid.x + 0.45, catMid.y + 0.25, 0]} onOpen={onHotspot} />
      <Hotspot clock={clock} hotspot={script.hotspots[2]} position={[COL_X, Y(WORDS.length - 1) - 0.75, 0.3]} onOpen={onHotspot} />

      <CameraRig clock={clock} yaw={yaw} />
    </>
  );
}
