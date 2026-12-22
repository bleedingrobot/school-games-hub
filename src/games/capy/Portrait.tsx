/** A capybara standing still on a small canvas, in what it wears: rivals, the pupil's own, and the looks to pick from. */
import { useEffect, useRef } from 'react';
import type { Look } from '../../../shared/capy/config';
import { drawFighter } from './draw/capybara.js';

export function Portrait({ look, size = 96, oranges = 0, left = false, dark = false }: { look: Look; size?: number; oranges?: number; left?: boolean; dark?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { kind, hat, colour } = look;
  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = c.height = size * dpr;
    ctx.scale((size * dpr) / 132, (size * dpr) / 132);
    ctx.translate(left ? 76 : 56, 116);
    drawFighter(ctx, kind, { time: 1, facing: left ? -1 : 1, aim: left ? Math.PI : 0, hat, colour, oranges });
    if (dark) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(74,58,44,.88)';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, [kind, hat, colour, size, oranges, left, dark]);
  return <canvas ref={canvas} className="cap-portrait" style={{ width: size, height: size }} aria-hidden="true" />;
}
