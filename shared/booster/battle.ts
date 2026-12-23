/**
 * A Booster Draft battle (docs/BOOSTER-PLAN.md): two lines meet and the front ones bump until one line has nobody left. Nobody
 * steers it. The same lines and seed always give the same battle, in whole numbers only, so the class's room and every
 * device work it out for themselves and see the same thing: only the two lines and the seed are ever sent.
 */
import { CARDS, CHEER_AT, TEAMS, type Trick, type Who } from './cards';

/** A creature in a pupil's army: which card, its level (1 to 3), and the bump and hearts it has grown for keeps. */
export interface Pal { c: number; l: number; b: number; h: number }
export type Line = Pal[];

export const MOST_LEVEL = 3;
const LEVEL = [1, 1.7, 2.4];
export const palBump = (p: Pal) => Math.round(CARDS[p.c].bump * LEVEL[p.l - 1]) + p.b;
export const palHearts = (p: Pal) => Math.round(CARDS[p.c].hearts * LEVEL[p.l - 1]) + p.h;

/** One in the battle now. `id` stays the same all battle; `card` is null for a little one that popped up. */
export interface Fighter { id: number; card: number; mini: boolean; l: number; bump: number; hearts: number; bubble: boolean; tough: number }
export type Side = 0 | 1;
export interface Step {
  /** cheer: a team's cheer wakes. meet: both front ones bump. The rest are tricks. out: these leave. end: it's over. */
  kind: 'meet' | 'cheer' | 'bump' | 'quick' | 'zap' | 'grow' | 'bubble' | 'pop' | 'out' | 'end';
  /** Who did it (a fighter's id), or for a cheer the team. */
  by?: number;
  side?: Side;
  /** Who it happened to, and how much (hearts lost, below 0; or grown). */
  on?: { id: number; n: number; blocked?: boolean }[];
  /** Both lines after it, front first. */
  lines: [Fighter[], Fighter[]];
}
export interface Battle { steps: Step[]; winner: Side | null; standing: [number, number] }

export interface BattleOptions {
  /** Everyone starts with a bubble. */
  bubbles?: boolean;
  /** The back of each line goes first. */
  topsy?: boolean;
  /** This team starts with +1/+1. */
  loved?: number;
}

/** After this many bumps everyone is worn out: each bump hits harder and harder, so a battle always ends. */
const TIRED_AT = 14;
const MOST_IN_LINE = 9;

export function battle(a: Line, b: Line, seed: number, o: BattleOptions = {}): Battle {
  let r = seed >>> 0 || 1;
  const random = () => {
    r = (r + 0x6d2b79f5) >>> 0;
    let t = Math.imul(r ^ (r >>> 15), 1 | r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let next = 1;
  const make = (p: Pal): Fighter => {
    const more = CARDS[p.c].team === o.loved ? 1 : 0;
    return { id: next++, card: p.c, mini: false, l: p.l, bump: palBump(p) + more, hearts: palHearts(p) + more, bubble: !!o.bubbles, tough: (CARDS[p.c].tough ?? 0) * p.l };
  };
  const order = (l: Line) => (o.topsy ? [...l].reverse() : l);
  const lines: [Fighter[], Fighter[]] = [order(a).map(make), order(b).map(make)];
  const steps: Step[] = [];
  const shot = (): [Fighter[], Fighter[]] => [lines[0].map((f) => ({ ...f })), lines[1].map((f) => ({ ...f }))];
  const say = (s: Omit<Step, 'lines'>) => steps.push({ ...s, lines: shot() });
  const team = (f: Fighter) => CARDS[f.card].team;
  /** Hurt by something, waiting for its trick. */
  let sore: [Side, Fighter][] = [];

  const hit = (side: Side, f: Fighter, n: number): { id: number; n: number; blocked?: boolean } => {
    if (f.bubble) {
      f.bubble = false;
      return { id: f.id, n: 0, blocked: true };
    }
    const took = Math.max(1, n - f.tough);
    f.hearts -= took;
    sore.push([side, f]);
    return { id: f.id, n: -took };
  };
  const other = (s: Side): Side => (s === 0 ? 1 : 0);
  const targets = (side: Side, f: Fighter, who: Who, at: number): [Side, Fighter][] => {
    const mine = lines[side].filter((x) => x.hearts > 0);
    const foes = lines[other(side)].filter((x) => x.hearts > 0);
    const one = (l: Fighter[], x: Fighter | undefined): [Side, Fighter][] => (x ? [[l === mine ? side : other(side), x]] : []);
    switch (who) {
      case 'me': return [[side, f]];
      case 'next': return one(mine, lines[side].slice(at + 1).find((x) => x.hearts > 0));
      case 'all': return mine.filter((x) => x !== f).map((x) => [side, x]);
      case 'team': return mine.filter((x) => x !== f && team(x) === team(f)).map((x) => [side, x]);
      case 'any': return one(foes, foes[Math.floor(random() * foes.length)]);
      case 'foe': return one(foes, foes[0]);
      case 'last': return one(foes, foes[foes.length - 1]);
      case 'foes': return foes.map((x) => [other(side), x]);
    }
  };
  const trick = (side: Side, f: Fighter, when: Trick['when']) => {
    const t = CARDS[f.card].trick;
    if (f.mini || !t || t.when !== when) return;
    const at = lines[side].indexOf(f);
    if (t.do === 'pop') {
      if (lines[side].length >= MOST_IN_LINE) return;
      const mini: Fighter = { id: next++, card: f.card, mini: true, l: 1, bump: (t.bump ?? 1) * f.l, hearts: (t.hearts ?? 1) * f.l, bubble: false, tough: 0 };
      lines[side].splice(at + 1, 0, mini);
      say({ kind: 'pop', by: f.id, side, on: [{ id: mini.id, n: 0 }] });
      return;
    }
    const to = targets(side, f, t.who ?? 'me', at);
    if (!to.length) return;
    if (t.do === 'zap') say({ kind: 'zap', by: f.id, side, on: to.map(([s, x]) => hit(s, x, (t.n ?? 1) * f.l)) });
    else if (t.do === 'bubble') {
      const dry = to.filter(([, x]) => !x.bubble);
      if (!dry.length) return;
      for (const [, x] of dry) x.bubble = true;
      say({ kind: 'bubble', by: f.id, side, on: dry.map(([, x]) => ({ id: x.id, n: 0 })) });
    } else if (t.do === 'grow') {
      for (const [, x] of to) {
        x.bump += (t.bump ?? 0) * f.l;
        x.hearts += (t.hearts ?? 0) * f.l;
      }
      say({ kind: 'grow', by: f.id, side, on: to.map(([, x]) => ({ id: x.id, n: ((t.bump ?? 0) + (t.hearts ?? 0)) * f.l })) });
    }
  };
  /** Tricks for being hurt, then going out, until everything has settled. */
  const settle = () => {
    for (let guard = 0; guard < 60; guard++) {
      if (sore.length) {
        const now = sore;
        sore = [];
        for (const [s, f] of now) if (f.hearts > 0) trick(s, f, 'hurt');
        continue;
      }
      const gone = ([0, 1] as const).flatMap((s) => lines[s].filter((f) => f.hearts <= 0).map((f): [Side, Fighter] => [s, f]));
      if (!gone.length) return;
      for (const [s, f] of gone) trick(s, f, 'out');
      // Their own tricks first, then they leave together and their friends notice.
      const left = gone.filter(([s, f]) => lines[s].includes(f));
      for (const [s, f] of left) lines[s].splice(lines[s].indexOf(f), 1);
      say({ kind: 'out', on: left.map(([, f]) => ({ id: f.id, n: 0 })) });
      for (const [s] of left) for (const f of [...lines[s]]) if (f.hearts > 0) trick(s, f, 'friend');
    }
  };

  say({ kind: 'meet' });
  // Team cheers, then the "when the battle starts" tricks, front to back, the two sides taking turns.
  const first: Side = random() < 0.5 ? 0 : 1;
  for (const s of [first, other(first)]) {
    TEAMS.forEach((_, k) => {
      const many = lines[s].filter((f) => !f.mini && team(f) === k);
      const big = many.length >= CHEER_AT[1];
      if (many.length < CHEER_AT[0]) return;
      const mine = lines[s];
      let on: Step['on'] = [];
      if (k === 0) on = mine.map((f) => { f.hearts += big ? 3 : 1; return { id: f.id, n: big ? 3 : 1 }; });
      else if (k === 1) on = mine.slice(0, big ? 4 : 1).map((f) => { f.bubble = true; return { id: f.id, n: 0 }; });
      else if (k === 2) {
        const foes = lines[other(s)].filter((f) => f.hearts > 0);
        for (let i = 0; i < (big ? 3 : 1) && foes.length; i++) on.push(hit(other(s), foes.splice(Math.floor(random() * foes.length), 1)[0], 2));
      } else if (k === 3) on = (big ? mine : many).map((f) => { f.tough += 1; return { id: f.id, n: 0 }; });
      else if (k === 4) {
        const ghost: Fighter = { id: next++, card: many[0].card, mini: true, l: 1, bump: big ? 5 : 2, hearts: big ? 5 : 2, bubble: false, tough: 0 };
        mine.push(ghost);
        on = [{ id: ghost.id, n: 0 }];
      } else on = many.map((f) => { f.bump += big ? 3 : 1; return { id: f.id, n: big ? 3 : 1 }; });
      say({ kind: 'cheer', by: k, side: s, on });
    });
  }
  settle();
  const starters: [Side, Fighter][] = [];
  for (let i = 0; i < MOST_IN_LINE; i++) for (const s of [first, other(first)]) if (lines[s][i]) starters.push([s, lines[s][i]]);
  for (const [s, f] of starters) if (f.hearts > 0 && lines[s].includes(f)) {
    trick(s, f, 'start');
    settle();
  }

  const stepped = new Set<number>();
  for (let n = 1; lines[0].length && lines[1].length && n < 60; n++) {
    for (const s of [first, other(first)]) {
      const f = lines[s][0];
      if (f && !stepped.has(f.id)) {
        stepped.add(f.id);
        trick(s, f, 'front');
      }
    }
    settle();
    if (!lines[0].length || !lines[1].length) break;
    const [x, y] = [lines[0][0], lines[1][0]];
    const tired = Math.max(0, n - TIRED_AT);
    const quick = (f: Fighter) => !f.mini && !!CARDS[f.card].quick;
    const strike = (s: Side, f: Fighter, foe: Fighter) => {
      const on = [hit(other(s), foe, f.bump + tired)];
      const splash = f.mini ? 0 : (CARDS[f.card].splash ?? 0) * f.l;
      const behind = lines[other(s)][1];
      if (splash && behind) on.push(hit(other(s), behind, splash));
      return on;
    };
    if (quick(x) !== quick(y)) {
      const s: Side = quick(x) ? 0 : 1;
      const [f, foe] = s === 0 ? [x, y] : [y, x];
      say({ kind: 'quick', by: f.id, side: s, on: strike(s, f, foe) });
      if (foe.hearts > 0) say({ kind: 'bump', by: foe.id, side: other(s), on: strike(other(s), foe, f) });
    } else {
      const on = [...strike(0, x, y), ...strike(1, y, x)];
      say({ kind: 'bump', on });
    }
    for (const [s, f] of [[0, x], [1, y]] as [Side, Fighter][]) if (f.hearts > 0) trick(s, f, 'bump');
    settle();
  }
  const standing: [number, number] = [lines[0].length, lines[1].length];
  const sum = (l: Fighter[]) => l.reduce((t, f) => t + f.hearts, 0);
  const lead = sum(lines[0]) - sum(lines[1]);
  const winner: Side | null = !standing[0] && !standing[1] ? null : !standing[1] ? 0 : !standing[0] ? 1 : lead > 0 ? 0 : lead < 0 ? 1 : null;
  say({ kind: 'end' });
  return { steps, winner, standing };
}

/** What a line keeps after a battle: the "after every battle" tricks. */
export function growAfter(line: Line) {
  line.forEach((p, i) => {
    const t = CARDS[p.c].trick;
    if (t?.when !== 'after') return;
    line.forEach((q, j) => {
      if (t.who === 'me' ? j !== i : j === i) return;
      q.b += (t.bump ?? 0) * p.l;
      q.h += (t.hearts ?? 0) * p.l;
    });
  });
}

/** Keeps a card: two the same join up and gain a level, keeping everything they had grown. True if they joined. */
export function joinUp(line: Line, bench: Line, most: number, c: number, l = 1): boolean {
  const same = [...line, ...bench].find((p) => p.c === c && p.l + l <= MOST_LEVEL);
  if (same) {
    same.l += l;
    return true;
  }
  (line.length < most ? line : bench).push({ c, l, b: 0, h: 0 });
  return false;
}
