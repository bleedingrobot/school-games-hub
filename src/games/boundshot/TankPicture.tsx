import { useEffect, useRef } from 'react';
import { drawTank } from './draw';

/** One tank, standing still, for the garage, the menu and the ready screen. */
export function TankPicture({ tank, paint, size = 96, locked = false, left = false }: { tank: number; paint: number; size?: number; locked?: boolean; left?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = size * dpr;
    const k = (size * dpr) / 84;
    c.setTransform(k, 0, 0, k, 42 * k, 55 * k);
    c.clearRect(-60, -80, 200, 200);
    c.filter = locked ? 'grayscale(1) brightness(.7)' : 'none';
    drawTank(c, { tank, paint, angle: left ? 135 : 45, size: 1 });
  }, [tank, paint, size, locked, left]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}
