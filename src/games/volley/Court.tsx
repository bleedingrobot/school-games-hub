/**
 * The court (docs/VOLLEY-PLAN.md): draws the match on one full-window canvas from the page's guess of now (predict.ts), and turns
 * keys and thumbs into moves. Drawn in its own loop, never from React state: the few words round it (score, stars) are Hud, which
 * changes only when they do.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BEACHES, BIG_SIZE, HEARTS, type Look } from '../../../shared/volley/config';
import type { VolleyMove, VolleyView } from '../../../shared/volley/duo';
import { BODY_R, FLOOR, JUMP, LEFT, RIGHT, W, landing, sizeOf, windOf, type World } from '../../../shared/volley/engine';
import { drawAir, drawBall, drawBeach, drawBlob, drawHighBall, drawLanding, drawNet, drawShadow, type Mood, type Stage } from './draw';
import { Guess } from './predict';
import { SOUNDS } from './sounds';

const KEYS: Record<string, number> = { ArrowLeft: LEFT, KeyA: LEFT, ArrowRight: RIGHT, KeyD: RIGHT, ArrowUp: JUMP, KeyW: JUMP, Space: JUMP };
const now = () => performance.now() / 1000;
/** What I hold is said again this often, so the room and the page keep the same time (seconds). */
const AGAIN = 0.15;

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  left: number;
  r: number;
  col: string;
  fall: number;
}

export interface CourtProps {
  guess: Guess;
  /** The newest picture, for the words round the court. */
  hud: VolleyView | null;
  looks: [Look, Look];
  names: [string, string];
  /** Points to win, or 0 for King of the Beach. */
  to: number;
  /** Moves count now (a round is being played and no question is open). */
  live: boolean;
  send: (move: VolleyMove) => void;
  soundOn: boolean;
  /** Little lines for a first match. */
  coach: boolean;
  /** Which finish to act out: 1 I won, -1 I lost, 0 not over. */
  finish: -1 | 0 | 1;
}

export function Court({ guess, hud, looks, names, to, live, send, soundOn, coach, finish }: CourtProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const props = useRef({ looks, live, send, soundOn, finish });
  props.current = { looks, live, send, soundOn, finish };
  const held = useRef({ keys: 0, pads: 0 });
  const [thumbs, setThumbs] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const [down, setDown] = useState(0);

  const move = useCallback((power?: 1 | 2) => {
    const p = props.current;
    const bits = p.live ? held.current.keys | held.current.pads : 0;
    if (!power && bits === guess.bits) return;
    p.send(guess.press(bits, now(), power));
  }, [guess]);
  const power = useCallback((n: 1 | 2) => {
    const v = guess.view;
    if (!props.current.live || !v || v.stars[0] < 1 || v.q || (n === 1 ? v.a[0][6] : v.a[0][5] > 0)) return;
    if (n === 2 && props.current.soundOn) SOUNDS.big();
    move(n);
  }, [guess, move]);

  // Let go of everything when moves stop counting (a question opened), and hold again after it.
  useEffect(() => move(), [live, move]);

  useEffect(() => {
    const key = (on: boolean) => (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !props.current.live) {
        if (!on) held.current.keys &= ~(KEYS[e.code] ?? 0);
        return;
      }
      if (on && !e.repeat && (e.code === 'Digit1' || e.code === 'ArrowDown' || e.code === 'KeyS')) return power(1);
      if (on && !e.repeat && e.code === 'Digit2') return power(2);
      const bit = KEYS[e.code];
      if (!bit) return;
      e.preventDefault();
      held.current.keys = on ? held.current.keys | bit : held.current.keys & ~bit;
      move();
    };
    const press = key(true);
    const lift = key(false);
    const letGo = () => {
      held.current = { keys: 0, pads: 0 };
      setDown(0);
      move();
    };
    const touched = (e: PointerEvent) => e.pointerType === 'touch' && setThumbs(true);
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', lift);
    window.addEventListener('blur', letGo);
    window.addEventListener('pointerdown', touched);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', lift);
      window.removeEventListener('blur', letGo);
      window.removeEventListener('pointerdown', touched);
    };
  }, [move, power]);

  // Each thumb holds the button it is over, and can slide from one arrow to the other.
  const fingers = useRef(new Map<number, number>());
  const pads = (e: React.PointerEvent, on: boolean) => {
    e.preventDefault();
    if (on) {
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-hold]');
      const bit = b ? Number(b.dataset.hold) : 0;
      if (e.type === 'pointermove' && (!fingers.current.has(e.pointerId) || fingers.current.get(e.pointerId) === JUMP)) return;
      fingers.current.set(e.pointerId, bit);
    } else fingers.current.delete(e.pointerId);
    const bits = [...fingers.current.values()].reduce((a, b) => a | b, 0);
    held.current.pads = bits;
    setDown(bits);
    move();
  };

  useEffect(() => {
    const el = canvas.current as HTMLCanvasElement;
    const c = el.getContext('2d') as CanvasRenderingContext2D;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = document.createElement('canvas');
    let stage: Stage = { width: 0, height: 0, scale: 1, ox: 0, oy: 0 };
    let kept = '';
    let raf = 0;
    let last = now();
    let said = 0;
    const bits: Bit[] = [];
    const trail: { x: number; y: number }[] = [];
    let turn = 0;
    const squash = [0, 0];
    const wasUp = [false, false];
    const seen = { n: -1, hits: 0, phase: '', winner: -1 };

    const measure = () => {
      const box = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(320, Math.round(box.width * dpr));
      const height = Math.max(200, Math.round(box.height * dpr));
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      const scale = Math.min(width / W, height / 712);
      const spare = height - 712 * scale;
      // Tall screens: some of the spare goes under the sand, where the thumbs are.
      const under = Math.min(spare, Math.max(spare * 0.3, Math.min(190 * dpr, spare)));
      stage = { width, height, scale, ox: (width - W * scale) / 2, oy: height - under - 736 * scale };
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    measure();

    const burst = (x: number, y: number, n: number, col: string, speed: number, fall: number, up = 0) => {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random();
        const v = speed * (0.4 + Math.random() * 0.6);
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, left: 0.35 + Math.random() * 0.4, r: 2.5 + Math.random() * 3.5, col, fall });
      }
    };

    const listen = (w: World) => {
      const p = props.current;
      const on = p.soundOn;
      if (w.n !== seen.n) {
        seen.n = w.n;
        seen.hits = 0;
        trail.length = 0;
      }
      if (w.hits > seen.hits) {
        seen.hits = w.hits;
        const speed = Math.hypot(w.ball.vx, w.ball.vy);
        if (w.fire) {
          burst(w.ball.x, w.ball.y, 26, '#ffb627', 420, 200);
          if (on) SOUNDS.smash();
        } else {
          burst(w.ball.x, w.ball.y, 8, '#ffffff', 230, 300);
          if (on) SOUNDS.bump(speed);
        }
      }
      if (w.phase !== seen.phase) {
        if (w.phase === 'point' && seen.phase === 'rally' && !w.fault) {
          burst(w.ball.x, FLOOR - 4, 22, '#f0cf92', 300, 900, 120);
          if (on) SOUNDS.land();
        }
        seen.phase = w.phase;
      }
      w.blobs.forEach((b, i) => {
        const up = b.y < FLOOR - BODY_R * sizeOf(b) - 3;
        if (up && !wasUp[i]) {
          squash[i] = -0.8;
          if (on && i === 0) SOUNDS.jump();
        }
        if (!up && wasUp[i]) {
          squash[i] = 0.9;
          burst(b.x, FLOOR - 2, 6, '#f0cf92', 150, 700, 60);
        }
        wasUp[i] = up;
      });
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const at = now();
      const dt = Math.min(0.1, at - last);
      last = at;
      const p = props.current;
      if (p.live && at - said > AGAIN) {
        said = at;
        p.send(guess.press(guess.bits, at));
      }
      const w = guess.now(at);
      const beach = w?.beach ?? 0;
      const key = `${stage.width}:${stage.height}:${beach}`;
      // The still beach is painted once and kept; asked again for a while, in case its painting is still loading.
      if (key !== kept || (at % 2 < dt && at < 60)) {
        kept = key;
        still.width = stage.width;
        still.height = stage.height;
        drawBeach(still.getContext('2d') as CanvasRenderingContext2D, stage, beach);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(still, 0, 0);
      c.setTransform(stage.scale, 0, 0, stage.scale, stage.ox, stage.oy);
      const wind = w ? windOf(w) : 0;
      drawAir(c, stage, beach, calm ? 0 : at, wind);
      if (!w) return;
      listen(w);

      const R = BEACHES[beach].ball;
      const ball = w.ball;
      const top = -stage.oy / stage.scale;
      const by = w.phase === 'ready' && !calm ? ball.y + Math.sin(at * 5) * 7 : ball.y;
      drawShadow(c, ball.x, by, R);
      for (const b of w.blobs) drawShadow(c, b.x, b.y, BODY_R * sizeOf(b));
      if (w.phase === 'rally' || w.phase === 'ready') {
        const down = landing(w, FLOOR - R);
        drawLanding(c, down.x, R + 8, Math.min(1, down.t), down.x < W / 2);
      }
      drawNet(c);

      if (w.phase === 'rally') {
        trail.push({ x: ball.x, y: ball.y });
        if (trail.length > (w.fire ? 16 : 9)) trail.splice(0, trail.length - (w.fire ? 16 : 9));
      } else trail.length = 0;
      trail.forEach((t, i) => {
        const k = (i + 1) / trail.length;
        c.globalAlpha = k * (w.fire ? 0.6 : 0.22);
        c.fillStyle = w.fire ? (i % 2 ? '#ff7a1a' : '#ffd43d') : '#fff';
        c.beginPath();
        c.arc(t.x, t.y, R * (0.25 + k * 0.7), 0, Math.PI * 2);
        c.fill();
      });
      c.globalAlpha = 1;

      const over = p.finish;
      w.blobs.forEach((b, i) => {
        squash[i] *= Math.exp(-dt * 7);
        const face = i === 0 ? 1 : -1;
        const won = over ? (over === 1) === (i === 0) : w.phase === 'point' && w.won === i;
        const lost = over ? !won : w.phase === 'point' && w.won !== i;
        const near = Math.hypot(ball.x - b.x, ball.y - b.y) < 190;
        const mood: Mood = won ? 'cheer' : lost ? 'sad' : near && w.phase === 'rally' ? 'wow' : 'happy';
        const dx = (ball.x - b.x) * face;
        const dy = ball.y - b.y + 54;
        const far = Math.hypot(dx, dy) || 1;
        const hop = over && won && !calm ? Math.abs(Math.sin(at * 6)) * 46 : 0;
        drawBlob(c, { ...b, y: b.y - hop }, p.looks[i], face, {
          squash: Math.max(-0.7, Math.min(0.9, squash[i])) + (calm || b.vx || b.vy ? 0 : Math.sin(at * 3 + i) * 0.03), mood,
          run: Math.max(-3, Math.min(3, b.vx / 150)) * face, blink: (at + i * 1.7) % 3.6 < 0.12, glow: b.smash ? 0.75 + Math.sin(at * 9) * 0.25 : 0,
          see: [(dx / far) * 3, (dy / far) * 3],
        });
      });

      turn += (ball.vx / (R * 1.6)) * dt;
      if (w.phase !== 'rest') {
        c.save();
        c.translate(ball.x, by);
        c.rotate(turn);
        const mine = p.looks[0].b;
        drawBall(c, mine, R);
        c.restore();
        if (by < top - R) drawHighBall(c, Math.max(40, Math.min(W - 40, ball.x)), top + (stage.height > stage.width ? 40 : 74), mine);
      }

      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.left -= dt;
        if (b.left <= 0) {
          bits.splice(i, 1);
          continue;
        }
        b.vy += b.fall * dt;
        b.x += b.vx * dt;
        b.y = Math.min(FLOOR + 6, b.y + b.vy * dt);
        c.globalAlpha = Math.min(1, b.left * 3);
        c.fillStyle = b.col;
        c.beginPath();
        c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, [guess]);

  // The score's own sounds follow the room, not the guess.
  const points = hud ? hud.s[0] * 100 + hud.s[1] : 0;
  const wasPoints = useRef(0);
  useEffect(() => {
    if (hud && points > wasPoints.current && soundOn) SOUNDS[hud.p[0] === 0 ? 'mine' : 'theirs']();
    wasPoints.current = points;
  }, [points, hud, soundOn]);

  const [server, , touches, lastTouch, hits, , beach] = hud?.w ?? [0, 0, 0, -1, 0, 0, 0];
  const mineStars = hud?.stars[0] ?? 0;
  const big = (hud?.a[0][5] ?? 0) > 0;
  const armed = hud?.a[0][6] === 1;
  const banner = !hud || finish ? '' : hud.ph === 'point' ? (hud.p[1] ? (hud.p[0] === 0 ? 'Their fourth touch! Your point' : 'Fourth touch! Their point') : hud.p[0] === 0 ? 'Your point!' : 'Their point') : hud.ph === 'ready' ? (server === 0 ? 'Your serve' : `${names[1]} serves`) : '';
  const tip = !coach || !hud || finish ? '' : hud.ph === 'ready' && server === 0 ? 'Get under the ring!' : hud.ph !== 'rally' ? '' : lastTouch === 0 && touches >= 2 ? 'Now send it over the net!' : hits === 0 && server === 0 ? 'Jump into the ball!' : 'Stay under the ring, and jump to hit hard';
  return (
    <div className="vol-court" onPointerDown={thumbs ? undefined : () => (document.activeElement as HTMLElement | null)?.blur?.()}>
      <canvas ref={canvas} className="vol-canvas" aria-label={hud ? `Beach volleyball. You ${hud.s[0]}, ${names[1]} ${hud.s[1]}` : 'Beach volleyball'} role="img" />
      {hud && (
        <div className="vol-score">
          <span className={`vol-score__side${server === 0 ? ' vol-score__side--serve' : ''}`}><small>{names[0]}</small><b data-testid="mine">{hud.s[0]}</b></span>
          <span className="vol-score__mid">
            {to ? <small>First to {to}</small> : <span role="img" aria-label={`${HEARTS - hud.s[1]} hearts left`}>{'❤️'.repeat(Math.max(0, HEARTS - hud.s[1]))}{'🤍'.repeat(Math.min(HEARTS, hud.s[1]))}</span>}
            <span className="vol-dots" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={hud.ph === 'rally' && touches >= n ? `vol-dots__on vol-dots__on--${lastTouch === 0 ? 'me' : 'them'}` : ''} />)}</span>
          </span>
          <span className={`vol-score__side vol-score__side--them${server === 1 ? ' vol-score__side--serve' : ''}`}><small>{names[1]}</small><b data-testid="theirs">{to ? hud.s[1] : '👑'}</b></span>
        </div>
      )}
      {banner && <p className={`vol-banner${hud?.ph === 'point' ? (hud.p[0] === 0 ? ' vol-banner--mine' : ' vol-banner--theirs') : ''}`} role="status">{banner}{hud?.ph === 'ready' && BEACHES[beach].wind > 0 ? ' · mind the wind' : ''}</p>}
      {tip && <p className="vol-tip">{tip}</p>}
      {hud && !finish && (
        <div className={`vol-powers${thumbs ? ' vol-powers--thumbs' : ''}`}>
          <span className="vol-stars" role="status" aria-label={`${mineStars} stars`}>{mineStars ? '⭐'.repeat(mineStars) : 'No stars'}</span>
          <button type="button" className={`vol-power${armed ? ' vol-power--on' : ''}`} disabled={!live || mineStars < 1 || armed || !!hud.q} onPointerDown={(e) => { e.preventDefault(); power(1); }} onClick={(e) => e.detail === 0 && power(1)}>
            <span aria-hidden="true">🔥</span> {armed ? 'Ready!' : 'Super Smash'}{!thumbs && <kbd>1</kbd>}
          </button>
          <button type="button" className={`vol-power${big ? ' vol-power--on' : ''}`} disabled={!live || mineStars < 1 || big || !!hud.q} onPointerDown={(e) => { e.preventDefault(); power(2); }} onClick={(e) => e.detail === 0 && power(2)}>
            <span aria-hidden="true">🫧</span> {big ? `${BIG_SIZE}× big!` : 'Big Blob'}{!thumbs && <kbd>2</kbd>}
          </button>
        </div>
      )}
      {thumbs && !finish && (
        <div className="vol-pads" onPointerDown={(e) => pads(e, true)} onPointerMove={(e) => pads(e, true)} onPointerUp={(e) => pads(e, false)} onPointerCancel={(e) => pads(e, false)} onContextMenu={(e) => e.preventDefault()}>
          <span>
            <button type="button" data-hold={LEFT} className={down & LEFT ? 'vol-pads__down' : ''} aria-label="Left">◀</button>
            <button type="button" data-hold={RIGHT} className={down & RIGHT ? 'vol-pads__down' : ''} aria-label="Right">▶</button>
          </span>
          <button type="button" data-hold={JUMP} className={`vol-pads__jump${down & JUMP ? ' vol-pads__down' : ''}`} aria-label="Jump">▲</button>
        </div>
      )}
    </div>
  );
}
