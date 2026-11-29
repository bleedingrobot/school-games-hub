/**
 * A bot that plays a Neon Jump level. The tests and the sim (scripts/neonjump-sim.mjs) use it to prove every level can be
 * finished (normal and Gentle, every answer right and every answer wrong, through every door lane), and the sim sets the
 * medal times from its times.
 *
 * Exports (keep stable):
 *   botRun(course, opts?) -> BotResult | null    { masks, state, bossRight } or null if it found no way to the portal
 *   BotOptions                                    { right, lanes, maths, width, every }
 *   packInputs(masks) -> string, unpackInputs(text) -> number[] | null   a short text of a run's inputs (medals.ts keeps
 *                                                 the bot's runs this way, so the tests can replay them quickly)
 *
 * It is a beam search over short held inputs (run right, jump, wait, back off …), guided by a distance map from the
 * goal through the level's open cells (the portal; in a boss arena the pad, then the boss's back while its shield is
 * down). Paths that bump or take the wrong door lane are dropped; paths in the same place are merged.
 */
import { AIR_ACCEL, BOT_H, DOUBLE_V, GRAVITY, JUMP, LEFT, MAX_FALL, MAX_RUN_STEPS, RIGHT, ROWS, RUN_SPEED } from './config';
import { bossAt, newRun, shieldDown, stepRun, type RunState, type StepContext } from './engine';
import type { Course } from './levels';

export interface BotOptions {
  /** Every question (stations and boss) answered right (default) or every one wrong. */
  right?: boolean;
  /** The lane to take at each door group (default: 0, the top). */
  lanes?: readonly number[];
  /** Maths on (default) or off (stations don't dock, the boss pad overloads). */
  maths?: boolean;
  /** Paths kept each decision (default 40). */
  width?: number;
  /** Steps each input is held (default 5). */
  every?: number;
  /** Called with the best path's state each decision (for tuning levels). */
  trace?: (s: RunState, beam?: Array<{ x: number; y: number; vy: number; g: boolean; score: number }>) => void;
}

export interface BotResult {
  masks: number[];
  state: RunState;
  /** The boss marks it played with (pass to replayRun). */
  bossRight: boolean[];
}

const SOLID = new Set(['#', '<', '>', 'T', '%', 'v']);
const LAND = new Set(['#', '<', '>', 'T', '%', 'v', '=', 'S']);

/** Distance (in cells) from every open cell to the nearest goal cell, through open cells. Infinity where unreachable. */
function distanceMap(course: Course, goals: Array<[number, number]>, blocked: Set<number>): Float64Array {
  const W = course.width;
  const dist = new Float64Array(W * ROWS).fill(Infinity);
  const open = (c: number, r: number) => c >= 0 && c < W && r >= 0 && r < ROWS && !SOLID.has(course.rows[r][c]) && !blocked.has(r * W + c);
  // Air with nothing to stand on anywhere below it (over a pit) costs more, so the map prefers ways with footholds.
  const overPit = new Uint8Array(W * ROWS);
  for (let c = 0; c < W; c++) {
    let support = false;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (LAND.has(course.rows[r][c]) || course.rows[r][c] === 'm') support = true;
      overPit[r * W + c] = support ? 0 : 1;
    }
  }
  const cost = (c: number, r: number) => {
    const t = course.rows[r][c];
    if (t === '^') return 12;
    if (t === 'L') return 2;
    // Down in a pit (below the floor line) is the long way.
    if (r >= ROWS - 2) return 6;
    return overPit[r * W + c] ? 3 : 1;
  };
  // A small bucket queue (costs are whole numbers).
  const buckets: number[][] = [];
  const push = (i: number, d: number) => {
    (buckets[d] ??= []).push(i);
  };
  for (const [c, r] of goals) {
    if (!open(c, r)) continue;
    dist[r * W + c] = 0;
    push(r * W + c, 0);
  }
  for (let d = 0; d < buckets.length; d++) {
    const list = buckets[d];
    if (!list) continue;
    for (const i of list) {
      if (dist[i] !== d) continue;
      const c = i % W;
      const r = (i - c) / W;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (!open(nc, nr)) continue;
        const nd = d + cost(nc, nr);
        const j = nr * W + nc;
        if (nd < dist[j]) {
          dist[j] = nd;
          push(j, nd);
        }
      }
    }
  }
  return dist;
}

/** The distance map's value at Bit Bot's middle, blended between cell middles so small moves count. */
function potential(course: Course, map: Float64Array, s: RunState): number {
  const W = course.width;
  const cx = s.x;
  const cy = s.y - BOT_H / 2;
  const own = (() => {
    const c = Math.max(0, Math.min(W - 1, Math.floor(cx)));
    const r = Math.max(0, Math.min(ROWS - 1, Math.floor(cy)));
    return map[r * W + c];
  })();
  const fx = cx - 0.5;
  const fy = cy - 0.5;
  const c0 = Math.floor(fx);
  const r0 = Math.floor(fy);
  let sum = 0;
  let wsum = 0;
  for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const c = c0 + dc;
    const r = r0 + dr;
    const w = (dc ? fx - c0 : 1 - (fx - c0)) * (dr ? fy - r0 : 1 - (fy - r0));
    let v = c >= 0 && c < W && r >= 0 && r < ROWS ? map[r * W + c] : Infinity;
    if (!Number.isFinite(v)) v = Number.isFinite(own) ? own + 1 : 1e6;
    sum += v * w;
    wsum += w;
  }
  const out = cy > ROWS ? (cy - ROWS) * 3 : cy < 0 ? -cy : 0;
  return (wsum > 0 ? sum / wsum : 1e6) + out;
}

function copyState(s: RunState): RunState {
  return {
    ...s,
    docked: s.docked.slice(),
    doors: s.doors.slice(),
    got: s.got.slice(),
    chips: s.chips.slice(),
    alive: s.alive.slice(),
    crumble: s.crumble.slice(),
    fall: s.fall.slice(),
    boss: s.boss ? { ...s.boss } : null,
  };
}

interface Node {
  s: RunState;
  masks: number[] | null;
  parent: Node | null;
  score: number;
}

/** Held moves; a jump move is a fresh press (let go for one step first if jump was already down). */
const MOVES = [RIGHT, 0, LEFT];
const PRESSES = [RIGHT, LEFT, 0];
/** While jump is held, keep holding it (a higher jump). */
const HOLDS = [RIGHT, LEFT];

function moveChoices(prev: number, every: number): number[][] {
  const held = (prev & JUMP) !== 0;
  const out: number[][] = MOVES.map((m) => Array.from({ length: every }, () => m));
  for (const m of PRESSES) out.push(Array.from({ length: every }, (_, k) => (held && k === 0 ? m : m | JUMP)));
  if (held) for (const m of HOLDS) out.push(Array.from({ length: every }, () => m | JUMP));
  return out;
}

export function botRun(course: Course, opts: BotOptions = {}): BotResult | null {
  const width = opts.width ?? 40;
  const every = opts.every ?? 5;
  const maths = opts.maths ?? true;
  const right = opts.right ?? true;
  const bossRight = course.boss ? Array.from({ length: course.boss.slots }, () => right) : [];
  const ctx: StepContext = { maths, bossRight };
  const lanes = course.doors.map((_, g) => Math.min(opts.lanes?.[g] ?? 0, course.doors[g].lanes.length - 1));
  // Block the other lanes' doors, so the map leads into the wanted lane.
  const blocked = new Set<number>();
  course.doors.forEach((d, g) => d.lanes.forEach((l, k) => {
    if (k !== lanes[g]) for (let r = l.top; r < l.bottom; r++) blocked.add(r * course.width + d.c);
  }));
  const portalMap = distanceMap(course, [[course.portal.c, course.portal.r], [course.portal.c, course.portal.r - 1]], blocked);
  const padMap = course.pad ? distanceMap(course, [[course.pad.c, course.pad.r]], blocked) : null;
  const arena = course.boss?.arena ?? Infinity;
  // Where moving platforms could catch a fall (column → their lowest top there).
  const moverLow = new Float64Array(course.width).fill(-Infinity);
  for (const m of course.movers) {
    const x1 = m.x + m.w + (m.axis === 'x' ? m.range : 0);
    for (let c = Math.max(0, Math.floor(m.x)); c < Math.min(course.width, Math.ceil(x1)); c++) moverLow[c] = Math.max(moverLow[c], m.y);
  }
  const landAt = (c: number, r: number) => c >= 0 && c < course.width && r >= 0 && r < ROWS && LAND.has(course.rows[r][c]);
  /** Can a fall from here be steered onto something (left or right)? */
  const canLand = (x0: number, y0: number, vx0: number, vy0: number): boolean => {
    for (const dir of [1, -1]) {
      let x = x0;
      let y = y0;
      let vx = vx0;
      let vy = vy0;
      for (let k = 0; k < 90; k++) {
        vy = Math.min(MAX_FALL, vy + GRAVITY / 60);
        vx = dir > 0 ? Math.min(RUN_SPEED, vx + AIR_ACCEL / 60) : Math.max(-RUN_SPEED, vx - AIR_ACCEL / 60);
        const ny = y + vy / 60;
        x += vx / 60;
        const r = Math.floor(ny);
        if (vy > 0 && r >= y - 0.01) {
          for (let c = Math.floor(x - 0.375); c <= Math.floor(x + 0.375); c++) {
            if (landAt(c, r) || (c >= 0 && c < course.width && moverLow[c] >= y - 0.01 && moverLow[c] < ny + 1)) return true;
          }
        }
        // A fan will lift it.
        for (let c = Math.floor(x - 0.375); c <= Math.floor(x + 0.375); c++) {
          const r = Math.floor(ny - 0.5);
          if (c >= 0 && c < course.width && r >= 0 && r < ROWS && course.rows[r][c] === 'F') return true;
        }
        y = ny;
        if (y > ROWS + 1) break;
      }
    }
    return false;
  };
  /** Falling, and no way to steer onto anything even with the double jump: it's going to fall out. */
  const doomed = (s: RunState): boolean => {
    if (s.ground || s.mode !== 'run' || s.vy < 0) return false;
    if (course.def.wallJump && s.wall !== 0) return false;
    if (canLand(s.x, s.y, s.vx, s.vy)) return false;
    return !(course.def.doubleJump && !s.doubled && canLand(s.x, s.y, s.vx, -DOUBLE_V));
  };

  const score = (s: RunState): number => {
    let v = -s.bumps * 4000 + s.docked.filter(Boolean).length * 50;
    if (s.doors.some((p, g) => p !== null && p !== lanes[g])) return -1e12;
    if (s.boss && !s.boss.beaten && s.x >= arena && padMap) {
      v += 20000 + s.boss.hits * 3000;
      if (shieldDown(s)) {
        const b = bossAt(course, s)!;
        const top = b.bottom - b.h;
        // Get above the boss's back, then come down on it.
        const above = s.y <= top + 0.2 ? 0 : (s.y - top) * 1.5 + 2;
        v += 1500 - Math.abs(s.x - b.x) - above;
      } else v -= potential(course, padMap, s);
      return v;
    }
    if (s.boss?.beaten) v += 80000;
    return v - potential(course, portalMap, s);
  };

  let beam: Node[] = [{ s: newRun(course), masks: null, parent: null, score: 0 }];
  const limit = Math.ceil(MAX_RUN_STEPS / every);
  let bestScore = -Infinity;
  let bestRound = 0;
  for (let round = 0; round < limit; round++) {
    const next = new Map<string, Node>();
    for (const node of beam) {
      const docked = node.s.mode === 'docked';
      const choices: number[][] = docked
        ? [[0, JUMP, ...Array.from({ length: every - 2 }, () => 0)]]
        : node.s.mode === 'ready'
          ? [Array.from({ length: every }, () => RIGHT)]
          : moveChoices(node.s.prevMask, every);
      for (const masks of choices) {
        const s = copyState(node.s);
        let used = 0;
        let bumped = false;
        for (; used < masks.length && s.mode !== 'done'; used++) {
          const ev = stepRun(course, s, masks[used], ctx);
          if (ev.some((e) => e.type === 'bump')) bumped = true;
        }
        const child: Node = { s, masks: masks.slice(0, used), parent: node, score: score(s) - (bumped ? 500 : 0) - (doomed(s) ? 3000 : 0) };
        if (s.mode === 'done') {
          if (s.outcome !== 'finished') continue;
          const all: number[] = [];
          const chain: number[][] = [];
          for (let n: Node | null = child; n && n.masks; n = n.parent) chain.push(n.masks);
          for (let k = chain.length - 1; k >= 0; k--) all.push(...chain[k]);
          return { masks: all, state: s, bossRight };
        }
        if (child.score < -1e11) continue;
        const b = s.boss;
        const key = `${Math.round(s.x * 5)}|${Math.round(s.y * 5)}|${Math.round(s.vx)}|${Math.round(s.vy / 2)}|${s.ground ? 1 : 0}${s.doubled ? 1 : 0}|${s.mode}|${s.bumps}|${b ? `${b.hits}.${b.asked}.${shieldDown(s) ? 1 : 0}` : ''}|${s.ride}|${s.prevMask & JUMP}`;
        const had = next.get(key);
        if (!had || had.score < child.score) next.set(key, child);
      }
    }
    if (next.size === 0) return null;
    const all = [...next.values()].sort((a, b) => b.score - a.score);
    // At most a few paths in the same small spot, so near-copies can't crowd out other ideas.
    const crowd = new Map<string, number>();
    const keep: Node[] = [];
    const spare: Node[] = [];
    for (const n of all) {
      const spot = `${Math.round(n.s.x * 2)}|${Math.round(n.s.y)}`;
      const k = crowd.get(spot) ?? 0;
      if (k < 4 && keep.length < width) {
        crowd.set(spot, k + 1);
        keep.push(n);
      } else spare.push(n);
    }
    // Keep some paths standing on something too, so a beam full of hopeful jumps can't lose the safe way.
    const grounded = spare.filter((n) => n.s.ground || n.s.mode === 'docked').slice(0, Math.ceil(width / 3));
    beam = [...keep, ...grounded];
    opts.trace?.(beam[0].s, beam.map((n) => ({ x: n.s.x, y: n.s.y, vy: n.s.vy, g: n.s.ground, score: n.score })));
    // Stuck: no better path for 40 seconds of play.
    if (beam[0].score > bestScore + 0.5) {
      bestScore = beam[0].score;
      bestRound = round;
    } else if (round - bestRound > (40 * 60) / every) return null;
  }
  return null;
}

/** A short text of an input list: each run of one mask as a letter (a = 0 … h = 7) and how many steps (left out if 1). */
export function packInputs(masks: readonly number[]): string {
  let out = '';
  for (let i = 0; i < masks.length;) {
    let j = i;
    while (j < masks.length && masks[j] === masks[i]) j++;
    out += String.fromCharCode(97 + masks[i]) + (j - i > 1 ? String(j - i) : '');
    i = j;
  }
  return out;
}

export function unpackInputs(text: string): number[] | null {
  if (!/^([a-h][0-9]*)*$/.test(text)) return null;
  const out: number[] = [];
  for (const [, letter, count] of text.matchAll(/([a-h])([0-9]*)/g)) {
    const n = count ? parseInt(count, 10) : 1;
    for (let k = 0; k < n; k++) out.push(letter.charCodeAt(0) - 97);
  }
  return out;
}
