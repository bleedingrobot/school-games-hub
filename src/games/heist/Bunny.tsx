/** A little picture of a rabbit in its hat, drawn with the game's own shapes (draw.ts). */
import { useEffect, useRef } from 'react';
import type { Seat } from '../../../shared/duo/types';
import { rabbit } from './draw';

export function Bunny({ seat, hat, size, turned = false }: { seat: Seat; hat: number; size: number; turned?: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = el.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    const px = size * Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = px;
    const s = px / 96;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.clearRect(0, 0, 96, 96);
    rabbit(c, seat, { x: turned ? 46 : 50, y: 90, dir: turned ? -1 : 1, stride: 0, vx: 0, vy: 0, air: false, squash: 0, bag: 5, gold: 0, hat, t: 900 });
  }, [seat, hat, size, turned]);
  return <canvas ref={el} className="hei-bunny" style={{ width: size, height: size }} aria-hidden="true" />;
}
