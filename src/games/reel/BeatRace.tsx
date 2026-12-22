/**
 * One beat race on the beach (docs/plans/reel-crab-team/PLAN.md). The rules' race (shared/reel/beat.ts) runs here step by step;
 * every tap is kept with its time and sent off at the end, where the server plays the same race again. Shells slide along the
 * two claw rows to the rings: tap that claw as a shell reaches its ring. Snack and Splash throw a treat won by a run of hits.
 */
import { useEffect, useRef, useState } from 'react';
import { DT } from '../../../shared/reel/config';
import { CUPS, MAX_TOKENS, RACES_A_CUP, STREAK_TOKEN, halfBeatMs, leadMs, newRace, standings, stepRace, tapsUpTo, botTaps, type RaceState, type Tap, type TapKey } from '../../../shared/reel/beat';
import type { FishId } from '../../../shared/reel/fish';
import type { HatId, OpenRace } from '../../../shared/reel/team';
import { useSound } from '../../sound';
import { useMusic, type Track } from '../classlive/music';
import { artUrl, fishArt, picture, preload } from './art';
import { BeatSong, clack } from './beatSong';
import { hatArt, hatSpot } from './crabArt';
import { playSlice } from './sounds';

const STEP_MS = 1000 * DT;
const KEYS: Record<string, TapKey> = {
  ArrowLeft: 'L', a: 'L', A: 'L', f: 'L', F: 'L', ArrowRight: 'R', d: 'R', D: 'R', j: 'R', J: 'R', ArrowUp: 'S', w: 'S', W: 'S', ArrowDown: 'W', s: 'W', S: 'W',
};
const PLACE = ['1st', '2nd', '3rd', '4th'];
const LEFT = '#3aa0ff';
const RIGHT = '#ff8a3a';

interface Bit { x: number; y: number; vx: number; vy: number; life: number; colour: string; size: number }

export function BeatRace({ open, name, hat, race, watch = false, onDone, onQuit }: {
  open: OpenRace;
  name: string;
  hat: HatId | '';
  /** Which race of the cup (0 to 2). */
  race: number;
  /** Preview only: the rules' bot does the tapping. */
  watch?: boolean;
  onDone: (taps: Tap[]) => void;
  onQuit: () => void;
}) {
  const { soundOn } = useSound();
  // The race has its own band: a track with no file keeps the bay's music quiet meanwhile.
  useMusic('game-reel-race-quiet' as Track, true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState({ tokens: 0, streak: 0, place: 0, over: false });
  const [down, setDown] = useState<{ L: boolean; R: boolean }>({ L: false, R: false });
  const press = useRef<(key: TapKey, stamp?: number) => void>(() => undefined);
  const controls = useRef<{ hold(): void; resume(): void }>({ hold: () => undefined, resume: () => undefined });
  const live = useRef({ soundOn, onDone, paused });
  live.current = { soundOn, onDone, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !box || !ctx) return;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s: RaceState = newRace(open);
    preload(['race-beach', 'race-track', 'race-snack', 'race-splash', hatArt(hat), ...s.runners.map((r) => fishArt(r.crab))]);
    const taps: Tap[] = [];
    let fed = 0;
    let w = 1;
    let h = 1;
    let dpr = 1;
    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(box);

    let song = new BeatSong(open.cup, s.notes);
    /** The race clock: `base` is when 0 was, moved on by every pause. */
    let base = performance.now() + 350;
    let heldAt: number | null = null;
    let ended = 0;
    let sent = false;
    const bits: Bit[] = [];
    let word: { text: string; colour: string; at: number } | null = null;
    const pops: { key: 'L' | 'R'; at: number; good: boolean }[] = [];
    let cam = 0;
    let last = performance.now();
    if (watch) taps.push(...botTaps(open, 0.95, 60, true));

    const now = (stamp?: number): number => (heldAt ?? stamp ?? performance.now()) - base;
    const burst = (x: number, y: number, colour: string, n: number, up = 160) => {
      if (still) return;
      for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 240, vy: -Math.random() * up, life: 0.5 + Math.random() * 0.4, colour, size: 2 + Math.random() * 4 });
    };
    press.current = (key, stamp) => {
      if (heldAt !== null || s.over || watch) return;
      // Never before a step that has already run, so the server plays exactly this race again.
      const ms = Math.max(Math.round(now(stamp)), Math.ceil(s.steps * STEP_MS));
      if (ms < 0) return;
      const prev = taps[taps.length - 1];
      taps.push({ ms: prev ? Math.max(prev.ms, ms) : ms, key });
    };

    // ---------------------------------------------------------------- drawing
    const layout = () => {
      const tall = h > w;
      const rows = Math.max(h < 330 ? 78 : 96, Math.min(150, h * 0.2));
      const strip = { y: h - rows, h: rows };
      const top = h < 330 ? 40 : h * (tall ? 0.27 : 0.31);
      const lane = (strip.y - top - 6) / 4;
      const metre = w / (tall ? 9.5 : Math.max(12, Math.min(18, w / 75)));
      return { tall, strip, top, lane, metre, ring: Math.max(70, w * (tall ? 0.2 : 0.24)) };
    };
    /** The beach, tiled with every other copy flipped so the joins never show; the sea drifts slower than the sand. */
    const beach = (L: ReturnType<typeof layout>) => {
      ctx.fillStyle = '#ecd09a';
      ctx.fillRect(0, 0, w, h);
      const img = picture('race-beach');
      if (!img) {
        const g = ctx.createLinearGradient(0, 0, 0, L.top);
        g.addColorStop(0, '#8fe0f5');
        g.addColorStop(0.45, '#35b8d8');
        g.addColorStop(0.9, '#8fe3ea');
        g.addColorStop(1, '#fff7e0');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, L.top);
      } else {
        const split = 0.3;
        const slices: [number, number, number, number, number][] = [[0, split, 0, L.top, 0.25], [split, 1, L.top, h, 1]];
        for (const [a, b, y0, y1, speed] of slices) {
          const sh = img.naturalHeight * (b - a);
          const tw = Math.max(w * 0.7, ((y1 - y0) / sh) * img.naturalWidth);
          const off = cam * L.metre * speed;
          for (let k = Math.floor(off / tw); k * tw - off < w; k++) {
            ctx.save();
            ctx.translate(k * tw - off + (k % 2 ? tw : 0), 0);
            if (k % 2) ctx.scale(-1, 1);
            ctx.drawImage(img, 0, img.naturalHeight * a, img.naturalWidth, sh, 0, y0, tw + 1, y1 - y0 + 1);
            ctx.restore();
          }
        }
      }
      // Lanes: lines of little dents in the sand, and a flag every 10 m.
      const x0 = Math.floor(cam) - 1;
      for (let l = 0; l <= 4; l++) {
        const y = L.top + l * L.lane;
        ctx.fillStyle = 'rgba(140, 95, 45, 0.45)';
        for (let m = x0; (m - cam) * L.metre < w + L.metre; m += 0.5) {
          ctx.beginPath();
          ctx.ellipse((m - cam) * L.metre, y, 5, 2.2, 0, 0, 7);
          ctx.fill();
        }
      }
      for (const [at, colour] of [[1.2, '#fff'], [s.length + 1.2, '#222']] as const) {
        const x = (at - cam) * L.metre;
        if (x < -60 || x > w + 60) continue;
        const sq = L.lane / 4;
        for (let r = 0; r < 16; r++) for (let c = 0; c < 2; c++) {
          ctx.fillStyle = (r + c) % 2 ? '#fff' : colour;
          ctx.fillRect(x + c * sq * 0.8, L.top + r * sq, sq * 0.8, sq);
        }
      }
    };
    const crab = (id: FishId, x: number, y: number, size: number, tilt: number, squash: number, theHat: HatId | '') => {
      const img = picture(fishArt(id));
      const ratio = img ? img.naturalHeight / img.naturalWidth : 0.65;
      const hh = size * ratio;
      ctx.save();
      ctx.fillStyle = 'rgba(90, 55, 20, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + hh * 0.45, size * 0.42, hh * 0.12, 0, 0, 7);
      ctx.fill();
      ctx.translate(x, y + hh * 0.45);
      ctx.rotate(tilt);
      ctx.scale(2 - squash, squash);
      if (img) ctx.drawImage(img, -size / 2, -hh * 0.95, size, hh);
      else {
        ctx.font = `${Math.round(size * 0.6)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🦀', 0, -hh * 0.45);
      }
      const pic = theHat ? picture(hatArt(theHat)) : null;
      if (pic) {
        const [hx, hy, hw] = hatSpot(id);
        const pw = size * hw;
        const ph = (pw * pic.naturalHeight) / pic.naturalWidth;
        ctx.drawImage(pic, -size / 2 + size * hx - pw / 2, -hh * 0.95 + hh * hy - ph * 0.9, pw, ph);
      }
      ctx.restore();
    };
    const label = (text: string, x: number, y: number, size: number, colour = '#fff', align: CanvasTextAlign = 'center') => {
      ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(3, size * 0.22);
      ctx.strokeStyle = 'rgba(30, 20, 40, 0.85)';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = colour;
      ctx.fillText(text, x, y);
    };
    /** Which lane each crab runs in: the pupil is always third from the back of the beach. */
    const LANE = [2, 0, 1, 3];
    const draw = (ms: number, dt: number) => {
      const L = layout();
      const you = s.runners[0];
      const half = halfBeatMs(open.cup);
      // Between steps the crabs glide on, so 30 steps a second look smooth.
      const ahead = s.over ? 0 : Math.max(0, Math.min(STEP_MS, ms - s.steps * STEP_MS)) / 1000;
      const seat = L.tall ? 0.34 : 0.36;
      const want = Math.max(-1.2, Math.min(you.x + you.v * ahead - (w * seat) / L.metre, s.length + 4 - w / L.metre));
      cam += (want - cam) * Math.min(1, dt * 12);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      beach(L);
      const size = Math.min(L.lane * 1.45, L.metre * 2.2);
      const beat = ((ms / (half * 2)) % 1 + 1) % 1;
      const order = [1, 2, 0, 3];
      for (const i of order) {
        const r = s.runners[i];
        const x = (r.x + r.v * ahead - cam) * L.metre;
        const y = L.top + (LANE[i] + 0.5) * L.lane;
        if (i === 0) {
          ctx.fillStyle = 'rgba(255, 244, 190, 0.34)';
          ctx.fillRect(0, L.top + LANE[0] * L.lane + 3, w, L.lane - 6);
        }
        if (x < -size * 0.4 || x > w + size * 0.4) {
          const side = x < 0 ? 0 : 1;
          label(side ? `${r.who} ▶` : `◀ ${r.who}`, side ? w - 10 : 10, y, Math.min(16, L.lane * 0.32), '#ffe9a8', side ? 'right' : 'left');
          continue;
        }
        const run = Math.min(1, r.v / 4);
        const phase = beat * Math.PI * 2 + i * 1.7;
        const tilt = still ? 0 : r.trip > 0 ? Math.sin(ms / 40) * 0.22 : Math.sin(phase) * 0.09 * run;
        const squash = still ? 1 : 1 + Math.sin(phase * 2) * 0.05 * (0.4 + run);
        const lift = still ? 0 : Math.abs(Math.sin(phase)) * 6 * run;
        if (r.snack > 0) {
          for (let k = 3; k > 0; k--) {
            ctx.globalAlpha = 0.16 * (4 - k);
            crab(r.crab, x - k * size * 0.22, y, size, tilt, squash, '');
          }
          ctx.globalAlpha = 1;
        }
        crab(r.crab, x, y - lift, size, tilt, squash, i === 0 ? hat : '');
        if (run > 0.5 && !still && Math.random() < 0.25) bits.push({ x: x - size * 0.35, y: y + size * 0.25, vx: -40, vy: -20, life: 0.35, colour: 'rgba(190,140,80,0.7)', size: 4 });
        if (r.splash > 0) {
          const pic = picture('race-splash');
          if (pic) ctx.drawImage(pic, x - size * 0.3, y - size * 0.75 - lift, size * 0.55, size * 0.55);
          label('Splash!', x, y - size * 0.62, 15, '#9be8ff');
        }
        label(i === 0 ? name : r.who, x, y - size * 0.46 - lift - (i === 0 && hat ? size * 0.16 : 0), Math.max(12, Math.min(17, L.lane * 0.26)), i === 0 ? '#ffe04a' : '#fff');
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.life -= dt;
        if (b.life <= 0) { bits.splice(i, 1); continue; }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 420 * dt;
        ctx.globalAlpha = Math.min(1, b.life * 3);
        ctx.fillStyle = b.colour;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // How far along everyone is.
      const bar = h < 330 ? { x: w * 0.45, w: w * 0.38, y: 22 } : { x: w * 0.18, w: w * 0.64, y: L.tall ? 74 : 26 };
      ctx.fillStyle = 'rgba(6, 44, 74, 0.75)';
      ctx.beginPath();
      ctx.roundRect?.(bar.x - 14, bar.y - 9, bar.w + 28, 18, 9);
      ctx.fill();
      for (const i of [1, 2, 3, 0]) {
        const r = s.runners[i];
        const x = bar.x + bar.w * Math.min(1, r.x / s.length);
        const pic = picture(fishArt(r.crab));
        const k = i === 0 ? 34 : 24;
        if (i === 0) {
          ctx.fillStyle = '#ffe04a';
          ctx.beginPath();
          ctx.arc(x, bar.y, 15, 0, 7);
          ctx.fill();
        }
        if (pic) ctx.drawImage(pic, x - k / 2, bar.y - k * 0.34, k, (k * pic.naturalHeight) / pic.naturalWidth);
      }
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏁', bar.x + bar.w + 4, bar.y);

      // The two claw rows.
      const { strip } = L;
      ctx.fillStyle = 'rgba(8, 34, 62, 0.88)';
      ctx.fillRect(0, strip.y, w, strip.h);
      const rowH = strip.h / 2;
      const speed = Math.min(0.42, Math.max(0.2, w / 4200)) * (open.cup >= 3 ? 1.12 : 1);
      const rad = Math.min(rowH * 0.4, 28);
      for (const key of ['L', 'R'] as const) {
        const y = strip.y + rowH * (key === 'L' ? 0.5 : 1.5);
        const colour = key === 'L' ? LEFT : RIGHT;
        ctx.fillStyle = key === 'L' ? 'rgba(58,160,255,0.16)' : 'rgba(255,138,58,0.16)';
        ctx.fillRect(0, y - rowH / 2 + 2, w, rowH - 4);
        const pop = pops.find((p) => p.key === key && ms - p.at < 180);
        const beatPulse = still ? 0 : Math.max(0, 1 - beat * 3) * 3;
        ctx.lineWidth = 5;
        ctx.strokeStyle = pop ? (pop.good ? '#fff6a0' : '#ff5a5a') : '#fff';
        ctx.beginPath();
        ctx.arc(L.ring, y, rad + 5 + beatPulse + (pop ? 4 : 0), 0, 7);
        ctx.stroke();
        if (L.ring - rad > 74) label(key === 'L' ? 'Left' : 'Right', 8, y, Math.min(17, rowH * 0.34), colour, 'left');
      }
      const from = Math.max(0, s.next - 6);
      for (let i = from; i < s.notes.length; i++) {
        const n = s.notes[i];
        const x = L.ring + (n.ms - ms) * speed;
        if (x > w + rad) break;
        const mark = s.marks[i];
        if (mark === 'perfect' || mark === 'good') continue;
        const y = strip.y + rowH * (n.key === 'L' ? 0.5 : 1.5);
        if (n.both && n.key === 'L' && !mark) {
          ctx.strokeStyle = '#ffe04a';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
        ctx.globalAlpha = mark ? 0.3 : 1;
        ctx.fillStyle = n.key === 'L' ? LEFT : RIGHT;
        ctx.strokeStyle = n.both ? '#ffe04a' : '#fff';
        ctx.lineWidth = 3.5;
        // Left is a round shell, right is a diamond one: never told apart by colour alone.
        ctx.beginPath();
        if (n.key === 'L') ctx.arc(x, y, rad, 0, 7);
        else {
          ctx.moveTo(x, y - rad * 1.12);
          ctx.lineTo(x + rad * 1.12, y);
          ctx.lineTo(x, y + rad * 1.12);
          ctx.lineTo(x - rad * 1.12, y);
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = `900 ${Math.round(rad * 0.95)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.key === 'L' ? '◀' : '▶', x, y + 1);
        ctx.globalAlpha = 1;
      }
      if (word && ms - word.at < 600) {
        const k = (ms - word.at) / 600;
        ctx.globalAlpha = 1 - k * k;
        label(word.text, Math.max(L.ring, 80), strip.y - 18 - (still ? 0 : k * 22), 26, word.colour);
        ctx.globalAlpha = 1;
      }
      const count = Math.ceil((leadMs(open.cup) - ms) / (half * 2));
      if (count >= 0 && ms < leadMs(open.cup) + half * 2) label(count > 0 ? String(Math.min(4, count)) : 'Go!', w / 2, L.top * 0.62, Math.min(110, h * 0.17), '#ffe04a');
    };

    // ---------------------------------------------------------------- each frame
    const sound = (n: Parameters<typeof playSlice>[0], vol: number) => { if (live.current.soundOn) playSlice(n, { vol }); };
    const happened = (ms: number) => {
      const L = layout();
      for (const e of s.events) {
        if (e.what === 'perfect' || e.what === 'good') {
          word = { text: e.what === 'perfect' ? (s.streak >= 5 ? `Perfect! ${s.streak}` : 'Perfect!') : s.streak >= 5 ? `Good! ${s.streak}` : 'Good!', colour: e.what === 'perfect' ? '#ffe04a' : '#b6ffb0', at: ms };
          pops.unshift({ key: e.key, at: ms, good: true });
          burst(L.ring, L.strip.y + (L.strip.h / 2) * (e.key === 'L' ? 0.5 : 1.5), e.what === 'perfect' ? '#ffe04a' : '#ffffff', e.what === 'perfect' ? 10 : 5);
          if (live.current.soundOn) clack(e.key === 'R', true);
        } else if (e.what === 'miss' || e.what === 'stray') {
          word = { text: e.what === 'miss' ? 'Missed!' : 'Too soon!', colour: '#ffb0a0', at: ms };
          pops.unshift({ key: e.key, at: ms, good: false });
          if (live.current.soundOn && e.what === 'stray') clack(false, false);
        } else if (e.what === 'token') {
          word = { text: 'You won a treat!', colour: '#ffb8f0', at: ms };
          sound('coins', 0.35);
        } else if (e.what === 'snack') {
          word = { text: 'Yum! Zoom!', colour: '#ffe04a', at: ms };
          sound('rod-swish', 0.8);
        } else if (e.what === 'splash') {
          word = { text: `Splashed ${e.who}!`, colour: '#9be8ff', at: ms };
          sound('splash', 0.7);
        } else if (e.what === 'finish') sound('big-splash', 0.5);
      }
      pops.length = Math.min(pops.length, 6);
    };
    let shown = '';
    let raf = 0;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (heldAt !== null) { draw(now(), 0); return; }
      const ms = performance.now() - base;
      song.play(ms);
      let guard = 0;
      while (!s.over && (s.steps + 1) * STEP_MS <= ms && guard++ < 90) {
        const to = tapsUpTo(taps, fed, s.steps + 1);
        stepRace(s, taps.slice(fed, to));
        fed = to;
        happened(ms);
      }
      if (s.over) {
        // The crabs run on over the line while the crowd cheers.
        for (const r of s.runners) if (r.x < s.length + 3.4 - LANE[s.runners.indexOf(r)] * 0.3) { r.v = CUPS[open.cup].pace; r.x += r.v * dt; }
        if (!ended) {
          ended = ms;
          const place = standings(s).findIndex((r) => r.who === 'you');
          word = null;
          setHud((o) => ({ ...o, over: true, place }));
          if (place === 0) for (let i = 0; i < 5; i++) burst(w * (0.2 + i * 0.15), h * 0.4, ['#ffe04a', '#ff6a4a', '#8fe6ff', '#b6ffb0', '#ffb8f0'][i], 16, 420);
        }
        if (!sent && ms - ended > 1900) {
          sent = true;
          song.stop();
          // Taps after the line are never read.
          live.current.onDone(taps.filter((x) => x.ms < s.steps * STEP_MS));
        }
      } else {
        const place = standings(s).findIndex((r) => r.who === 'you');
        const key = `${s.tokens}|${s.streak}|${place}`;
        if (key !== shown) {
          shown = key;
          setHud({ tokens: s.tokens, streak: s.streak, place, over: false });
        }
      }
      draw(ms, dt);
    };
    raf = requestAnimationFrame(frame);

    const hold = () => {
      if (heldAt !== null || s.over) return;
      heldAt = performance.now();
      song.stop();
      setPaused(true);
    };
    /** Back in with a short breath: the clock steps back to give a bar's warning, but no step is ever run twice. */
    const resume = () => {
      if (heldAt === null) return;
      base += performance.now() - heldAt + 900;
      heldAt = null;
      song = new BeatSong(open.cup, s.notes);
      setPaused(false);
    };
    const away = () => { if (document.hidden) hold(); };
    document.addEventListener('visibilitychange', away);
    window.addEventListener('blur', hold);
    controls.current = { hold, resume };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (heldAt === null) hold(); else resume();
        return;
      }
      if (heldAt !== null) return;
      const key = KEYS[e.key];
      if (!key || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      press.current(key, e.timeStamp);
      if (key === 'L' || key === 'R') setDown((d) => ({ ...d, [key]: true }));
    };
    const offKey = (e: KeyboardEvent) => {
      const key = KEYS[e.key];
      if (key === 'L' || key === 'R') setDown((d) => ({ ...d, [key]: false }));
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', offKey, true);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      song.stop();
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('blur', hold);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', offKey, true);
    };
    // One race for the life of the screen (the parent gives it the race's seed as its key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const claw = (key: 'L' | 'R') => (
    <button
      type="button" className={`crb-claw crb-claw--${key}`} data-down={down[key]} aria-label={key === 'L' ? 'Left claw' : 'Right claw'}
      onPointerDown={(e) => { e.preventDefault(); press.current(key, e.timeStamp); setDown((d) => ({ ...d, [key]: true })); }}
      onPointerUp={() => setDown((d) => ({ ...d, [key]: false }))} onPointerLeave={() => setDown((d) => ({ ...d, [key]: false }))} onContextMenu={(e) => e.preventDefault()}
    >
      <span aria-hidden="true">{key === 'L' ? '◀' : '▶'}</span>
      <small>{key === 'L' ? 'Left' : 'Right'}</small>
    </button>
  );
  const treat = (key: 'S' | 'W', text: string, art: string, emoji: string) => (
    <button type="button" className="crb-treat" disabled={hud.tokens === 0 || hud.over} onPointerDown={(e) => { e.preventDefault(); press.current(key, e.timeStamp); }} onContextMenu={(e) => e.preventDefault()}>
      {artUrl(art) ? <img src={artUrl(art)} alt="" aria-hidden="true" draggable={false} /> : <span aria-hidden="true">{emoji}</span>}
      {text}
    </button>
  );
  return (
    <div className="crb-race">
      <div className="crb-race__view" ref={boxRef}><canvas ref={canvasRef} aria-hidden="true" /></div>
      <div className="crb-race__top">
        <span className="crb-pill">{CUPS[open.cup].name} · Race {race + 1} of {RACES_A_CUP}</span>
        <span className="crb-pill crb-pill--place" aria-live="off">{PLACE[hud.place]}</span>
        <button type="button" className="rb-btn rb-btn--ghost rb-btn--small" onClick={() => controls.current.hold()} >Pause</button>
      </div>
      {hud.over && <p className="crb-finish" role="status">{hud.place === 0 ? 'You won the race!' : `You came ${PLACE[hud.place]}!`}</p>}
      <div className="crb-pad">
        {claw('L')}
        <div className="crb-treats">
          <span className="crb-tokens" role="status" aria-label={`${hud.tokens} treats to throw`}>
            {Array.from({ length: MAX_TOKENS }, (_, i) => <i key={i} data-on={i < hud.tokens} />)}
            <small>{hud.tokens > 0 ? 'Throw a treat!' : `${STREAK_TOKEN - (hud.streak % STREAK_TOKEN)} hits to a treat`}</small>
          </span>
          <div className="crb-treats__row">
            {treat('S', 'Snack', 'race-snack', '🍤')}
            {treat('W', 'Splash', 'race-splash', '💦')}
          </div>
        </div>
        {claw('R')}
      </div>
      {paused && (
        <div className="rb-confirm" role="alertdialog" aria-label="Race paused">
          <div className="rb-confirm__box">
            <p><strong>Race paused</strong></p>
            <div className="rb-row">
              <button type="button" className="rb-btn rb-btn--play" autoFocus onClick={() => controls.current.resume()}>Carry on</button>
              <button type="button" className="rb-btn rb-btn--ghost" onClick={onQuit}>Leave the race</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
