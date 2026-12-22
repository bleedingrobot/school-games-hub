/** Small drawings for the menus: a blob in its look, a ball, and a beach behind everything. */
import { useEffect, useRef } from 'react';
import type { Look } from '../../../shared/volley/config';
import { FLOOR, W } from '../../../shared/volley/engine';
import { drawAir, drawBall, drawBeach, drawFigure, type Mood, type Stage } from './draw';

const sharp = () => Math.min(2, window.devicePixelRatio || 1);

export function BlobPicture({ look, size = 72, mood = 'happy', face = 1 }: { look: Look; size?: number; mood?: Mood; face?: 1 | -1 }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { c, h, b } = look;
  useEffect(() => {
    const el = ref.current as HTMLCanvasElement;
    const k = sharp();
    el.width = el.height = Math.round(size * k);
    const ctx = el.getContext('2d') as CanvasRenderingContext2D;
    const s = (size * k) / 172;
    ctx.setTransform(s, 0, 0, s, (size * k) / 2, size * k - 8 * s);
    ctx.clearRect(-200, -200, 400, 400);
    drawFigure(ctx, { c, h, b }, face, { mood });
  }, [c, h, b, size, mood, face]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}

export function BallPicture({ kind, size = 56 }: { kind: number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current as HTMLCanvasElement;
    const k = sharp();
    el.width = el.height = Math.round(size * k);
    const ctx = el.getContext('2d') as CanvasRenderingContext2D;
    ctx.translate((size * k) / 2, (size * k) / 2);
    drawBall(ctx, kind, size * k * 0.44);
  }, [kind, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}

/** The whole window as a beach, with a blob keeping a ball up if `look` is given. */
export function BeachScene({ beach, look }: { beach: number; look?: Look }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const now = useRef(look);
  now.current = look;
  useEffect(() => {
    const el = ref.current as HTMLCanvasElement;
    const c = el.getContext('2d') as CanvasRenderingContext2D;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = document.createElement('canvas');
    let raf = 0;
    let kept = '';
    let looked = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const t = calm ? 0 : ms / 1000;
      const box = el.getBoundingClientRect();
      const k = sharp();
      const width = Math.max(2, Math.round(box.width * k));
      const height = Math.max(2, Math.round(box.height * k));
      const scale = Math.max(width / W, height / 1000) * (width < height ? 0.8 : 1);
      const s: Stage = { width, height, scale, ox: (width - W * scale) / 2, oy: height - (FLOOR + 74) * scale };
      const key = `${width}:${height}:${beach}`;
      if (key !== kept || ms - looked > 1500) {
        kept = key;
        looked = ms;
        el.width = still.width = width;
        el.height = still.height = height;
        drawBeach(still.getContext('2d') as CanvasRenderingContext2D, s, beach);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(still, 0, 0);
      c.setTransform(scale, 0, 0, scale, s.ox, s.oy);
      drawAir(c, s, beach, t, beach === 1 ? 110 : 0);
      if (!now.current) return;
      const x = W / 2 - Math.min(W * 0.36, (width / scale) * 0.36);
      const p = (t % 1.5) / 1.5;
      const up = 4 * p * (1 - p) * 190;
      c.save();
      c.translate(x, FLOOR + 22);
      drawFigure(c, now.current, 1, { squash: p < 0.08 || p > 0.94 ? 0.35 : 0, size: 1.3, see: [1, -3], blink: t % 4 < 0.12 });
      c.translate(4, -196 - up);
      c.rotate(t * 1.6);
      drawBall(c, now.current.b, 26);
      c.restore();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [beach]);
  return <canvas ref={ref} className="vol-scene" aria-hidden="true" />;
}
