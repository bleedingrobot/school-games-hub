/**
 * Draws one moment of a penalty: the ground, the crowd, the goal, both players and the ball. Everything is worked out from the
 * match's newest picture (`PenaltyView`) and how long its newest kick has been playing, so a device that comes back halfway
 * simply carries on. One unit is about a two-hundredth of a player; the goal stands on y = 0 with its middle at x = 0.
 */
import { GLOVES_COVER, GROUNDS, KICK_MS, type Spot } from '../../../../shared/penalty/config';
import type { Kick, PenaltyView } from '../../../../shared/penalty/duo';
import type { Seat } from '../../../../shared/duo/types';
import { drawBall, drawPlayer, shirtColour, star, type Pose } from './animals';

type Ctx = CanvasRenderingContext2D;
export const GOAL = { half: 320, high: 236 };
const SPOT = { x: 0, y: 244 };
/** When the boot meets the ball, and when the ball gets there. */
export const STRIKE = 760;
export const ARRIVE = 1180;
const ROCKET_ARRIVE = 1000;
export const arriveAt = (k: Kick) => (k.rocket ? ROCKET_ARRIVE : ARRIVE);
const TARGET: Record<Spot, [number, number]> = { 0: [-222, -118], 1: [0, -176], 2: [222, -118] };

/** Painted grounds (docs/penalty-art/config.json), by name; a drawn one stands in for any that isn't there. */
const PAINTED = import.meta.glob<string>('../art/grounds/*.webp', { eager: true, query: '?url', import: 'default' });
const pictures = new Map<string, HTMLImageElement | null>();
function painted(ground: string): HTMLImageElement | null {
  if (!pictures.has(ground)) {
    const url = PAINTED[`../art/grounds/${ground}.webp`];
    if (!url || typeof Image === 'undefined') pictures.set(ground, null);
    else {
      const img = new Image();
      img.src = url;
      pictures.set(ground, img);
    }
  }
  const img = pictures.get(ground) ?? null;
  return img?.complete && img.naturalWidth ? img : null;
}
/** How far down each painting its grass starts. */
const HORIZON: Record<string, number> = { field: 0.5, beach: 0.5, snow: 0.5, final: 0.5 };

export interface Frame { k: number; x: number; y: number }
/** Where the scene sits in a window: `low` is the room the buttons need at the bottom. */
export function frameOf(w: number, h: number, low: number): Frame {
  const top = h < 480 ? 52 : 118;
  const k = Math.min((w * 0.94) / (GOAL.half * 2), (h - top - low) / (GOAL.high + SPOT.y + 34), 1.7);
  const used = (GOAL.high + SPOT.y + 34) * k;
  return { k, x: w / 2, y: top + (h - top - low - used) * 0.55 + GOAL.high * k };
}
/** Which third of the goal a tap is in, or null. */
export function spotAt(f: Frame, px: number, py: number): Spot | null {
  const x = (px - f.x) / f.k;
  const y = (py - f.y) / f.k;
  if (Math.abs(x) > GOAL.half + 20 || y < -GOAL.high - 20 || y > 30) return null;
  return x < -GOAL.half / 3 ? 0 : x > GOAL.half / 3 ? 2 : 1;
}

export interface SceneState {
  view: PenaltyView | null;
  /** Ms since the newest kick began, or null in between. */
  kickMs: number | null;
  ground: number;
  fans: number;
  me: Seat;
  /** The place under the finger or mouse, lit up. */
  hover: Spot | null;
  /** Where I'm pointing. */
  point: Spot | null;
  calm: boolean;
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => 1 - (1 - v) ** 3;
const mix = (a: number, b: number, v: number) => a + (b - a) * v;
const tidy = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

const SKIES: Record<string, [string, string, string, string]> = {
  // sky top, sky bottom, grass far, grass near
  field: ['#58b8f2', '#cdeeff', '#63bf4e', '#46a53c'],
  beach: ['#2fb1ea', '#ffeec2', '#79c553', '#4fa63f'],
  snow: ['#8d8be8', '#ffc7a6', '#6dbb63', '#47985a'],
  final: ['#1c1a4e', '#5a3f9c', '#3fae57', '#1f8347'],
};

/** The ground is drawn once and kept until the window or the ground changes. */
let kept: { key: string; canvas: HTMLCanvasElement } | null = null;
function backdrop(c: Ctx, w: number, h: number, f: Frame, id: string) {
  const dpr = c.getTransform().a;
  const key = [w, h, dpr, id, f.y.toFixed(1), !!painted(id)].join();
  if (kept?.key !== key) {
    const canvas = kept?.canvas ?? document.createElement('canvas');
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    const to = canvas.getContext('2d') as Ctx;
    to.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBackdrop(to, w, h, f, id);
    kept = { key, canvas };
  }
  c.drawImage(kept.canvas, 0, 0, kept.canvas.width / dpr, kept.canvas.height / dpr);
}

function paintBackdrop(c: Ctx, w: number, h: number, f: Frame, id: string) {
  const horizon = f.y - 34 * f.k;
  const img = painted(id);
  if (img) {
    const at = HORIZON[id];
    const s = Math.max(w / img.naturalWidth, horizon / (img.naturalHeight * at), (h - horizon) / (img.naturalHeight * (1 - at)));
    c.drawImage(img, (w - img.naturalWidth * s) / 2, horizon - img.naturalHeight * at * s, img.naturalWidth * s, img.naturalHeight * s);
    return;
  }
  const [s0, s1, g0, g1] = SKIES[id];
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, s0);
  sky.addColorStop(1, s1);
  c.fillStyle = sky;
  c.fillRect(0, 0, w, horizon + 2);
  const u = Math.max(w / 1400, f.k * 0.9);
  const hill = (x: number, r: number, squash: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, horizon + 4, r, r * squash, 0, Math.PI, 0); c.fill(); };
  if (id === 'final') {
    for (let i = 0; i < 50; i++) { c.fillStyle = `rgb(255 255 255 / ${0.3 + tidy(i) * 0.6})`; c.fillRect(tidy(i + 3) * w, tidy(i + 9) * horizon * 0.5, 2, 2); }
    for (const [i, tier] of [[0, '#2b2a63'], [1, '#383680']] as const) {
      const y = horizon - (200 - i * 95) * u;
      c.fillStyle = tier;
      c.beginPath();
      c.moveTo(-20, y - 60 * u);
      c.quadraticCurveTo(w / 2, y + 40 * u, w + 20, y - 60 * u);
      c.lineTo(w + 20, horizon + 4);
      c.lineTo(-20, horizon + 4);
      c.fill();
      for (let n = 0; n < 260; n++) {
        const x = tidy(n + i * 500) * w;
        const dip = 1 - ((x / w) * 2 - 1) ** 2;
        c.fillStyle = ['#ff6b6b', '#ffd84a', '#6bc7ff', '#8cf08c', '#f9a3e0', '#ffffff'][n % 6];
        c.globalAlpha = 0.75;
        c.beginPath();
        c.arc(x, y - 60 * u + dip * 52 * u + (12 + tidy(n * 7 + i) * 70) * u, 3.4 * u, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    for (const x of [0.1, 0.9]) {
      c.fillStyle = '#20204a';
      c.fillRect(w * x - 5 * u, horizon - 400 * u, 10 * u, 400 * u);
      const glow = c.createRadialGradient(w * x, horizon - 400 * u, 0, w * x, horizon - 400 * u, 220 * u);
      glow.addColorStop(0, 'rgb(255 250 210 / 90%)');
      glow.addColorStop(0.25, 'rgb(255 245 190 / 35%)');
      glow.addColorStop(1, 'rgb(255 245 190 / 0%)');
      c.fillStyle = glow;
      c.fillRect(w * x - 220 * u, horizon - 620 * u, 440 * u, 440 * u);
    }
  } else {
    if (id !== 'snow') { c.fillStyle = '#fff3a8'; c.beginPath(); c.arc(w * 0.82, horizon * 0.32, 44 * u, 0, 7); c.fill(); }
    for (let i = 0; i < 4; i++) {
      const x = tidy(i + 2) * w;
      const y = horizon * (0.16 + tidy(i + 5) * 0.34);
      c.fillStyle = 'rgb(255 255 255 / 85%)';
      for (const [dx, dy, r] of [[0, 0, 26], [28, 6, 20], [-28, 6, 18], [10, -12, 18]]) { c.beginPath(); c.arc(x + dx * u, y + dy * u, r * u, 0, 7); c.fill(); }
    }
    if (id === 'field') {
      hill(w * 0.15, 420 * u, 0.42, '#9fd98a'); hill(w * 0.75, 520 * u, 0.38, '#8ed07c'); hill(w * 0.45, 380 * u, 0.28, '#7cc66b');
      for (let i = 0; i < 9; i++) { const x = (i / 8) * w; const r = (34 + tidy(i) * 20) * u; c.fillStyle = '#8a5a35'; c.fillRect(x - 5 * u, horizon - r * 1.2, 10 * u, r * 1.2); c.fillStyle = i % 2 ? '#3f9d4c' : '#55b058'; c.beginPath(); c.arc(x, horizon - r * 1.8, r, 0, 7); c.fill(); }
      c.fillStyle = '#f4e3c3'; c.fillRect(w * 0.7, horizon - 92 * u, 190 * u, 92 * u);
      c.fillStyle = '#d8483c'; c.beginPath(); c.moveTo(w * 0.7 - 16 * u, horizon - 90 * u); c.lineTo(w * 0.7 + 95 * u, horizon - 150 * u); c.lineTo(w * 0.7 + 206 * u, horizon - 90 * u); c.fill();
      c.fillStyle = '#7ec8ee'; for (let i = 0; i < 4; i++) c.fillRect(w * 0.7 + (18 + i * 44) * u, horizon - 66 * u, 24 * u, 28 * u);
    } else if (id === 'beach') {
      c.fillStyle = '#25b6c9'; c.fillRect(0, horizon - 84 * u, w, 86 * u);
      c.fillStyle = 'rgb(255 255 255 / 60%)'; for (let i = 0; i < 26; i++) c.fillRect(tidy(i) * w, horizon - (12 + tidy(i + 40) * 64) * u, (18 + tidy(i + 7) * 30) * u, 2.5 * u);
      hill(w * 0.08, 300 * u, 0.3, '#f3d58a'); hill(w * 0.95, 340 * u, 0.32, '#f0cd7c'); hill(w * 0.5, 460 * u, 0.09, '#f7e0a0');
      for (const x of [0.06, 0.16, 0.88, 0.97]) { c.fillStyle = '#6d4a35'; c.fillRect(w * x - 6 * u, horizon - 130 * u, 12 * u, 110 * u); for (let j = 0; j < 7; j++) { c.fillStyle = j % 2 ? '#d93838' : '#3f8b4d'; c.beginPath(); c.arc(w * x + (tidy(j + x * 50) - 0.5) * 110 * u, horizon - (130 + tidy(j * 3 + x * 9) * 60) * u, 28 * u, 0, 7); c.fill(); } }
    } else {
      for (const [x, r, fill] of [[0.18, 330, '#b9b4e6'], [0.62, 420, '#a8a2de'], [0.95, 300, '#c3bfec']] as const) {
        c.fillStyle = fill; c.beginPath(); c.moveTo(w * x - r * u, horizon + 4); c.lineTo(w * x, horizon - r * 0.86 * u); c.lineTo(w * x + r * u, horizon + 4); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * x - r * 0.3 * u, horizon - r * 0.6 * u); c.lineTo(w * x, horizon - r * 0.86 * u); c.lineTo(w * x + r * 0.3 * u, horizon - r * 0.6 * u); c.lineTo(w * x + r * 0.1 * u, horizon - r * 0.66 * u); c.lineTo(w * x, horizon - r * 0.56 * u); c.lineTo(w * x - r * 0.12 * u, horizon - r * 0.67 * u); c.fill();
      }
      c.fillStyle = '#fff'; c.fillRect(0, horizon - 14 * u, w, 18 * u);
      for (let i = 0; i < 12; i++) { const x = ((i + 0.3) / 12) * w; const s = (0.8 + tidy(i) * 0.6) * u; for (let j = 0; j < 3; j++) { const y = horizon - (20 + j * 34) * s; c.fillStyle = j === 2 ? '#fff' : '#3d7f6c'; c.beginPath(); c.moveTo(x - (44 - j * 10) * s, y); c.lineTo(x, y - 56 * s); c.lineTo(x + (44 - j * 10) * s, y); c.fill(); } }
    }
  }
  const grass = c.createLinearGradient(0, horizon, 0, h);
  grass.addColorStop(0, g0);
  grass.addColorStop(1, g1);
  c.fillStyle = grass;
  c.fillRect(0, horizon, w, h - horizon);
  // Mown stripes that meet far away.
  c.fillStyle = 'rgb(255 255 255 / 9%)';
  for (let i = -8; i < 8; i += 2) { c.beginPath(); c.moveTo(f.x + i * 150 * f.k, horizon); c.lineTo(f.x + (i + 1) * 150 * f.k, horizon); c.lineTo(f.x + (i + 1) * 420 * f.k, h); c.lineTo(f.x + i * 420 * f.k, h); c.fill(); }
}

const FAN = ['#e9b17c', '#f39a3a', '#f7f3ee', '#8a5a35', '#9aa3b2', '#f7a8b8', '#6cc04a', '#ffd93b', '#b4b0c0'];
/** The crowd behind the goal: a few friends at first, packed rows once the fans have come. */
function crowd(c: Ctx, w: number, f: Frame, s: SceneState, now: number, joy: number) {
  const many = Math.min(1, 0.12 + Math.sqrt(s.fans / 9000));
  const wide = w / f.k / 2 + 30;
  for (const [row, y, size] of [[0, -74, 0.8], [1, -52, 0.94], [2, -28, 1.08]] as const) {
    const gap = 46 * size;
    const n = Math.ceil((wide * 2) / gap);
    for (let i = 0; i < n; i++) {
      const id = row * 97 + i;
      if (tidy(id + 0.5) > many * (row === 2 ? 1.25 : 1)) continue;
      const x = -wide + (i + 0.5 + (tidy(id + 11) - 0.5) * 0.4) * gap;
      const hop = s.calm ? 0 : Math.abs(Math.sin(now / 150 + id)) * 16 * joy + Math.sin(now / 600 + id * 2) * 1.6;
      const py = y - hop;
      const fur = FAN[Math.floor(tidy(id + 21) * FAN.length)];
      const top = [shirtColour(s.view?.wear[0].shirt ?? 0), shirtColour(s.view?.wear[1].shirt ?? 1), '#ffd84a', '#ffffff'][Math.floor(tidy(id + 31) * 4)];
      c.lineWidth = 2.5;
      c.strokeStyle = '#2b2233';
      c.fillStyle = top;
      c.beginPath();
      c.ellipse(x, py + 30 * size, 17 * size, 20 * size, 0, Math.PI, 0);
      c.lineTo(x + 17 * size, py + 46 * size);
      c.lineTo(x - 17 * size, py + 46 * size);
      c.closePath();
      c.fill();
      c.stroke();
      if (joy > 0.2) { c.strokeStyle = fur; c.lineWidth = 6; c.lineCap = 'round'; for (const side of [-1, 1]) { c.beginPath(); c.moveTo(x + side * 14 * size, py + 20 * size); c.lineTo(x + side * 21 * size, py - 14 * size); c.stroke(); } c.strokeStyle = '#2b2233'; c.lineWidth = 2.5; }
      c.fillStyle = fur;
      for (const side of [-1, 1]) { c.beginPath(); c.arc(x + side * 10 * size, py - 11 * size, 6 * size, 0, 7); c.fill(); c.stroke(); }
      c.beginPath();
      c.arc(x, py, 14 * size, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#2b2233';
      for (const side of [-1, 1]) { c.beginPath(); c.arc(x + side * 5 * size, py - 1, 2 * size, 0, 7); c.fill(); }
    }
  }
  // The board they stand behind.
  c.fillStyle = '#2f3e78';
  c.fillRect(-wide - 30, -10, wide * 2 + 60, 30);
  c.fillStyle = 'rgb(255 255 255 / 85%)';
  for (let i = -Math.ceil(wide / 60); i < wide / 60; i++) star(c, i * 60 + 30, 5, 7, i % 2 ? '#ffd84a' : '#ffffff');
}

function goal(c: Ctx, hit: { x: number; y: number; much: number } | null) {
  const { half, high } = GOAL;
  const back = { x: half - 46, y: -high + 30, low: -24 };
  c.fillStyle = 'rgb(12 24 48 / 26%)';
  c.beginPath();
  c.moveTo(-half, 0); c.lineTo(-half, -high); c.lineTo(half, -high); c.lineTo(half, 0); c.lineTo(back.x, back.low); c.lineTo(-back.x, back.low);
  c.fill();
  c.strokeStyle = 'rgb(255 255 255 / 72%)';
  c.lineWidth = 2.2;
  const bend = (x: number, y: number): [number, number] => {
    if (!hit) return [x, y];
    const d = Math.hypot(x - hit.x, y - hit.y);
    const push = hit.much * 26 * Math.exp(-(d * d) / 5200);
    return [x + ((x - hit.x) / (d + 20)) * push, y + ((y - hit.y) / (d + 20)) * push - push * 0.4];
  };
  for (let i = 0; i <= 18; i++) {
    const x = mix(-back.x, back.x, i / 18);
    c.beginPath();
    c.moveTo(mix(-half, half, i / 18), -high);
    for (let j = 0; j <= 8; j++) c.lineTo(...bend(x, mix(back.y, back.low, j / 8)));
    c.stroke();
  }
  for (let j = 0; j <= 7; j++) {
    const y = mix(back.y, back.low, j / 7);
    c.beginPath();
    c.moveTo(-half, mix(-high, 0, j / 7));
    for (let i = 0; i <= 18; i++) c.lineTo(...bend(mix(-back.x, back.x, i / 18), y));
    c.lineTo(half, mix(-high, 0, j / 7));
    c.stroke();
  }
  c.lineJoin = c.lineCap = 'round';
  for (const [width, colour] of [[17, '#2b2233'], [11, '#ffffff']] as const) {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(-half, 2); c.lineTo(-half, -high); c.lineTo(half, -high); c.lineTo(half, 2);
    c.stroke();
  }
}

function lines(c: Ctx, wide: number) {
  c.strokeStyle = 'rgb(255 255 255 / 88%)';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-wide, 3); c.lineTo(wide, 3);
  c.moveTo(-440, 3); c.lineTo(-560, 92); c.lineTo(560, 92); c.lineTo(440, 3);
  c.stroke();
  c.fillStyle = 'rgb(255 255 255 / 92%)';
  c.beginPath();
  c.ellipse(SPOT.x, SPOT.y + 4, 24, 8, 0, 0, 7);
  c.fill();
}

const DOWN = { l: [-40, -52] as const, r: [40, -52] as const };
const UP = { l: [-46, -176] as const, r: [46, -176] as const };
/** The six dances (config DANCES), `t` ms in. */
function dance(n: number, t: number, base: Partial<Pose>, calm: boolean): Partial<Pose> {
  if (calm) return { ...base, ...UP, mood: 'happy' };
  const beat = t / 170;
  const hop = -Math.abs(Math.sin(beat)) * 34;
  switch (n) {
    case 1: return { ...UP, y: hop * 0.6, rot: 0, back: Math.floor(t / 180) % 2 === 1, mood: 'happy' };
    case 2: return { l: [-52 + Math.sin(beat) * 14, -96 - Math.cos(beat) * 26], r: [52 + Math.sin(beat) * 14, -96 + Math.cos(beat) * 26], rot: Math.sin(beat) * 0.16, head: -Math.sin(beat) * 0.25, mood: 'happy' };
    case 3: return { l: [-74, -92 + Math.sin(beat / 2) * 26], r: [74, -92 - Math.sin(beat / 2) * 26], rot: Math.sin(beat / 2) * 0.24, y: -4 + Math.sin(beat) * 4, mood: 'happy' };
    case 4: { const on = Math.floor(t / 260) % 2; return { l: on ? [-60, -84] : [-56, -140], r: on ? [56, -140] : [60, -84], head: on ? 0.14 : -0.14, tall: on ? 1 : 0.95, mood: 'happy' }; }
    case 5: { const v = clamp((t % 1100) / 620); return { ...(v < 1 ? UP : DOWN), y: -Math.sin(v * Math.PI) * 120, rot: -v * Math.PI * 2, mood: 'happy' }; }
    default: return { ...UP, y: hop, tall: 1 + hop * -0.002, mood: 'happy' };
  }
}

export function drawScene(c: Ctx, w: number, h: number, f: Frame, s: SceneState, now: number) {
  const id = GROUNDS[s.ground]?.id ?? 'field';
  backdrop(c, w, h, f, id);
  const v = s.view;
  const t = s.kickMs;
  const k = t !== null ? (v?.k ?? null) : null;
  const landed = k && t !== null ? t - arriveAt(k) : -1;
  const shake = k?.rocket && landed > 0 && landed < 260 && !s.calm ? Math.sin(landed / 16) * (1 - landed / 260) * 7 : 0;
  c.save();
  c.translate(f.x + shake, f.y);
  c.scale(f.k, f.k);
  const wide = w / f.k / 2 + 40;
  crowd(c, w, f, s, now, landed > 0 ? clamp(1.3 - landed / 2200) : 0);
  lines(c, wide);
  const target = k ? TARGET[k.shot] : null;
  goal(c, k && k.goal && landed > 0 && target ? { x: target[0] * 0.9, y: target[1], much: Math.exp(-landed / 420) * (s.calm ? 0.5 : Math.cos(landed / 90)) } : null);

  if (v && v.ph === 'pick' && !v.me) for (const spot of [0, 1, 2] as const) {
    const lit = s.hover === spot;
    const x = (spot - 1) * ((GOAL.half * 2) / 3);
    c.fillStyle = lit ? 'rgb(255 226 74 / 42%)' : `rgb(255 255 255 / ${0.1 + (s.calm ? 0 : Math.sin(now / 350 + spot) * 0.05)})`;
    c.strokeStyle = lit ? '#ffe24a' : 'rgb(255 255 255 / 70%)';
    c.lineWidth = lit ? 6 : 3;
    c.setLineDash(lit ? [] : [14, 12]);
    c.beginPath();
    c.roundRect(x - 98, -GOAL.high + 16, 196, GOAL.high - 26, 18);
    c.fill();
    c.stroke();
    c.setLineDash([]);
  }
  if (!v) { c.restore(); return; }

  const by = v.by;
  const keeper = (by === 0 ? 1 : 0) as Seat;
  const kw = v.wear[by];
  const gw = v.wear[keeper];
  const bob = s.calm ? 0 : Math.sin(now / 260);
  const blink = now % 3400 < 130;
  const eyesOf = (seat: Seat) => { const p = seat === s.me ? s.point : v.pt; return p === null || v.ph !== 'pick' ? 0 : p - 1; };

  // The keeper.
  let g: Pose = { x: bob * 14, y: 0, l: [-62, -112 + bob * 4], r: [62, -112 - bob * 4], fl: [-26, 0], fr: [26, 0], tall: 0.97 + Math.abs(bob) * 0.02, gloves: 1, look: eyesOf(keeper), blink };
  const ball = { x: SPOT.x, y: SPOT.y - 18, r: 19, spin: 0 };
  let stretched = false;
  if (k && t !== null && target) {
    const arrive = arriveAt(k);
    const go = ease(clamp((t - STRIKE - 20) / (arrive - STRIKE)));
    const back = clamp((landed - 1000) / 380);
    if (k.gloves) {
      const [a, b] = GLOVES_COVER[k.dive].map((spot) => TARGET[spot]);
      stretched = true;
      const out = go * (1 - back);
      g = { ...g, x: 0, gloves: out > 0.05 ? 2 : 1, y: -18 * out, l: [mix(-62, a[0], out), mix(-112, a[1] + 18 * out, out)], r: [mix(62, b[0], out), mix(-112, b[1] + 18 * out, out)], mood: 'wow' };
    } else if (k.dive === 1) g = { ...g, x: 0, y: -Math.sin(go * Math.PI * 0.5) * 22 * (1 - back), l: [-16, mix(-112, -186, go)], r: [16, mix(-112, -186, go)], mood: 'wow' };
    else {
      const side = k.dive - 1;
      const drop = clamp(landed / 260) ** 2;
      g = { ...g, x: side * mix(0, 52, go) * (1 - back), y: mix(0, -40, go) * (1 - drop), rot: side * mix(0, 1.08, go) * (1 + drop * 0.38) * (1 - back), l: [-16, mix(-112, -188, go)], r: [16, mix(-112, -188, go)], fl: [-14, 0], fr: [14, -4], mood: 'wow', tall: 1 };
      if (back >= 1) g = { ...g, x: 0, y: 0, rot: 0 };
    }
    if (landed > 1000 || (landed > 200 && (k.dive === 1 || k.gloves))) {
      const t2 = landed - (k.dive === 1 || k.gloves ? 200 : 1000);
      if (!k.goal) { if (!stretched || landed > 1100) g = { ...g, ...dance(gw.dance, t2, {}, s.calm), gloves: 1 }; else g = { ...g, mood: 'happy' }; } else if (landed > 600) g = { ...g, ...(stretched && landed < 1300 ? {} : { l: [-34, -48], r: [34, -48] }), mood: 'sad', head: 0.14 };
    }
    // The ball.
    const fly = clamp((t - STRIKE) / (arrive - STRIKE));
    if (fly > 0) {
      const p = k.rocket ? fly : ease(fly) * 0.35 + fly * 0.65;
      ball.x = mix(SPOT.x, target[0], p);
      ball.y = mix(SPOT.y - 18, target[1], p) - Math.sin(p * Math.PI) * (k.rocket ? 10 : 44);
      ball.r = mix(19, 13, p);
      ball.spin = t / (k.rocket ? 40 : 90);
    }
    if (landed > 0) {
      if (k.goal) {
        const fall = clamp(landed / 520);
        ball.x = target[0] * (1 - 0.06 * fall);
        ball.y = mix(target[1], -20, fall * fall) - Math.abs(Math.sin(clamp((landed - 520) / 500) * Math.PI)) * 16;
        ball.spin = t / 200;
      } else {
        // Held in the gloves, wherever they are now.
        const rot = g.rot ?? 0;
        const [hx, hy] = k.gloves ? (GLOVES_COVER[k.dive][0] === k.shot ? g.l : g.r) : [(g.l[0] + g.r[0]) / 2, (g.l[1] + g.r[1]) / 2 - 4];
        ball.x = g.x + hx * Math.cos(rot) - hy * Math.sin(rot);
        ball.y = g.y + hx * Math.sin(rot) + hy * Math.cos(rot);
      }
    }
  }
  if (v.ph === 'over' && !k) g = { ...g, ...(v.w === keeper ? dance(gw.dance, now % 4000, {}, s.calm) : {}) };
  const behindNet = !!k?.goal && landed > 0;
  const showBall = () => {
    if (k?.rocket && t !== null && t > STRIKE && landed < 60) for (let i = 1; i < 9; i++) {
      const back = clamp((t - i * 14 - STRIKE) / (arriveAt(k) - STRIKE));
      const [tx, ty] = TARGET[k.shot];
      c.globalAlpha = 0.75 - i * 0.08;
      c.fillStyle = ['#fff3a0', '#ffd23c', '#ff9a2e', '#ff5a2e'][Math.min(3, i >> 1)];
      c.beginPath();
      c.arc(mix(SPOT.x, tx, back), mix(SPOT.y - 18, ty, back) - Math.sin(back * Math.PI) * 10, ball.r * (1.35 - i * 0.1), 0, 7);
      c.fill();
      c.globalAlpha = 1;
    }
    if (landed < 0) { c.fillStyle = 'rgb(20 40 25 / 30%)'; c.beginPath(); c.ellipse(ball.x, mix(SPOT.y + 3, 4, clamp(((t ?? 0) - STRIKE) / 400)), ball.r, ball.r * 0.3, 0, 0, 7); c.fill(); }
    drawBall(c, kw.ball, ball.x, ball.y, ball.r, ball.spin);
  };
  if (behindNet) showBall();
  drawPlayer(c, gw.animal, gw.shirt, g);
  if (!behindNet && landed >= 0) showBall();
  if (k && landed > 0 && landed < 420) {
    const [x, y] = TARGET[k.shot];
    c.strokeStyle = k.goal ? '#fff3a0' : '#ffffff';
    c.lineWidth = 7 * (1 - landed / 420);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; const r = 26 + landed * (k.rocket ? 0.26 : 0.15); c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22)); c.stroke(); }
  }

  // The kicker, seen from behind, a little to the left of the ball.
  let p: Pose = { x: -78, y: SPOT.y + 34, back: true, l: [-42, -56 + bob * 2], r: [42, -56 - bob * 2], tall: 1 + bob * 0.012, blink };
  if (k && t !== null) {
    const run = clamp((t - 120) / (STRIKE - 220));
    const step = Math.sin(t / 55);
    if (t < STRIKE - 90) p = { ...p, x: mix(-98, -40, run), y: mix(SPOT.y + 44, SPOT.y + 10, run) - Math.abs(step) * 6, l: [-48, -76 + step * 22], r: [48, -76 - step * 22], fl: [-17, -Math.max(0, step) * 22], fr: [17, -Math.max(0, -step) * 22] };
    else if (landed < 200) {
      const swing = clamp((t - STRIKE + 90) / 150);
      p = { ...p, x: -36, y: SPOT.y + 8, rot: -0.12, l: [-66, -122], r: [58, -98], fr: [mix(6, 44, swing), mix(-18, -44, swing)] };
    } else if (k.goal) p = { ...p, x: -36, y: SPOT.y + 8, back: false, ...dance(kw.dance, landed - 200, {}, s.calm) };
    else p = { ...p, x: -36, y: SPOT.y + 8, back: false, l: [-34, -150], r: [34, -150], mood: 'sad', head: -0.1 };
    if (p.y !== undefined && k.goal && landed >= 200) p.y += (p.y <= 60 ? SPOT.y + 8 : 0);
  }
  c.save();
  // Feet on the grass at the spot: the shadow is drawn at the feet's own line.
  const stand = SPOT.y + (k ? 10 : 34);
  c.translate(0, stand);
  if (landed < 0) { c.translate(0, -stand); showBall(); c.translate(0, stand); }
  drawPlayer(c, kw.animal, kw.shirt, { ...p, y: p.y - stand }, 1.12);
  c.restore();
  confetti(c, k, landed, wide, s.calm);
  c.restore();
}

function confetti(c: Ctx, k: Kick | null, landed: number, wide: number, calm: boolean) {
  if (!k?.goal || landed < 0 || calm || landed > KICK_MS) return;
  const t = landed / 1000;
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * Math.min(wide - 30, 430) - side * (60 + tidy(i) * 330) * Math.min(1.6, t * 1.4);
    const y = -40 - (520 * (0.5 + tidy(i + 50) * 0.6) * t - 330 * t * t);
    if (y > 260) continue;
    c.save();
    c.translate(x, y);
    c.rotate(t * 7 * (tidy(i + 9) - 0.5) + i);
    c.fillStyle = ['#ff5a5a', '#ffd23c', '#4ac3ff', '#7be06b', '#f58af0'][i % 5];
    c.fillRect(-6, -4 * Math.abs(Math.cos(t * 9 + i)), 12, 8 * Math.abs(Math.cos(t * 9 + i)) + 1);
    c.restore();
  }
}
