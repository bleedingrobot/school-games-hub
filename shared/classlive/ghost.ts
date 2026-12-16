/**
 * Ghost Tag (Class Live activity `ghost`, docs/GHOST-PLAN.md): every pupil runs their own avatar around a spooky map.
 * A few start each round as ghosts; a ghost that touches a pupil turns them into a ghost too. Before each round there
 * is a short power-up time: everyone answers their own questions and each right answer earns one power-up (at most
 * MAX_CHARGES). During the chase there are no questions: a tap uses a power-up (pupils: vanish or frost bomb; ghosts:
 * speed dash or lantern). James, 16 Dec 2026 NZ: there was no time to answer while being chased. The round ends with
 * the last one standing (or the survivors when its time is up); then new ghosts are picked. Pure rules: the server (shared/classlive/server.ts) and the screens share them.
 *
 * Times are ms since the session started. Positions are board units (a unit square), as Four Corners.
 *
 * Tagging and lag: pupils' devices save their spot every 0.4 s (0.25 s with a ghost near) through the database, and
 * the big screen asks the server to check for tags about twice a second. A tag counts when a ghost's saved spot and a
 * pupil's saved spot are within TAG_R; TAG_R is a little bigger than two touching avatars, so a catch that looked
 * right on the screen counts even with the spots a moment old.
 */
import { rollerAt, type Circle, type Roller, type Spot, type Teleport } from './corners';

export const MAPS = ['graveyard', 'mansion', 'pumpkin', 'ship'] as const;
export type GhostMap = (typeof MAPS)[number];

export const POWERS = ['shield', 'boots', 'freeze'] as const;
export type GhostPower = (typeof POWERS)[number];

export const MECHANICS = ['items', 'teleport', 'slow', 'fog', 'bats'] as const;
export type GhostMechanic = (typeof MECHANICS)[number];
/** The round each mechanic first comes in (James, 25 Nov 2026 NZ: extras unlocked round by round). */
export const UNLOCK: Record<GhostMechanic, number> = { items: 2, teleport: 3, slow: 4, fog: 5, bats: 6 };

/** Each map's own words for the same things. */
export const MAP_WORDS: Record<GhostMap, { name: string; crypt: string; stone: string; stones: string; slow: string; teleport: string; bats: string; fog: string }> = {
  graveyard: { name: 'Moonlit Graveyard', crypt: 'the crypt', stone: 'Tombstone', stones: 'Tombstones', slow: 'Cobwebs', teleport: 'Open grave', bats: 'Bat swarm', fog: 'Graveyard fog' },
  mansion: { name: 'Haunted Mansion', crypt: 'the old fireplace', stone: 'Armchair', stones: 'Armchairs', slow: 'Spilled potion', teleport: 'Magic mirror', bats: 'Flying books', fog: 'Dust cloud' },
  pumpkin: { name: 'Pumpkin Patch', crypt: 'the scarecrow', stone: 'Giant pumpkin', stones: 'Giant pumpkins', slow: 'Sticky mud', teleport: 'Hollow log', bats: 'Crow flock', fog: 'Night mist' },
  ship: { name: 'Ghost Ship', crypt: "the captain's wheel", stone: 'Barrel', stones: 'Barrels', slow: 'Slimy seaweed', teleport: 'Trapdoor', bats: 'Ghost gulls', fog: 'Sea fog' },
};

export const POWER_WORDS: Record<GhostPower, { name: string; emoji: string; how: string }> = {
  shield: { name: 'Garlic shield', emoji: '🧄', how: 'A ghost that touches you bounces off once.' },
  boots: { name: 'Speed boots', emoji: '👟', how: 'You run faster for a few seconds.' },
  freeze: { name: 'Frost bomb', emoji: '❄️', how: 'Ghosts near you freeze solid for a moment.' },
};

/** Power-ups earned before a round and used with a tap during it (16 Dec 2026). Pupils and ghosts have their own two. */
export const USES = ['vanish', 'freeze', 'dash', 'lantern'] as const;
export type GhostUse = (typeof USES)[number];
export const RUNNER_USES: readonly GhostUse[] = ['vanish', 'freeze'];
export const GHOST_USES: readonly GhostUse[] = ['dash', 'lantern'];
export const USE_WORDS: Record<GhostUse, { name: string; emoji: string; how: string }> = {
  vanish: { name: 'Vanish', emoji: '✨', how: 'Invisible for 5 seconds. Ghosts can’t catch you.' },
  freeze: { name: 'Frost bomb', emoji: '❄️', how: 'Ghosts near you freeze for a moment.' },
  dash: { name: 'Ghost dash', emoji: '💨', how: 'A burst of speed for 3 seconds.' },
  lantern: { name: 'Lantern', emoji: '🏮', how: 'See and catch invisible players near you.' },
};
/** Most power-ups a player can earn in one round's power-up time. */
export const MAX_CHARGES = 3;
/** The power-up time before each round, in seconds: the teacher picks (30 recommended). */
export const ASK_CHOICES = [20, 30, 45] as const;
export const ASK_S = 30;
export const askSecondsOf = (v: unknown) => ((ASK_CHOICES as readonly number[]).includes(v as number) ? (v as number) : ASK_S);

// ---- Sizes and speeds ----

export const AVATAR_R = 0.03;
/** A ghost this close (centre to centre) catches you. Two touching avatars are 0.06 apart. */
export const TAG_R = 0.07;
/** Pupils' and ghosts' speeds, board widths a second. */
export const SPEED = 0.28;
export const GHOST_SPEED = 0.265;
export const DASH = 1.55;
export const BOOTS = 1.35;
export const SLOW = 0.5;
/** The database's clamp (classlive_activities.max_speed) allows this much, with slack (a bat knock is faster, briefly). */
export const MAX_SPEED = 0.6;
export const GRAB_R = 0.06;
/** A grab is checked against the saved spot, which can be a moment behind. */
export const GRAB_SLACK = 0.07;
export const TELEPORT_R = 0.04;
/** How wide the map is, in map heights: widescreen, so it fills a projector (26 Nov 2026). Games made before are square (1). */
export const GHOST_W = 1.6;
export const CRYPT: Circle = { x: 0.5, y: 0.5, r: 0.09 };
/** The crypt, in the middle of a map `w` wide. */
export const cryptOf = (w = 1): Circle => ({ ...CRYPT, x: w / 2 });
export const KNOCK_SPEED = 0.8;
export const KNOCK_MS = 500;

// ---- Times ----

/** From the power-up time ending (or the round being made) to the ghosts being let out of the crypt. */
export const READY_MS = 4000;
/** Longest a round runs once the ghosts are out. */
export const ROUND_MS = 90_000;
/** The end-of-round show (who won), before the next round is made. */
export const SHOW_MS = 6500;
/** A new ghost rises for this long before it can catch anyone. */
export const RISE_MS = 1500;
/** Invisible after a right answer (James's pick on the card, 25 Nov 2026 NZ: 5 s recommended). */
export const HIDE_MS = 5000;
/** A garlic shield's bounce: invisible this long, so the same ghost can't catch you straight away. */
export const BOUNCE_MS = 2000;
export const DASH_MS = 3000;
export const LANTERN_MS = 3500;
export const LANTERN_R = 0.28;
export const BOOTS_MS = 5000;
export const FREEZE_MS = 2500;
export const FREEZE_R = 0.25;
/** Least time between two answers (a wrong one too). */
export const ANSWER_GAP_MS = 1200;
/** Between two taps of a power-up button (so a double tap doesn't use two). */
export const USE_GAP_MS = 600;

/** Ghosts at the start of a round: one for every 10 pupils (James, 25 Nov 2026 NZ), at least 1, never everyone. */
export const ghostCount = (players: number) => (players < 2 ? 0 : Math.max(1, Math.min(players - 1, Math.ceil(players / 10))));

// ---- The game ----

export interface GhostItem extends Spot { id: number; power: GhostPower; by: string | null }

export interface GhostRound {
  n: number;
  /** The round was made (pupils placed); power-up time until `askTo`, then ghosts are let out at `startAt`. */
  readyAt: number;
  /** The end of the power-up time (questions); missing in games made before 16 Dec 2026. */
  askTo?: number;
  startAt: number;
  /** The round's time runs out here (survivors win). */
  endAt: number;
  /** Ghosts at the start. */
  starters: string[];
  /** The map's width (height 1); missing in square games made before 26 Nov 2026. */
  w?: number;
  /** Pupils (not ghosts) at the start. */
  humans: number;
  stones: Circle[];
  slows: Circle[];
  teleports: Teleport[];
  bats: Roller[];
  fog: boolean;
  items: GhostItem[];
  /** Set when the round ends. `winners`: the last one standing, or everyone not caught when the time ran out. */
  done: null | { at: number; why: 'last' | 'time' | 'all'; winners: string[] };
  /** When the end-of-round show finishes (the next round is made). */
  showEnd: number | null;
}

export interface GhostMine {
  ghost: boolean;
  /** Session time they were caught this round, and who by. */
  caughtAt: number | null;
  caughtBy: string | null;
  /** Invisible until (session time). */
  hideTo: number;
  dashTo: number;
  lanternTo: number;
  frozenTo: number;
  bootsTo: number;
  shield: boolean;
  /** Ghost right answers alternate: even a dash, odd a lantern (games before 16 Dec 2026). */
  ghostRight: number;
  /** Power-ups earned this round and not used yet. */
  charges: number;
  /** Power-ups earned this round (at most MAX_CHARGES). */
  earned: number;
  /** When they last used one (session time). */
  usedAt: number;
  /** Power-ups used, all game. */
  uses: number;
  spot: Spot;
  /** Bumped each time the server moves them (a new round); their device snaps to `spot`. */
  placed: number;
  lastAt: number;
  answered: number;
  right: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  /** Pupils they caught as a ghost (all game). */
  tags: number;
  /** Rounds won: the last one standing, or not caught when the time ran out. */
  crowns: number;
  /** Rounds they were caught in. */
  caught: number;
  /** Rounds they started as a ghost. */
  starts: number;
  vanishes: number;
  grabs: number;
  shieldSaves: number;
  /** Time not caught in rounds (ms), all game. */
  aliveMs: number;
  /** How their last finished round went. */
  last: 'last' | 'survived' | 'caught' | 'ghost' | null;
}

export interface GhostGame {
  kind: 'ghost';
  map: GhostMap;
  /** The map's width (height 1); missing in square games made before 26 Nov 2026. */
  w?: number;
  /** The power-up time before each round (ms); missing in games made before 16 Dec 2026. */
  askMs?: number;
  round: GhostRound | null;
  mine: Record<string, GhostMine>;
  nextItem: number;
}

export type GhostEvent =
  | { type: 'g_round'; t: number; n: number; starters: string[] }
  | { type: 'g_hunt'; t: number; n: number }
  | { type: 'g_tag'; t: number; pupil: string; by: string }
  | { type: 'g_bounce'; t: number; pupil: string; by: string }
  | { type: 'g_vanish'; t: number; pupil: string }
  | { type: 'g_dash'; t: number; pupil: string }
  | { type: 'g_lantern'; t: number; pupil: string }
  | { type: 'g_grab'; t: number; pupil: string; power: GhostPower; froze: number }
  | { type: 'g_frost'; t: number; pupil: string; froze: number }
  | { type: 'g_end'; t: number; n: number; why: 'last' | 'time' | 'all'; winners: string[] };

const dist = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp01 = (v: number) => Math.min(1 - AVATAR_R, Math.max(AVATAR_R, v));
const clampW = (v: number, w: number) => Math.min(w - AVATAR_R, Math.max(AVATAR_R, v));
/** A round's (or game's) map width. */
export const widthOf = (x: { w?: number } | null | undefined) => x?.w ?? 1;
const pick = <T>(list: readonly T[], random: () => number): T => list[Math.floor(random() * list.length) % list.length];

export function newGhost(map: GhostMap, askS: number = ASK_S): GhostGame {
  return { kind: 'ghost', map, w: GHOST_W, askMs: askSecondsOf(askS) * 1000, round: null, mine: {}, nextItem: 1 };
}

/** A spot round the edge of the map, spread by number (pupils start here). */
export function edgeSpot(i: number, of: number, w = 1): Spot {
  const a = (i / Math.max(1, of)) * Math.PI * 2 + 0.4;
  const r = 0.36 + (i % 2) * 0.05;
  return { x: clampW(w / 2 + Math.cos(a) * (r + (w - 1) / 2), w), y: clamp01(0.5 + Math.sin(a) * r) };
}

/** A seat in the crypt (ghosts start here). */
export function cryptSpot(i: number, of: number, w = 1): Spot {
  if (of <= 1) return { x: w / 2, y: 0.5 };
  const a = (i / of) * Math.PI * 2;
  return { x: w / 2 + Math.cos(a) * CRYPT.r * 0.55, y: 0.5 + Math.sin(a) * CRYPT.r * 0.55 };
}

export function freshMine(i: number, of = 30, w = 1): GhostMine {
  return {
    ghost: false, caughtAt: null, caughtBy: null, hideTo: 0, dashTo: 0, lanternTo: 0, frozenTo: 0, bootsTo: 0, shield: false, ghostRight: 0,
    charges: 0, earned: 0, usedAt: -USE_GAP_MS, uses: 0,
    spot: edgeSpot(i, of, w), placed: 0, lastAt: -ANSWER_GAP_MS, answered: 0, right: 0, wrong: 0, streak: 0, bestStreak: 0,
    tags: 0, crowns: 0, caught: 0, starts: 0, vanishes: 0, grabs: 0, shieldSaves: 0, aliveMs: 0, last: null,
  };
}

/** Which mechanics a round has: each new one on its unlock round (with an earlier one sometimes), then a mix of 2 to 4. */
export function mechanicsFor(n: number, random: () => number): Set<GhostMechanic> {
  const open = MECHANICS.filter((m) => UNLOCK[m] <= n);
  const fresh = MECHANICS.find((m) => UNLOCK[m] === n);
  const out = new Set<GhostMechanic>();
  if (fresh) {
    out.add(fresh);
    const old = open.filter((m) => m !== fresh);
    if (old.length && random() < 0.5) out.add(pick(old, random));
    if (open.includes('items') && random() < 0.7) out.add('items');
    return out;
  }
  if (!open.length) return out;
  const want = Math.min(open.length, 2 + Math.floor(random() * 3));
  const pool = [...open];
  while (out.size < want && pool.length) out.add(pool.splice(Math.floor(random() * pool.length) % pool.length, 1)[0]);
  return out;
}

/** A clear spot for something new: away from the crypt, the edge and what is already placed. */
function openSpot(random: () => number, taken: Circle[], r: number, w = 1): Spot {
  const crypt = cryptOf(w);
  for (let i = 0; i < 30; i++) {
    const p = { x: 0.1 + random() * (w - 0.2), y: 0.1 + random() * 0.8 };
    if (dist(p, crypt) < crypt.r + r + 0.05) continue;
    if (taken.some((c) => dist(c, p) < c.r + r + 0.04)) continue;
    return p;
  }
  return { x: 0.2 + random() * (w - 0.4), y: 0.15 };
}

/** Who starts as a ghost: those who started fewest times so far, then at random. */
export function pickStarters(g: GhostGame, order: string[], random: () => number): string[] {
  const k = ghostCount(order.length);
  const shuffled = order.map((id) => ({ id, s: g.mine[id]?.starts ?? 0, r: random() })).sort((a, b) => a.s - b.s || a.r - b.r);
  return shuffled.slice(0, k).map((x) => x.id);
}

/** A new round: everyone is a pupil again but the starters, pupils round the edge, ghosts in the crypt. */
export function makeRound(g: GhostGame, n: number, readyAt: number, order: string[], random: () => number): GhostRound {
  const has = mechanicsFor(n, random);
  const w = widthOf(g);
  // A wider map gets more of everything, so it isn't empty.
  const more = (k: number) => Math.round(k * w);
  const stones: Circle[] = [];
  const count = more(6 + Math.floor(random() * 3));
  for (let i = 0; i < count; i++) {
    const r = 0.035 + random() * 0.025;
    stones.push({ ...openSpot(random, stones, r, w), r });
  }
  const slows: Circle[] = has.has('slow') ? Array.from({ length: w > 1.2 ? 3 : 2 }, () => ({ ...openSpot(random, stones, 0.09, w), r: 0.08 + random() * 0.03 })) : [];
  const teleports: Teleport[] = [];
  if (has.has('teleport')) {
    const along = 0.25 + random() * 0.5;
    teleports.push(random() < 0.5 ? { a: { x: 0.07, y: along }, b: { x: w - 0.07, y: 1 - along } } : { a: { x: along * w, y: 0.07 }, b: { x: (1 - along) * w, y: 0.93 } });
  }
  const bats: Roller[] = [];
  if (has.has('bats')) {
    const x = random() < 0.5;
    bats.push(x ? { axis: 'x', at: 0.2 + random() * 0.6, r: 0.06, periodMs: Math.round((5000 + Math.floor(random() * 2000)) * w), ...(w !== 1 ? { span: w } : {}) }
      : { axis: 'y', at: (0.2 + random() * 0.6) * w, r: 0.06, periodMs: 5000 + Math.floor(random() * 2000) });
    // A second flock on a wide map, on the other side of the crypt.
    if (w > 1.2) {
      const first = bats[0];
      bats.push(first.axis === 'y' ? { ...first, at: w - first.at, periodMs: first.periodMs + 700 } : { axis: 'y', at: (first.at < 0.5 ? 0.25 : 0.75) * w, r: 0.06, periodMs: 5600 });
    }
  }
  const items: GhostItem[] = [];
  if (has.has('items')) {
    const k = Math.max(2, Math.min(more(7), Math.round((order.length / 6) * w)));
    const taken = [...stones, ...slows];
    for (let i = 0; i < k; i++) {
      const p = openSpot(random, taken, GRAB_R, w);
      taken.push({ ...p, r: GRAB_R });
      items.push({ id: g.nextItem++, power: pick(POWERS, random), by: null, ...p });
    }
  }
  const starters = pickStarters(g, order, random);
  const humans = order.filter((id) => !starters.includes(id));
  order.forEach((id) => {
    const m = (g.mine[id] ??= freshMine(order.indexOf(id), order.length));
    const ghost = starters.includes(id);
    // Power-ups are earned fresh each round (unused ones don't carry over).
    Object.assign(m, { ghost, caughtAt: null, caughtBy: null, hideTo: 0, dashTo: 0, lanternTo: 0, frozenTo: 0, bootsTo: 0, shield: false, charges: 0, earned: 0, lastAt: -ANSWER_GAP_MS });
    if (ghost) m.starts++;
    m.spot = ghost ? cryptSpot(starters.indexOf(id), starters.length, w) : edgeSpot(humans.indexOf(id), humans.length, w);
    // Off a stone.
    for (const s of stones) if (dist(m.spot, s) < s.r + AVATAR_R) m.spot = { x: clampW(m.spot.x, w), y: clamp01(s.y + (m.spot.y < s.y ? -1 : 1) * (s.r + AVATAR_R + 0.005)) };
    m.placed++;
  });
  const askMs = g.askMs ?? 0;
  const startAt = readyAt + askMs + READY_MS;
  return {
    n, readyAt, ...(askMs ? { askTo: readyAt + askMs } : {}), startAt, endAt: startAt + ROUND_MS, starters, ...(w !== 1 ? { w } : {}), humans: humans.length,
    stones, slows, teleports, bats, fog: has.has('fog'), items, done: null, showEnd: null,
  };
}

export const isHidden = (m: GhostMine | undefined, t: number) => !!m && !m.ghost && m.hideTo > t;
export const isFrozen = (m: GhostMine | undefined, t: number) => !!m && m.ghost && m.frozenTo > t;
/** A ghost that can catch: out of the crypt, risen, not frozen. */
export const canCatch = (m: GhostMine | undefined, t: number) => !!m && m.ghost && (m.caughtAt === null || t - m.caughtAt >= RISE_MS) && m.frozenTo <= t;
export const alive = (g: GhostGame, order: string[]) => order.filter((id) => g.mine[id] && !g.mine[id].ghost);

/** The server needs the saved spots: a hunt is on. */
export const needsPositions = (g: GhostGame, t: number) => !!g.round && !g.round.done && t >= g.round.startAt;

/** The game can end: no round, or the last round's show is over. */
export const ghostDone = (g: GhostGame, t: number) => !g.round || (g.round.done !== null && g.round.showEnd !== null && t >= g.round.showEnd);

/** The next time the game moves on by itself (ghosts out, time up, the next round), or null. */
export function nextDeadline(g: GhostGame, startedAt: number | null): number | null {
  if (startedAt === null) return null;
  const r = g.round;
  if (!r) return 0;
  if (r.done) return r.showEnd;
  return r.endAt;
}

/**
 * Moves the game on at time t: the first round, ghosts let out, tags (from the saved spots), the round's end, the
 * next round. `last`: the session's time is up, so a round that is on ends now and no new one starts.
 */
export function advance(g: GhostGame, t: number, order: string[], positions: Record<string, Spot>, random: () => number, last = false): GhostEvent[] {
  const events: GhostEvent[] = [];
  const begin = (readyAt: number) => {
    if (order.length < 2 || last) return;
    const n = (g.round?.n ?? 0) + 1;
    g.round = makeRound(g, n, readyAt, order, random);
    events.push({ type: 'g_round', t, n, starters: [...g.round.starters] });
  };
  if (!g.round) {
    begin(t);
    return events;
  }
  const r = g.round;
  if (!r.done) {
    if (t >= r.startAt) {
      // Spots: what devices saved, else where the server last put them.
      for (const id of order) {
        const p = positions[id];
        if (p && g.mine[id]) g.mine[id].spot = { x: p.x, y: p.y };
      }
      events.push(...tags(g, r, t, order));
    }
    const left = alive(g, order);
    if (!r.done) {
      if (r.humans >= 2 && left.length <= 1) endRound(g, r, t, left.length ? 'last' : 'all', left, order, events);
      else if (r.humans < 2 && left.length === 0) endRound(g, r, t, 'all', [], order, events);
      // The session's time ran out before the chase began: the round stops with no winners.
      else if (t >= r.endAt || last) endRound(g, r, Math.min(t, r.endAt), 'time', t < r.startAt ? [] : left, order, events);
    }
    return events;
  }
  if (r.showEnd !== null && t >= r.showEnd) begin(t);
  return events;
}

/** Ghosts catch pupils within TAG_R (the closest ghost does it). A garlic shield bounces one catch. */
function tags(g: GhostGame, r: GhostRound, t: number, order: string[]): GhostEvent[] {
  const out: GhostEvent[] = [];
  const hunters = order.filter((id) => canCatch(g.mine[id], t));
  if (!hunters.length) return out;
  const caughtNow = new Set<string>();
  for (const id of order) {
    const m = g.mine[id];
    if (!m || m.ghost) continue;
    let best: { by: string; d: number } | null = null;
    for (const gid of hunters) {
      if (caughtNow.has(gid)) continue;
      const gm = g.mine[gid];
      // An invisible pupil can only be caught by a ghost with its lantern lit.
      if (m.hideTo > t && gm.lanternTo <= t) continue;
      const d = dist(m.spot, gm.spot);
      if (d <= TAG_R && (!best || d < best.d)) best = { by: gid, d };
    }
    if (!best) continue;
    if (m.shield) {
      m.shield = false;
      m.hideTo = Math.max(m.hideTo, t + BOUNCE_MS);
      m.shieldSaves++;
      out.push({ type: 'g_bounce', t, pupil: id, by: best.by });
      continue;
    }
    m.ghost = true;
    m.caughtAt = t;
    m.caughtBy = best.by;
    m.caught++;
    m.hideTo = 0;
    m.bootsTo = 0;
    m.aliveMs += Math.max(0, t - r.startAt);
    g.mine[best.by].tags++;
    caughtNow.add(id);
    out.push({ type: 'g_tag', t, pupil: id, by: best.by });
  }
  return out;
}

function endRound(g: GhostGame, r: GhostRound, t: number, why: 'last' | 'time' | 'all', winners: string[], order: string[], events: GhostEvent[]) {
  r.done = { at: t, why, winners: [...winners] };
  r.showEnd = t + SHOW_MS;
  for (const id of order) {
    const m = g.mine[id];
    if (!m) continue;
    if (!m.ghost) {
      m.aliveMs += Math.max(0, t - r.startAt);
      if (winners.includes(id)) {
        m.crowns++;
        m.last = why === 'last' ? 'last' : 'survived';
      } else m.last = null;
    } else m.last = r.starters.includes(id) ? 'ghost' : 'caught';
  }
  events.push({ type: 'g_end', t, n: r.n, why, winners: [...winners] });
}

/** In the power-up time before the chase (games made before 16 Dec 2026 have none: questions during the chase). */
export const asking = (r: Pick<GhostRound, 'readyAt' | 'askTo'> & { done: unknown } | null | undefined, t: number) => !!r && !r.done && r.askTo !== undefined && t >= r.readyAt && t < r.askTo;

/**
 * Can this player get a question now? Only in the power-up time, until they have earned MAX_CHARGES. (Games made
 * before 16 Dec 2026: pupils not while invisible, ghosts not while frozen, during the round.)
 */
export function canAsk(g: GhostGame, who: string, t: number): boolean {
  const r = g.round;
  const m = g.mine[who];
  if (!r || r.done || !m || t < r.readyAt) return false;
  if (t < m.lastAt + ANSWER_GAP_MS) return false;
  if (r.askTo !== undefined) return t < r.askTo && (m.earned ?? 0) < MAX_CHARGES;
  return m.ghost ? m.frozenTo <= t : m.hideTo <= t;
}

/**
 * A marked answer. Power-up time: a right answer earns one power-up (an answer started in time still counts until the
 * ghosts are out). Games made before 16 Dec 2026: a pupil's right answer makes them invisible; a ghost's gives a dash,
 * then a lantern, in turn.
 */
export function answered(g: GhostGame, who: string, right: boolean, t: number): { ok: true; events: GhostEvent[]; gave: 'hide' | 'dash' | 'lantern' | 'charge' | null } | { ok: false; reason: 'too_soon' | 'not_now' } {
  const m = g.mine[who];
  const r = g.round;
  if (!m || !r || r.done) return { ok: false, reason: 'not_now' };
  if (r.askTo !== undefined && (t < r.readyAt || t >= r.startAt || (m.earned ?? 0) >= MAX_CHARGES)) return { ok: false, reason: 'not_now' };
  if (t < m.lastAt + ANSWER_GAP_MS) return { ok: false, reason: 'too_soon' };
  m.lastAt = t;
  m.answered++;
  if (!right) {
    m.wrong++;
    m.streak = 0;
    return { ok: true, events: [], gave: null };
  }
  m.right++;
  m.streak++;
  m.bestStreak = Math.max(m.bestStreak, m.streak);
  if (r.askTo !== undefined) {
    // The big screen never shows who earned what: no event.
    m.earned = (m.earned ?? 0) + 1;
    m.charges = (m.charges ?? 0) + 1;
    return { ok: true, events: [], gave: 'charge' };
  }
  if (!m.ghost) {
    m.hideTo = Math.max(t, r.startAt) + HIDE_MS;
    m.vanishes++;
    return { ok: true, events: [{ type: 'g_vanish', t, pupil: who }], gave: 'hide' };
  }
  const dash = m.ghostRight % 2 === 0;
  m.ghostRight++;
  if (dash) m.dashTo = Math.max(t, r.startAt) + DASH_MS;
  else m.lanternTo = Math.max(t, r.startAt) + LANTERN_MS;
  return { ok: true, events: [{ type: dash ? 'g_dash' : 'g_lantern', t, pupil: who }], gave: dash ? 'dash' : 'lantern' };
}

/**
 * A tap on a power-up button during the chase: uses one earned power-up. Pupils: vanish or frost bomb (freezes ghosts
 * near their saved spot); ghosts: speed dash or lantern. Not before the ghosts are out, not while frozen, and not the
 * same one again while it is still on.
 */
export function usePower(g: GhostGame, who: string, power: unknown, at: Spot | undefined, t: number): { ok: true; events: GhostEvent[] } | { ok: false; reason: 'not_now' | 'none' | 'wrong' | 'on' | 'too_soon' } {
  const r = g.round;
  const m = g.mine[who];
  if (!r || r.done || !m || t < r.startAt) return { ok: false, reason: 'not_now' };
  const p = USES.find((u) => u === power);
  if (!p || !(m.ghost ? GHOST_USES : RUNNER_USES).includes(p)) return { ok: false, reason: 'wrong' };
  if ((m.charges ?? 0) < 1) return { ok: false, reason: 'none' };
  if (t < (m.usedAt ?? -USE_GAP_MS) + USE_GAP_MS) return { ok: false, reason: 'too_soon' };
  if (m.ghost && m.frozenTo > t) return { ok: false, reason: 'not_now' };
  if ((p === 'vanish' && m.hideTo > t) || (p === 'dash' && m.dashTo > t) || (p === 'lantern' && m.lanternTo > t)) return { ok: false, reason: 'on' };
  if (p === 'freeze' && !at) return { ok: false, reason: 'not_now' };
  m.charges--;
  m.usedAt = t;
  m.uses = (m.uses ?? 0) + 1;
  if (p === 'vanish') {
    m.hideTo = t + HIDE_MS;
    m.vanishes++;
    return { ok: true, events: [{ type: 'g_vanish', t, pupil: who }] };
  }
  if (p === 'dash') { m.dashTo = t + DASH_MS; return { ok: true, events: [{ type: 'g_dash', t, pupil: who }] }; }
  if (p === 'lantern') { m.lanternTo = t + LANTERN_MS; return { ok: true, events: [{ type: 'g_lantern', t, pupil: who }] }; }
  let froze = 0;
  for (const gm of Object.values(g.mine)) {
    if (gm.ghost && dist(gm.spot, at as Spot) <= FREEZE_R) { gm.frozenTo = t + FREEZE_MS; froze++; }
  }
  return { ok: true, events: [{ type: 'g_frost', t, pupil: who, froze }] };
}

/** A pupil (not a ghost) runs over a power-up: checked against their saved spot. A frost bomb freezes ghosts near. */
export function grab(g: GhostGame, who: string, itemId: unknown, at: Spot | undefined, t: number): { ok: true; events: GhostEvent[] } | { ok: false; reason: 'not_now' | 'gone' | 'far' } {
  const r = g.round;
  const m = g.mine[who];
  if (!r || r.done || !m || m.ghost || !at) return { ok: false, reason: 'not_now' };
  const it = r.items.find((x) => x.id === itemId);
  if (!it || it.by) return { ok: false, reason: 'gone' };
  if (dist(it, at) > GRAB_R + AVATAR_R + GRAB_SLACK) return { ok: false, reason: 'far' };
  it.by = who;
  m.grabs++;
  let froze = 0;
  if (it.power === 'shield') m.shield = true;
  else if (it.power === 'boots') m.bootsTo = Math.max(t, r.startAt) + BOOTS_MS;
  else {
    for (const gm of Object.values(g.mine)) {
      if (gm.ghost && dist(gm.spot, at) <= FREEZE_R) { gm.frozenTo = Math.max(t, r.startAt) + FREEZE_MS; froze++; }
    }
  }
  return { ok: true, events: [{ type: 'g_grab', t, pupil: who, power: it.power, froze }] };
}

/** The podium: most rounds won (crowns), then most catches. Ties share a place. */
export function podium(g: GhostGame, order: string[]): { player: string; place: 1 | 2 | 3 }[] {
  const score = (id: string) => (g.mine[id]?.crowns ?? 0) * 1000 + (g.mine[id]?.tags ?? 0);
  const scores = [...new Set(order.map(score))].filter((s) => s > 0).sort((a, b) => b - a).slice(0, 3);
  return order.map((id) => ({ player: id, s: score(id) })).filter((x) => scores.includes(x.s)).sort((a, b) => b.s - a.s)
    .map((x) => ({ player: x.player, place: (scores.indexOf(x.s) + 1) as 1 | 2 | 3 }));
}

// ---- Moving (devices, the preview's pretend pupils) ----

export interface GhostMove {
  p: Spot;
  v: Spot;
  /** Knocked by the bats: no steering until then. */
  stun?: number;
  hitAt?: number;
  /** Just warped: not again until then (so you don't bounce back). */
  warpTo?: number;
}

export type MoveRoundG = Pick<GhostRound, 'stones' | 'slows' | 'teleports' | 'bats' | 'startAt' | 'w'>;

/** Current speed multiplier for a player. */
export function speedOf(m: Pick<GhostMine, 'ghost' | 'dashTo' | 'bootsTo' | 'frozenTo'>, t: number): number {
  if (m.ghost) return m.frozenTo > t ? 0 : GHOST_SPEED * (m.dashTo > t ? DASH : 1);
  return SPEED * (m.bootsTo > t ? BOOTS : 1);
}

/**
 * One step of movement: `dir` is the joystick (length 0 to 1), dt in ms. Pupils bump into the stones and are slowed
 * by the sticky patches; ghosts glide through both but stay in the crypt until the hunt starts. Bats knock pupils
 * flying. Teleports warp anyone to the other end.
 */
export function stepGhost(m: GhostMove, dir: Spot, dtMs: number, round: MoveRoundG | null, t: number, o: { ghost: boolean; speed: number }): GhostMove {
  const dt = Math.min(100, Math.max(0, dtMs)) / 1000;
  const w = widthOf(round);
  const cx = (v: number) => clampW(v, w);
  const stones = (p: Spot) => {
    if (o.ghost || !round) return p;
    let q = p;
    for (const s of round.stones) {
      const d = dist(q, s);
      const min = s.r + AVATAR_R;
      if (d < min) {
        const ax = d < 1e-6 ? 1 : (q.x - s.x) / d;
        const ay = d < 1e-6 ? 0 : (q.y - s.y) / d;
        q = { x: cx(s.x + ax * min), y: clamp01(s.y + ay * min) };
      }
    }
    return q;
  };
  if (m.stun !== undefined && t < m.stun) {
    const k = Math.max(0, 1 - dt * 2.4);
    const v = { x: m.v.x * k, y: m.v.y * k };
    return { ...m, p: stones({ x: cx(m.p.x + v.x * dt), y: clamp01(m.p.y + v.y * dt) }), v };
  }
  const len = Math.hypot(dir.x, dir.y);
  const d = len > 1 ? { x: dir.x / len, y: dir.y / len } : dir;
  let speed = o.speed;
  if (round && !o.ghost && round.slows.some((c) => dist(c, m.p) < c.r)) speed *= SLOW;
  const v = { x: d.x * speed, y: d.y * speed };
  let p = stones({ x: cx(m.p.x + v.x * dt), y: clamp01(m.p.y + v.y * dt) });
  // Ghosts wait in the crypt until the hunt.
  if (round && o.ghost && t < round.startAt) {
    const crypt = cryptOf(w);
    const c = dist(p, crypt);
    if (c > crypt.r - AVATAR_R * 0.5) {
      const k = (crypt.r - AVATAR_R * 0.5) / c;
      p = { x: crypt.x + (p.x - crypt.x) * k, y: crypt.y + (p.y - crypt.y) * k };
    }
  }
  if (round && !o.ghost) {
    for (const b of round.bats) {
      const at = rollerAt(b, t);
      if (dist(p, at) < b.r + AVATAR_R) {
        const a = Math.atan2(p.y - at.y, p.x - at.x);
        const kv = { x: Math.cos(a) * KNOCK_SPEED, y: Math.sin(a) * KNOCK_SPEED };
        const push = b.r + AVATAR_R + 0.01;
        return { p: stones({ x: cx(at.x + Math.cos(a) * push), y: clamp01(at.y + Math.sin(a) * push) }), v: kv, stun: t + KNOCK_MS, hitAt: t, ...(m.warpTo !== undefined ? { warpTo: m.warpTo } : {}) };
      }
    }
  }
  if (round && (m.warpTo === undefined || t >= m.warpTo)) {
    for (const tp of round.teleports) {
      if (dist(p, tp.a) < TELEPORT_R) return { p: { x: cx(tp.b.x + v.x * 0.2), y: clamp01(tp.b.y + v.y * 0.2) }, v: { x: 0, y: 0 }, warpTo: t + 900, ...(m.hitAt !== undefined ? { hitAt: m.hitAt } : {}) };
      if (dist(p, tp.b) < TELEPORT_R) return { p: { x: cx(tp.a.x + v.x * 0.2), y: clamp01(tp.a.y + v.y * 0.2) }, v: { x: 0, y: 0 }, warpTo: t + 900, ...(m.hitAt !== undefined ? { hitAt: m.hitAt } : {}) };
    }
  }
  return { p, v: { x: 0, y: 0 }, ...(m.hitAt !== undefined ? { hitAt: m.hitAt } : {}), ...(m.warpTo !== undefined ? { warpTo: m.warpTo } : {}) };
}

/** A pretend pupil's joystick: pupils run from the nearest ghost (towards open space), ghosts chase the nearest pupil. */
export function pretendDir(me: Spot, ghost: boolean, others: { p: Spot; ghost: boolean }[], random: () => number, w = 1): Spot {
  const targets = others.filter((o) => o.ghost !== ghost);
  if (!targets.length) return { x: random() - 0.5, y: random() - 0.5 };
  const near = targets.reduce((a, b) => (dist(a.p, me) < dist(b.p, me) ? a : b));
  let dx = near.p.x - me.x;
  let dy = near.p.y - me.y;
  if (!ghost) {
    dx = -dx; dy = -dy;
    // Away from walls.
    dx += (w / 2 - me.x) * (0.8 / w);
    dy += (0.5 - me.y) * 0.8;
  }
  dx += (random() - 0.5) * 0.3;
  dy += (random() - 0.5) * 0.3;
  const len = Math.hypot(dx, dy);
  return len < 0.01 ? { x: 0, y: 0 } : { x: dx / len, y: dy / len };
}

// ---- What pupils' devices see ----

/** The room's public copy: no names, no ids, who is a ghost left out (pupils' devices get spots with roles instead). */
export interface PublicGhost {
  kind: 'ghost';
  map: GhostMap;
  w?: number;
  round: null | (Omit<GhostRound, 'starters' | 'items' | 'done'> & { items: Omit<GhostItem, 'by'>[]; done: null | { at: number; why: 'last' | 'time' | 'all'; winners: number } });
  /** Pupils not caught, and ghosts, now. */
  humans: number;
  ghosts: number;
}

export function publicGhost(g: GhostGame, order: string[]): PublicGhost {
  const r = g.round;
  const left = alive(g, order).length;
  return {
    kind: 'ghost', map: g.map, ...(g.w ? { w: g.w } : {}), humans: left, ghosts: order.length - left,
    round: r ? {
      n: r.n, ...(r.w ? { w: r.w } : {}), readyAt: r.readyAt, ...(r.askTo !== undefined ? { askTo: r.askTo } : {}), startAt: r.startAt, endAt: r.endAt, humans: r.humans, stones: r.stones, slows: r.slows, teleports: r.teleports,
      bats: r.bats, fog: r.fog, showEnd: r.showEnd, items: r.items.filter((x) => !x.by).map(({ by: _by, ...x }) => x),
      done: r.done ? { at: r.done.at, why: r.done.why, winners: r.done.winners.length } : null,
    } : null,
  };
}

/** One player's own row. */
export interface GhostPlayer {
  kind: 'ghost';
  ghost: boolean;
  /** Caught this round (not a starter). */
  caught: boolean;
  caughtAt: number | null;
  hideTo: number; dashTo: number; lanternTo: number; frozenTo: number; bootsTo: number; shield: boolean;
  spot: Spot; placed: number; nextAt: number;
  /** Power-ups held now, and earned this round (16 Dec 2026). */
  charges: number; earned: number;
  /** Won the round that just ended (or survived it). */
  last: GhostMine['last'];
  crowns: number; tags: number;
  place: 1 | 2 | 3 | null;
  stats: { right: number; wrong: number; bestStreak: number; vanishes: number; grabs: number; shieldSaves: number; caught: number; aliveS: number };
}

export function ghostPlayer(g: GhostGame, id: string, order: string[], over: boolean): GhostPlayer {
  const m = g.mine[id] ?? freshMine(Math.max(0, order.indexOf(id)), order.length, widthOf(g));
  const starter = !!g.round?.starters.includes(id);
  return {
    kind: 'ghost', ghost: m.ghost, caught: m.ghost && !starter, caughtAt: m.caughtAt, hideTo: m.hideTo, dashTo: m.dashTo, lanternTo: m.lanternTo,
    frozenTo: m.frozenTo, bootsTo: m.bootsTo, shield: m.shield, spot: m.spot, placed: m.placed, nextAt: m.lastAt + ANSWER_GAP_MS, charges: m.charges ?? 0, earned: m.earned ?? 0, last: m.last,
    crowns: m.crowns, tags: m.tags, place: over ? (podium(g, order).find((x) => x.player === id)?.place ?? null) : null,
    stats: { right: m.right, wrong: m.wrong, bestStreak: m.bestStreak, vanishes: m.vanishes, grabs: m.grabs, shieldSaves: m.shieldSaves, caught: m.caught, aliveS: Math.round(m.aliveMs / 1000) },
  };
}
