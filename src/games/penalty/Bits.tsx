/** Small drawn parts of Penalty Shootout's screens: an animal's face, a look on show, and the ball to juggle while waiting. */
import { useEffect, useRef, useState } from 'react';
import type { LookKind } from '../../../shared/penalty/config';
import type { Wear } from '../../../shared/penalty/duo';
import { drawBall, drawHead, drawPlayer, type Mood } from './draw/animals';

function useDrawing(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = el.height = size * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(c);
  });
  return <canvas ref={canvas} className="pen-drawing" style={{ width: size, height: size }} aria-hidden="true" />;
}

export function Face({ animal, size = 64, look = 0, mood }: { animal: number; size?: number; look?: number; mood?: Mood }) {
  return useDrawing(size, (c) => {
    c.translate(size / 2, size * 0.6);
    c.scale(size / 142, size / 142);
    drawHead(c, animal, { look, mood });
  });
}

/** One look on its button: a face, a player in the shirt, a ball, or a player dancing. */
export function LookPicture({ kind, n, wear, size = 76 }: { kind: LookKind; n: number; wear: Wear; size?: number }) {
  return useDrawing(size, (c) => {
    if (kind === 'ball') return drawBall(c, n, size / 2, size / 2, size * 0.36, 0.3);
    if (kind === 'animal') {
      c.translate(size / 2, size * 0.6);
      c.scale(size / 142, size / 142);
      return drawHead(c, n);
    }
    c.translate(size / 2, size * (kind === 'shirt' ? 1.02 : 0.94));
    c.scale(size / 210, size / 210);
    const arms = kind === 'shirt' ? { l: [-44, -56] as const, r: [44, -56] as const } : ([
      { l: [-46, -176] as const, r: [46, -176] as const, y: -22 }, { l: [-70, -110] as const, r: [70, -110] as const, back: true }, { l: [-60, -120] as const, r: [44, -70] as const, rot: 0.2 },
      { l: [-74, -74] as const, r: [74, -112] as const, rot: -0.2 }, { l: [-60, -84] as const, r: [56, -140] as const, head: 0.15 }, { l: [-46, -176] as const, r: [46, -176] as const, y: -150, rot: Math.PI * 0.97 },
    ][n] ?? { l: [-46, -176] as const, r: [46, -176] as const });
    drawPlayer(c, wear.animal, kind === 'shirt' ? n : wear.shirt, { x: 0, y: 0, mood: 'happy', shadow: false, ...arms });
  });
}

/** Something to do while a friend finishes their questions: tap the ball to keep it up. */
export function KeepUp({ ball }: { ball: number }) {
  const [count, setCount] = useState(0);
  const el = useRef<HTMLButtonElement>(null);
  const at = useRef({ y: 0, v: 0, x: 0 });
  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const b = at.current;
      if (b.y < 0 || b.v < 0) {
        b.v += 620 * dt;
        b.y += b.v * dt;
        if (b.y >= 0) { b.y = 0; b.v = 0; setCount(0); }
      }
      if (el.current) el.current.style.transform = `translate(${b.x}px, ${b.y}px)`;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);
  const picture = useDrawing(72, (c) => drawBall(c, ball, 36, 36, 32, 0.3 + count));
  return (
    <div className="pen-keepup">
      <p>Keep it up! <b>{count}</b></p>
      <button type="button" ref={el} aria-label="Tap the ball" onPointerDown={() => { at.current.v = -330; at.current.x = Math.max(-70, Math.min(70, at.current.x + (Math.random() - 0.5) * 80)); setCount((n) => n + 1); }}>{picture}</button>
    </div>
  );
}
