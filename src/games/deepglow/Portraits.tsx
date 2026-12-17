/**
 * Small canvases for the screens around the cave: a hero standing on a glowing spot (hero pick and camp), the camp scene with the
 * Smith at the anvil, and a loot icon with its rarity mark (bag, results, loot pop-up). They draw with the same code as the cave
 * (sprites.ts, items.ts) and stand still with reduced motion.
 */
import { useEffect, useRef } from 'react';
import { drawItemIcon, RARITY_MARK, RARITY_WORD, type RarityName } from './items';
import { drawHero, drawSmith } from './sprites';
import { glow } from './drawKit';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `draw(ctx, seconds)` every frame on a w×h canvas (once with reduced motion). */
function useCanvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, t: number) => void, deps: readonly unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const still = reducedMotion();
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      draw(ctx, still ? 0.4 : (now - t0) / 1000);
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, ...deps]);
  return ref;
}

/** A hero on a glowing spot. */
export function HeroPortrait({ hero, size = 160, label }: { hero: string; size?: number; label?: string }) {
  const ref = useCanvas(size, size, (ctx, t) => {
    glow(ctx, size / 2, size * 0.8, size * 0.45, 'rgba(74, 240, 200, 0.35)');
    ctx.fillStyle = 'rgba(74, 240, 200, 0.25)';
    ctx.beginPath();
    ctx.ellipse(size / 2, size * 0.86, size * 0.3, size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    drawHero(ctx, hero, size / 2, size * 0.86, size / 72, { time: t, facing: 1, moving: false, attack: Math.max(0, Math.sin(t * 1.3)) > 0.97 ? 1 : 0 });
  }, [hero]);
  return <canvas ref={ref} className="dg-herocanvas" style={{ width: size, height: size }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

/** The camp: the hero by the fire, the Smith hammering at the anvil. */
export function CampScene({ hero, width = 320, height = 200, label }: { hero: string; width?: number; height?: number; label: string }) {
  const ref = useCanvas(width, height, (ctx, t) => {
    // The fire.
    const fx = width * 0.5;
    const fy = height * 0.86;
    glow(ctx, fx, fy - 10, height * 0.6, 'rgba(255, 170, 70, 0.45)');
    for (let i = 0; i < 3; i++) {
      const k = (t * 1.6 + i / 3) % 1;
      ctx.fillStyle = ['#ffe07a', '#ffa83a', '#ff6a2a'][i];
      ctx.beginPath();
      ctx.ellipse(fx + Math.sin(t * 5 + i) * 3, fy - 6 - k * 4, 9 - i * 2, 16 - i * 3 - k * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6a4220';
    ctx.fillRect(fx - 16, fy - 2, 32, 5);
    const z = height / 170;
    drawSmith(ctx, width * 0.78, height * 0.9, z, t, Math.max(0, Math.sin(t * 4)));
    drawHero(ctx, hero, width * 0.24, height * 0.92, z * 1.25, { time: t, facing: 1, moving: false });
  }, [hero]);
  return <canvas ref={ref} className="dg-campcanvas" style={{ width, height, maxWidth: '100%' }} role="img" aria-label={label} />;
}

/** An item's icon. */
export function ItemIcon({ slot, tier, rarity, size = 48 }: { slot: string; tier: number; rarity: RarityName; size?: number }) {
  const ref = useCanvas(size, size, (ctx, t) => drawItemIcon(ctx, slot, tier, rarity, size / 2, size / 2, size, t), [slot, tier, rarity]);
  return <canvas ref={ref} className="dg-itemcanvas" style={{ width: size, height: size }} aria-hidden="true" />;
}

/** "Rare ★★" for a screen (the word always goes with the mark). */
export const rarityLabel = (r: RarityName): string => `${RARITY_WORD[r]}${RARITY_MARK[r] ? ` ${RARITY_MARK[r]}` : ''}`;
