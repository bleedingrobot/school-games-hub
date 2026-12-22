/** The computer's rabbit and the possums in Carrot Heist: where to go next (`choose`) and how to get there (`drive`). */
import type { Seat } from '../duo/types';
import type { HeistState } from './duo';
import { FULL, HALF, reach, RISING, segAt, segOf, type Body, type Edge, type Field, type Move, type Reach } from './field';
import { GROUND } from './levels';

export interface Goal { x: number; seg: number; /** Stay there once there. */ stay?: boolean }
export interface Pilot {
  goal: Goal | null;
  /** Until it thinks again. */
  think: number;
  /** In the air: where it is trying to land, and the height the wind must lift it to first. */
  aim: number;
  lift: number;
  /** On its way to a toadstool: where to steer once it has bounced, or 0. */
  spring: number;
  /** Where it last made headway, and for how long it hasn't. */
  at: number;
  still: number;
}
export const newPilot = (): Pilot => ({ goal: null, think: 0, aim: 0, lift: 0, spring: 0, at: 0, still: 0 });

const clamp = (v: number, a: number, z: number) => Math.max(a, Math.min(z, v));

/** The buttons to hold to get to the goal. */
export function drive(f: Field, p: Pilot, b: Body, open: boolean, shed: boolean, ms: number): Move {
  const mv: Move = { x: 0, jump: false, hold: true, down: false };
  const to = (x: number) => clamp((x - b.x) / 26, -1, 1);
  const g = p.goal;
  if (b.on === -2) {
    const lifting = p.lift > 0 && b.y > p.lift;
    mv.x = to(lifting ? b.x : p.aim);
    mv.hold = lifting || (p.lift > 0 && Math.abs(b.x - p.aim) > 14) || b.vy < RISING;
    return mv;
  }
  p.lift = p.spring = 0;
  if (!g) {
    // Nothing to do, but not on a moving ledge.
    mv.down = b.on >= f.l.ledges.length;
    p.aim = b.x;
    return mv;
  }
  if (Math.abs(b.x - p.at) > 24) [p.at, p.still] = [b.x, 0];
  else if (Math.abs(b.x - g.x) > 20) p.still += ms;
  if (p.still > 2600) {
    // Something is in the way: a hop and another think.
    p.still = 0;
    p.think = 0;
    p.aim = g.x;
    mv.jump = true;
    return mv;
  }
  const seg = segOf(f, b);
  if (seg < 0) {
    // On a moving ledge by chance: off it.
    p.aim = g.x;
    mv.x = to(g.x);
    mv.down = true;
    return mv;
  }
  if (seg === g.seg) {
    mv.x = to(g.x);
    return mv;
  }
  const e: Edge | null = reach(f, seg, b.x, open, shed).first[g.seg];
  if (!e) return mv;
  const next = f.segs[e.to];
  const land = clamp(b.x, next.x1 + 18, next.x2 - 18);
  if (e.way === 'off' || e.way === 'door') {
    mv.x = e.n;
    p.aim = e.n > 0 ? Math.max(b.x + 20, next.x1 + 18) : Math.min(b.x - 20, next.x2 - 18);
    if (e.way === 'off') p.aim = clamp(p.aim, e.a + (e.n > 0 ? HALF + 8 : -200), e.a + (e.n > 0 ? 200 : -HALF - 8));
    return mv;
  }
  const from = clamp(b.x, e.a, e.z);
  if (Math.abs(b.x - from) > 9) {
    mv.x = to(from);
    p.aim = from;
    if (Math.abs(mv.x) < 0.35) mv.x = Math.sign(mv.x) * 0.35;
    return mv;
  }
  p.aim = land;
  if (e.way === 'drop') mv.down = true;
  else {
    mv.jump = true;
    if (e.way === 'wind') p.lift = e.n;
    else if (e.way === 'spring') [p.aim, p.spring] = [e.a, land];
    else mv.x = to(land);
  }
  return mv;
}

const near = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** What the computer's rabbit does next. */
export function choose(s: HeistState, f: Field, seat: Seat, seg: number, b: Body, random: () => number): Goal | null {
  const me = s.seats[seat];
  const mate = s.seats[seat ? 0 : 1];
  const l = f.l;
  const shed = l.shed;
  const r = reach(f, seg, b.x, s.open);
  const cost = (g: Goal) => (g.seg < 0 ? Infinity : r.cost[g.seg] + Math.abs(r.x[g.seg] - g.x));
  const at = (x: number, y: number, stay = false): Goal => ({ x, seg: segAt(f, x, y), stay });
  const home = () => l.burrows.map((x) => at(x, GROUND)).sort((a, c) => cost(a) - cost(c))[0];

  // Out of the way of a splat that is coming.
  const splat = s.haz.find((h) => h.at - s.t < 900 && Math.abs(h.x - b.x) < 58 && Math.abs(h.y - b.y) < 70);
  if (splat && seg >= 0 && s.nid % 4) {
    const g = f.segs[seg];
    const away = b.x >= splat.x ? splat.x + 74 : splat.x - 74;
    return { seg, x: clamp(away, g.x1 + 14, g.x2 - 14) };
  }
  if (me.gold) return home();
  const gold = s.loose.find((c) => c.g && c.wait <= 0);
  // The mate may have it if they are right there, unless they leave it lying.
  if (gold && (near(mate, gold) > 150 || gold.life < 1e9 - 4000)) return at(gold.x, gold.y);
  // The giant carrot takes two: go when the mate is there (or it is the only thing left to do).
  const giant = s.giant.st === 1 ? at(l.giant[0] + (seat ? 24 : -24), l.giant[1], true) : null;
  if (giant && me.bag < 7 && (s.reached !== null || mate.body || near(mate, { x: l.giant[0], y: l.giant[1] }) < 120)) return giant;
  const need = s.target - s.bank;
  const mateNear = shed && !mate.body && Math.abs(mate.y - GROUND) < 60 && (mate.x > shed.x1 - 90 && mate.x < shed.x2 + 90);
  if (shed && mateNear && s.reached === null && me.bag < FULL) {
    // Holds the door for a mate who is at it, or in there.
    const inside = mate.x > shed.x1 && mate.x < shed.x2;
    const atDoor = Math.abs(mate.x - (shed.door ? shed.x2 : shed.x1)) < 90;
    const mine = b.x > shed.x1 && b.x < shed.x2 && b.y > GROUND - 5;
    if ((inside || atDoor) && !mine) return at(shed.plate[0], shed.plate[1], true);
  }
  const full = me.bag >= 9 || (me.bag > 0 && (me.bag >= need || s.left < 9000)) || (me.bag >= 5 && s.poss.some((p) => near(p, b) < 170 && !p.stun));
  if (full) return home();
  // The nearest carrots, but not the ones the mate is about to have.
  let best: Goal | null = null;
  let low = Infinity;
  const look = (x: number, y: number, extra: number) => {
    const g = at(x, y);
    const c = cost(g) + extra + (near(mate, { x, y }) < 110 ? 240 : 0);
    if (c < low) [best, low] = [g, c];
  };
  l.beds.forEach(([x, y], i) => { if (s.beds[i] <= 0 && (s.reached === null)) look(x, y, random() * 60); });
  for (const c of s.loose) if (c.wait < 300) look(c.x, c.y, -40);
  for (const u of s.gifts) if (u.at < s.t) look(u.x, u.y, 30);
  return best ?? (me.bag ? home() : giant ?? { seg: Math.max(0, seg), x: b.x });
}

/** Where a possum goes: after the nearest full basket, home with what it took, or just wandering. */
export function prowl(s: HeistState, f: Field, i: number, r: Reach, random: () => number): Goal {
  const p = s.poss[i];
  const den = { x: f.l.dens[i], seg: segAt(f, f.l.dens[i], GROUND) };
  if (p.loot) return den;
  if (p.cool <= 0) {
    let best: Goal | null = null;
    let low = 460;
    for (const q of s.seats) {
      const seg = segAt(f, q.x, q.y);
      if (q.bag < 2 || seg < 0 || q.hide || q.safe > 0) continue;
      const cost = r.cost[seg] + Math.abs(r.x[seg] - q.x);
      if (cost < low) [best, low] = [{ x: q.x, seg }, cost];
    }
    if (best) return best;
  }
  if (p.pilot.goal && Math.abs(p.pilot.goal.x - p.x) > 30 && random() < 0.93) return p.pilot.goal;
  const open = f.segs.map((g, n) => ({ g, n })).filter(({ g, n }) => !g.inside && r.cost[n] < 900);
  const { g, n } = open[Math.floor(random() * open.length)] ?? { g: f.segs[den.seg], n: den.seg };
  return { seg: n, x: clamp(g.x1 + random() * (g.x2 - g.x1), 200, 920) };
}
