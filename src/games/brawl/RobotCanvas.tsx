/** A robot on a little canvas (the ladder cards, the versus screen, the Garage and the results): the same drawing as the fight. */
import { useEffect, useRef } from 'react';
import type { AnimName } from '../../../shared/brawl/moves';
import { drawRobot, robotReady, type RobotLook } from './sprites';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function RobotCanvas({ look, width, height, face = 1, anim = 'idle', label, className, still = false, glow }: {
  look: RobotLook;
  width: number;
  height: number;
  face?: 1 | -1;
  anim?: AnimName;
  label?: string;
  className?: string;
  /** Draw once, with no idle movement. */
  still?: boolean;
  glow?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const still0 = still || reducedMotion();
    let raf = 0;
    let tries = 0;
    const draw = (now: number) => {
      const t = still0 ? 0 : now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const k = (height * 0.86) / (215 * Math.max(1, look.size));
      if (glow) {
        const g = ctx.createRadialGradient(width / 2, height * 0.55, 6, width / 2, height * 0.55, height * 0.7);
        g.addColorStop(0, glow);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 0.93, height * 0.26, height * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(width / 2, height * 0.93);
      ctx.scale(k, k);
      drawRobot(ctx, { x: 0, y: 0, face, anim, animFrame: Math.floor(t * 7.5) % 4, move: null, moveFrame: 0, flash: 0, time: t, look });
      ctx.restore();
      // A still picture keeps redrawing (up to ~3 s) until its painted parts have loaded.
      if (!still0 || (!robotReady(look) && ++tries < 180)) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [look.colour, look.trim, look.shape, look.size, look.top, look.eyes, look.parts, look.champion, width, height, face, anim, still, glow]);
  return <canvas ref={ref} className={className} style={{ width, height }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
