/** The one canvas behind every Penalty Shootout screen: it draws the newest picture in its own loop, not from React. */
import { useEffect, useRef, type MutableRefObject } from 'react';
import type { Spot } from '../../../shared/penalty/config';
import { drawScene, frameOf, spotAt, type SceneState } from './draw/scene';

export function Pitch({ scene, low, onSpot, onHover }: {
  /** What to draw now, read every frame. */
  scene: MutableRefObject<() => SceneState>;
  /** Room for the buttons at the bottom, for this window's size. */
  low: (w: number, h: number) => number;
  onSpot: (s: Spot) => void;
  onHover: (s: Spot | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lowRef = useRef(low);
  lowRef.current = low;
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    let frame = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(c, w, h, frameOf(w, h, lowRef.current(w, h)), scene.current(), now);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [scene]);
  const at = (e: React.PointerEvent): Spot | null => {
    const box = e.currentTarget.getBoundingClientRect();
    return spotAt(frameOf(box.width, box.height, lowRef.current(box.width, box.height)), e.clientX - box.left, e.clientY - box.top);
  };
  return (
    <canvas
      ref={canvas}
      className="pen-pitch"
      aria-hidden="true"
      onPointerMove={(e) => e.pointerType === 'mouse' && onHover(at(e))}
      onPointerLeave={() => onHover(null)}
      onPointerDown={(e) => {
        const s = at(e);
        if (s !== null) onSpot(s);
      }}
    />
  );
}
