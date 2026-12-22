import { useEffect, useRef } from 'react';
import { drawCritter } from './critters';

/** One explorer as a small picture. */
export function Critter({ look, size = 72, ring }: { look: string; size?: number; ring?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, size, size);
    drawCritter(c, look, size / 2, size * 0.58, size * 0.3, { dir: -1, moving: false, t: 0.2, ring });
  }, [look, size, ring]);
  return <canvas ref={ref} width={size * 2} height={size * 2} style={{ width: size, height: size }} aria-hidden="true" />;
}
