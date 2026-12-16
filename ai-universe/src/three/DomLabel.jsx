import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const v = new THREE.Vector3();

// A plain DOM element pinned to a 3D point, centred on it.
// Used instead of drei's <Html>: no extra React root per label (cheaper on low-end
// phones, and no teardown errors when a scene unmounts). Pass `innerRef` to change
// the element's style from useFrame (opacity, display).
export default function DomLabel({ position = [0, 0, 0], tag = 'span', className = '', text = '', zIndex = 5, onClick, ariaLabel, innerRef, initialStyle }) {
  const group = useRef();
  const wrap = useRef();
  const inner = useRef();
  const gl = useThree((s) => s.gl);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  useLayoutEffect(() => {
    const target = gl.domElement.parentNode;
    const w = document.createElement('div');
    w.style.cssText = `position:absolute;top:0;left:0;pointer-events:none;z-index:${zIndex};will-change:transform;`;
    const el = document.createElement(tag);
    if (tag === 'button') {
      el.type = 'button';
      el.style.pointerEvents = 'auto';
      el.addEventListener('click', (e) => { e.stopPropagation(); onClickRef.current?.(e); });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
    }
    if (initialStyle) Object.assign(el.style, initialStyle);
    w.appendChild(el);
    target.appendChild(w);
    wrap.current = w;
    inner.current = el;
    if (innerRef) innerRef(el);
    return () => {
      w.remove();
      if (innerRef) innerRef(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, tag]);

  useLayoutEffect(() => {
    const el = inner.current;
    el.className = className;
    el.textContent = text;
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel);
  }, [className, text, ariaLabel]);

  useFrame(({ camera, size }) => {
    if (!group.current || !wrap.current) return;
    group.current.getWorldPosition(v);
    v.project(camera);
    const behind = v.z > 1;
    const x = (v.x * 0.5 + 0.5) * size.width;
    const y = (-v.y * 0.5 + 0.5) * size.height;
    wrap.current.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
    wrap.current.style.visibility = behind ? 'hidden' : 'visible';
  });

  return <group ref={group} position={position} />;
}
