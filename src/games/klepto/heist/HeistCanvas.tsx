/**
 * One mansion on screen: the 60-frames-a-second loop, the drawing and the controls (swipe, or drag with the mouse, or the
 * arrow keys / W A S D, as in the original). The game screen (../KleptoGame.tsx) owns everything around it.
 */
import { useEffect, useRef } from 'react';
import { FPS, type Death, type Dir, type Mansion, type Results } from './engine';
import type { Palette } from './levels';
import { Backdrop, drawMansion, preloadPictures, viewFor } from './render';
import { playSound } from './sfx';

export interface HeistCanvasProps {
  mansion: Mansion;
  palette: Palette;
  hat: { id: string; emoji: string } | null;
  paused: boolean;
  sound: boolean;
  /** Each frame's clock and loot, for the bar above (called only when they change). */
  onTick(info: { seconds: number; loot: number; hasKey: boolean }): void;
  onEnd(end: { out: true; results: Results } | { out: false; why: Death }): void;
}

const KEYS: Record<string, Dir> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};

/** A swipe shorter than this (CSS pixels) is a tap, as in the original (20). */
const SWIPE = 20;

/** A phone held sideways (the same screens as klepto.css), and the room each side kept for the buttons and chips. */
const SHORT_SIDEWAYS = '(max-height: 520px) and (orientation: landscape)';
const RAIL = 160;

export function HeistCanvas(p: HeistCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const props = useRef(p);
  props.current = p;

  useEffect(() => {
    preloadPictures();
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const m = p.mansion;
    const backdrop = new Backdrop(m, p.palette);
    let raf = 0;
    let last = performance.now();
    let spare = 0;
    let told = false;
    let waiting = false;
    let shown = '';
    const started = performance.now();

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(el.clientWidth * dpr));
      const h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
    };

    let frames = 0;
    let topPad = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      size();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const cur = props.current;
      if (!cur.paused) {
        spare += dt;
        while (spare >= 1 / FPS) {
          spare -= 1 / FPS;
          m.step();
          if (cur.sound) for (const s of m.sounds) playSound(s);
          if (!m.playing) break;
        }
      } else spare = 0;
      const info = { seconds: m.secondsLeft, loot: m.taken, hasKey: m.hasKey };
      const id = `${info.seconds}:${info.loot}:${info.hasKey}`;
      if (id !== shown) {
        shown = id;
        cur.onTick(info);
      }
      // Tell the screen once the cat is out or down (after a short beat to see it); a second chance or extra time
      // brings the mansion back to life, and the next end is told again.
      if (m.playing) told = false;
      else if (!told && !waiting) {
        waiting = true;
        window.setTimeout(() => {
          waiting = false;
          if (m.playing || told) return;
          told = true;
          if (m.out) props.current.onEnd({ out: true, results: m.results() });
          else if (m.dead) props.current.onEnd({ out: false, why: m.dead });
        }, m.out ? 350 : 700);
      }
      const short = typeof window.matchMedia === 'function' && window.matchMedia(SHORT_SIDEWAYS).matches;
      // Keep the top row out from under the buttons and chips: measure them now and then.
      if (frames++ % 30 === 0) {
        const box = el.getBoundingClientRect();
        let bottom = 0;
        for (const n of document.querySelectorAll('.kk-top, .kk-hud')) bottom = Math.max(bottom, n.getBoundingClientRect().bottom - box.top);
        topPad = Math.max(0, bottom + 6) * (el.height / Math.max(1, box.height));
      }
      const view = viewFor(m, el.width, el.height, m.catPos(), topPad, short ? RAIL * (el.width / Math.max(1, el.clientWidth)) : 0);
      drawMansion(ctx, m, backdrop, view, { hat: cur.hat, now: (now - started) / 1000 });
    };
    raf = requestAnimationFrame(frame);

    const press = (d: Dir) => {
      if (props.current.paused) return;
      m.press(d);
    };
    const onKey = (e: KeyboardEvent) => {
      const d = KEYS[e.code];
      if (!d || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      press(d);
    };
    let from: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => {
      from = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const swipe = (e: PointerEvent) => {
      if (!from || from.id !== e.pointerId) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
      from = null;
      press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    };
    const up = () => {
      from = null;
    };
    window.addEventListener('keydown', onKey);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', swipe);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', swipe);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    // A new mansion is a new canvas loop; everything else is read through `props`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.mansion]);

  return <canvas ref={canvas} className="kk-canvas" aria-label="The mansion. Swipe, drag or use the arrow keys to slide the cat." />;
}
