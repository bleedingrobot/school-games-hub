/**
 * A simple Deepglow player. The tests and the sim (scripts/deepglow-sim.mjs) use it to prove every floor can be cleared
 * (starting camp with each hero in Gentle mode, a mid camp in normal mode, every answer right and every answer wrong, and
 * floors 1 to 3 with the starting camp in normal mode), and to print time, pop rate and health for tuning.
 *
 * It plays like a careful pupil, using only what the screens show: drink a potion under 35% health; step out of a boss ring
 * or a hopper's landing spot (and, when health is low, a pebble's way); use a skill when critters are close; fight the nearest awake critter (or the
 * boss); else walk to the nearest unopened chest; else the nearest sleeping critter it can reach; else the nearest closed
 * door; else the stairs. It decides every few steps and only sends a command when its choice changes.
 *
 * Exports (keep stable):
 *   botRun(course, loadout, opts?) -> BotResult { cmds, state, rights }   plays until the run ends (or maxSteps)
 *   BotOptions { right, firstRun, maths, seed, maxSteps, every }
 *   botDecide(course, s, memo) -> command (0: none), BotMemo, newMemo()
 *   midLoadout(hero) -> Loadout   power 3, health 3, a rare weapon (what the tests play in normal mode)
 *   strongLoadout(hero) -> Loadout   power 5, health 5, an epic weapon and rare armour (what a pupil has after floor 12: the
 *   deeper floors' normal-mode check)
 */
import { BOSSES, HOP, POTION, SKILL_1, SKILL_2 } from './config';
import { startLoadout, type Loadout } from './camp';
import { BOSS_TARGET, critterGone, isWalkable, makeTap, newRun, resolveQuestion, stepRun, type RunState } from './engine';
import type { Course } from './floors';
import { HEROES, type HeroId } from './heroes';
import type { Item } from './loot';
import { flood } from './procgen';

export interface BotOptions {
  /** Every question answered right (default) or every one wrong. */
  right?: boolean;
  firstRun?: boolean;
  maths?: boolean;
  /** The run seed (loot). */
  seed?: string;
  /** Stop after this many steps (the run may still be going). */
  maxSteps?: number;
  /** Steps between decisions (default 5). */
  every?: number;
}

export interface BotResult {
  cmds: Array<[number, number]>;
  state: RunState;
  /** The answer used for each slot (pass to replayRun). */
  rights: boolean[];
}

/** A rare tier-2 sword a pupil has after a week or so. */
const RARE_SWORD: Item = { id: 'mid:0', slot: 'weapon', rarity: 'rare', tier: 2, name: 'Sharp Iron Sword of the Bear', power: 10, health: 10, speed: 0, luck: 0 };
export const midLoadout = (hero: HeroId = 'knight'): Loadout => ({ ...startLoadout(hero), power: 3, health: 3, items: [{ ...RARE_SWORD }] });

/** After floor 12: an epic tier-3 blade and rare tier-3 armour. */
const EPIC_BLADE: Item = { id: 'strong:0', slot: 'weapon', rarity: 'epic', tier: 3, name: 'Mighty Steel Blade of the Bear', power: 18, health: 14, speed: 0, luck: 0 };
const RARE_COAT: Item = { id: 'strong:1', slot: 'armour', rarity: 'rare', tier: 3, name: 'Brave Plate Coat of Speed', power: 0, health: 52, speed: 7, luck: 0 };
export const strongLoadout = (hero: HeroId = 'knight'): Loadout => ({ ...startLoadout(hero), power: 5, health: 5, lantern: 2, items: [{ ...EPIC_BLADE }, { ...RARE_COAT }] });

export interface BotMemo {
  last: number;
  /** Things it gave up on (unreachable for a long time): 'c3', 'k5', 'd0'. */
  skip: Set<string>;
  goal: string;
  since: number;
}
export const newMemo = (): BotMemo => ({ last: 0, skip: new Set(), goal: '', since: 0 });

const dist = (ax: number, ay: number, bx: number, by: number) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));

interface Danger {
  x: number;
  y: number;
  r: number;
}

function dangers(s: RunState): Danger[] {
  const out: Danger[] = [];
  const b = s.boss;
  if (b && b.alive) for (const t of b.tele) if (t.damage > 0) out.push({ x: t.x, y: t.y, r: t.r + 0.5 });
  for (const k of s.critters) if (k.alive && k.kind === 'hopper' && k.act > 0) out.push({ x: k.ax, y: k.ay, r: HOP.r + 0.5 });
  // Shots and little fires sting only a bit: a careful player steps out of their way once health is low.
  if (s.hp >= s.maxHp * 0.3) return out;
  for (const sh of s.shots) {
    // Where the shot will be over the next second.
    for (let t = 0; t <= 1.0001; t += 0.25) out.push({ x: sh.x + sh.vx * t, y: sh.y + sh.vy * t, r: 0.8 });
  }
  for (const t of s.trails) out.push({ x: t.x, y: t.y, r: 0.7 });
  return out;
}

const inDanger = (ds: Danger[], x: number, y: number) => ds.some((d) => dist(d.x, d.y, x, y) < d.r);

export function botDecide(course: Course, s: RunState, memo: BotMemo): number {
  const hero = HEROES[s.hero];
  const ready = (k: 0 | 1) => s.step >= s.cooldowns[k];
  const awake = s.critters.filter((k) => !critterGone(k) && k.awake);
  const near = (r: number) => awake.filter((k) => dist(k.x, k.y, s.x, s.y) <= r).length;
  const b = s.boss;
  const bossNear = (r: number) => !!b && b.alive && b.awake && !b.hidden && dist(b.x, b.y, s.x, s.y) <= r + BOSSES[b.kind].r;

  if (s.hp < s.maxHp * 0.35 && s.potions > 0) return POTION;

  // Step out of harm's way.
  const ds = dangers(s);
  if (ds.length && inDanger(ds, s.x, s.y)) {
    const goalSafe = s.path.length > 0 && !inDanger(ds, s.path[s.path.length - 1].x, s.path[s.path.length - 1].y);
    if (!goalSafe) {
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const x = Math.round(s.x) + dx;
          const y = Math.round(s.y) + dy;
          if (!isWalkable(course, s, x, y) || inDanger(ds, x, y)) continue;
          if (s.critters.some((k) => !critterGone(k) && Math.round(k.x) === x && Math.round(k.y) === y)) continue;
          if (b && b.alive && !b.hidden && dist(b.x, b.y, x, y) < BOSSES[b.kind].r + 0.8) continue;
          const d = dist(x, y, s.x, s.y);
          if (d < bestD) {
            bestD = d;
            best = { x, y };
          }
        }
      }
      if (best) return makeTap(best.x, best.y);
    }
    return 0;
  }

  // Skills.
  if (hero.id === 'knight') {
    if (ready(0) && (near(1.8) >= 1 || bossNear(1.6))) return SKILL_1;
    if (ready(1) && s.target !== null && awake.some((k) => k.id === s.target && dist(k.x, k.y, s.x, s.y) > 2 && dist(k.x, k.y, s.x, s.y) < 5)) return SKILL_2;
  } else if (hero.id === 'mage') {
    if (ready(0) && (near(2.2) >= 1 || bossNear(2.2))) return SKILL_1;
    if (ready(1) && (near(1.1) >= 1 || bossNear(1.0)) && s.hp < s.maxHp * 0.8) return SKILL_2;
  } else {
    if (ready(1) && s.hp < s.maxHp * 0.6) return SKILL_2;
    if (ready(0) && (near(1.8) >= 1 || bossNear(1.8))) return SKILL_1;
  }

  // What's reachable now (doors as they are).
  const m = course.map;
  const here = flood(m.tiles, m.w, m.h, Math.round(s.x), Math.round(s.y), (j) => course.doors.some((d, i) => !s.doorsOpen[i] && d.ty * m.w + d.tx === j));
  const reach = (x: number, y: number) => here[Math.round(y) * m.w + Math.round(x)] >= 0;
  const walk = (x: number, y: number) => here[Math.round(y) * m.w + Math.round(x)];

  const want = (key: string, cmd: number): number => {
    if (memo.goal !== key) {
      memo.goal = key;
      memo.since = s.step;
    } else if (s.step - memo.since > 600) {
      // Stuck on this for 20 seconds: give up on it.
      memo.skip.add(key);
      memo.goal = '';
    }
    return cmd;
  };

  // Fight the nearest awake critter (that can be reached), or the boss.
  let foe: { id: number; d: number; x: number; y: number } | null = null;
  for (const k of awake) {
    if (memo.skip.has(`k${k.id}`) || !reach(k.x, k.y)) continue;
    const d = dist(k.x, k.y, s.x, s.y);
    if (d <= 9 && (!foe || d < foe.d)) foe = { id: k.id, d, x: k.x, y: k.y };
  }
  if (foe) {
    if (s.target === foe.id || (s.target !== null && s.target !== BOSS_TARGET && awake.some((k) => k.id === s.target && dist(k.x, k.y, s.x, s.y) < foe!.d + 1))) return 0;
    return want(`k${foe.id}`, makeTap(foe.x, foe.y));
  }
  if (b && b.alive && b.awake && !b.hidden) {
    // A ring is about to land between the hero and the boss: wait outside it rather than walk in.
    const bd = dist(b.x, b.y, s.x, s.y);
    const inRange = bd - BOSSES[b.kind].r <= s.range;
    let blocked = false;
    for (let t = 0.5; t < bd && !blocked; t += 0.5) blocked = inDanger(ds, s.x + ((b.x - s.x) * t) / bd, s.y + ((b.y - s.y) * t) / bd);
    if (s.target === BOSS_TARGET) return blocked && !inRange && s.path.length > 0 ? makeTap(s.x, s.y) : 0;
    return inRange || !blocked ? want('boss', makeTap(b.x, b.y)) : 0;
  }
  if (s.target !== null) return 0;

  // Chests (a boss chest once the boss is down).
  let goal: { key: string; x: number; y: number; d: number } | null = null;
  const consider = (key: string, x: number, y: number) => {
    if (memo.skip.has(key)) return;
    const d = walk(x, y);
    if (d >= 0 && (!goal || d < goal.d)) goal = { key, x, y, d };
  };
  course.chests.forEach((ch, i) => {
    const locked = !!course.boss && i === course.chests.length - 1 && !!b?.alive;
    if (!s.chestsOpen[i] && !locked) consider(`c${i}`, ch.tx, ch.ty);
  });
  if (!goal) for (const k of s.critters) if (!critterGone(k) && !k.awake) consider(`k${k.id}`, k.x, k.y);
  if (!goal) {
    course.doors.forEach((d, i) => {
      if (s.doorsOpen[i] || memo.skip.has(`d${i}`)) return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = d.tx + dx;
        const y = d.ty + dy;
        const w = walk(x, y);
        if (w >= 0 && (!goal || w < goal.d)) goal = { key: `d${i}`, x: d.tx, y: d.ty, d: w };
      }
    });
  }
  if (!goal && b && b.alive) consider('boss-room', b.x, b.y);
  if (!goal && s.stairsShown) consider('stairs', course.stairs.tx, course.stairs.ty);
  const g = goal as { key: string; x: number; y: number; d: number } | null;
  if (!g) return 0;
  const tap = makeTap(g.x, g.y);
  // Already on the way there: no new command.
  if (memo.goal === g.key && (s.path.length > 0 || s.intent !== null)) return want(g.key, 0);
  return want(g.key, tap);
}

export function botRun(course: Course, loadout: Loadout, opts: BotOptions = {}): BotResult {
  const s = newRun(course, loadout, { seed: opts.seed ?? '123456789', firstRun: opts.firstRun, maths: opts.maths });
  const right = opts.right !== false;
  const rights = Array.from({ length: course.slots.total }, () => right);
  const every = opts.every ?? 5;
  const maxSteps = opts.maxSteps ?? Infinity;
  const memo = newMemo();
  const cmds: Array<[number, number]> = [];
  while (s.outcome === 'playing' && s.step < maxSteps) {
    let cmd = 0;
    if (s.step % every === 0) cmd = botDecide(course, s, memo);
    if (cmd) cmds.push([s.step, cmd]);
    stepRun(course, s, cmd, { events: false });
    for (let guard = 0; s.pending && guard < 10; guard++) resolveQuestion(course, s, right);
  }
  return { cmds, state: s, rights };
}
