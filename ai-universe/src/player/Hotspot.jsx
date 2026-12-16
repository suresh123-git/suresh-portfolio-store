import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import DomLabel from '../three/DomLabel.jsx';

// A numbered dot pinned to a 3D point. It shows only between `from` and `to`
// on the explainer clock; tapping it pauses and opens its card.
export default function Hotspot({ clock, hotspot, position, onOpen }) {
  const el = useRef(null);
  useFrame(() => {
    if (!el.current) return;
    const on = clock.time >= hotspot.from && clock.time <= hotspot.to;
    el.current.style.display = on ? 'grid' : 'none';
  });
  return (
    <DomLabel
      position={position}
      tag="button"
      className="hotspot"
      text={String(hotspot.number)}
      ariaLabel={`Hotspot ${hotspot.number}: ${hotspot.title}`}
      zIndex={20}
      initialStyle={{ display: 'none' }}
      innerRef={(node) => (el.current = node)}
      onClick={() => onOpen(hotspot)}
    />
  );
}
