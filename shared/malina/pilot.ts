/**
 * The computer hero in Malina (docs/MALINA-PLAN.md): plays a seat when nobody is there, with the same berries, tools and
 * reach as a pupil. It helps a dizzy friend, mends, builds and upgrades where the paths are busiest, and swats what is
 * nearest the bush. Two of them can win every battle (scripts/malina-sim.mjs).
 */
import { BUILD_REACH, BURST, FOES, MEND_REACH, TEAM_BURST, TOOLS, TOP_LEVEL, TOWERS, TOWER_R, HERO_R, upCost, type TowerKind } from './config';
import type { Seat } from '../duo/types';
import { build, burst, ground, homeOf, placeOf, reachOf, stepHero, swat, togo, upgrade, type Hero, type MalinaState } from './garden';
import { covers, far, waveOf } from './levels';

/** How often it looks around, and how long until it has charged another burst (a pupil answers a question for one). */
const THINK_MS = 350;
const CHARGE_MS = 40_000;
export const newPilot = (t: number): NonNullable<Hero['bot']> => ({ think: t + 400, charge: t + CHARGE_MS, to: null });

const good = new Map<string, number>();
/** Metres of path a tower would reach from a pad. */
function worth(s: MalinaState, pad: number, k: TowerKind): number {
  const key = `${s.lv}:${pad}:${k}`;
  let n = good.get(key);
  if (n === undefined) {
    const [x, z] = ground(s).pads[pad];
    good.set(key, n = covers(ground(s).lanes, x, z, reachOf(k, 1)));
  }
  return n;
}

/** What to spend on next, and where: `up` or a new tower. */
function wish(s: MalinaState): { pad: number; cost: number; k: TowerKind | null } | null {
  const g = ground(s);
  const wave = waveOf(g, s.seed, s.wave).groups;
  const has = (k: TowerKind) => s.towers.filter((t) => t?.k === k).length;
  const built = s.towers.filter(Boolean).length;
  const flyers = wave.some((x) => FOES[x.kind].flies);
  const kinds = g.towers;
  // A mix: two poppers, a lobber, then slowing, heat and lightning in turn.
  let k: TowerKind = 'pea';
  if (built >= 2 && !has('melon')) k = 'melon';
  else if (built >= 3 && kinds.includes('fern') && !has('fern')) k = 'fern';
  else if (built >= 4 && kinds.includes('storm') && has('storm') < 1 + Math.floor(built / 4)) k = 'storm';
  else if (built >= 4 && kinds.includes('pepper') && has('pepper') < 1 + Math.floor(built / 5)) k = 'pepper';
  else if (built >= 3) k = flyers && has('pea') < 3 ? 'pea' : has('melon') <= has('pea') ? 'melon' : 'pea';
  const free = g.pads.map((_, i) => i).filter((i) => !s.towers[i]).sort((a, b) => worth(s, b, k) - worth(s, a, k) || a - b);
  const ups = s.towers.flatMap((t, pad) => (t && !t.broken && t.l < TOP_LEVEL && t.k !== 'fern' ? [{ pad, cost: upCost(t.k, t.l + 1), k: null, w: worth(s, pad, t.k) / t.l }] : [])).sort((a, b) => b.w - a.w);
  // Broad first, then better.
  if (free.length && (built < 4 || built < 4 + s.towers.reduce((n, t) => n + (t ? t.l - 1 : 0), 0) * 0.8 || !ups.length)) return { pad: free[0], cost: TOWERS[k].cost, k };
  return ups[0] ?? null;
}

function walk(s: MalinaState, h: Hero, ms: number) {
  h.moving = false;
  if (!h.bot?.to) return;
  const [tx, tz] = h.bot.to;
  const d = far(h.x, h.z, tx, tz);
  if (d < 0.15) return;
  const g = ground(s);
  let [dx, dz] = [(tx - h.x) / d, (tz - h.z) / d];
  // Round anything in the way: lean to the side that is shorter.
  for (const [cx, cz, r] of [[g.bush[0], g.bush[1], 1.5], ...g.pads.flatMap((p, i) => (s.towers[i] ? [[p[0], p[1], TOWER_R]] : []))]) {
    const [ox, oz] = [cx - h.x, cz - h.z];
    const ahead = ox * dx + oz * dz;
    if (ahead < 0 || ahead > Math.min(d, r + 1.4)) continue;
    const side = ox * dz - oz * dx;
    if (Math.abs(side) > r + HERO_R + 0.1) continue;
    const turn = side > 0 ? -1 : 1;
    [dx, dz] = [dx * 0.35 + dz * turn, dz * 0.35 - dx * turn];
    const l = Math.sqrt(dx * dx + dz * dz);
    [dx, dz] = [dx / l, dz / l];
    break;
  }
  const step = Math.min(ms, (d / 5.2) * 1000);
  [h.x, h.z] = stepHero(g, (i) => !!s.towers[i], h.x, h.z, dx, dz, step);
  h.w = Math.atan2(dx, dz);
  h.moving = true;
}
/** A spot beside a place, on the side the hero comes from. */
function beside(h: Hero, x: number, z: number, r: number): [number, number] {
  const d = far(h.x, h.z, x, z);
  return d <= r ? [h.x, h.z] : [x + ((h.x - x) / d) * r, z + ((h.z - z) / d) * r];
}

export function fly(s: MalinaState, seat: Seat, ms: number) {
  const h = s.heroes[seat];
  const b = h.bot;
  if (!b || s.t < h.dizzy) return;
  if (s.t >= b.charge) {
    b.charge = s.t + CHARGE_MS;
    h.power = Math.min(BURST.keep, h.power + 1);
  }
  if (s.t >= b.think) {
    b.think = s.t + THINK_MS;
    b.to = plan(s, seat);
  }
  walk(s, h, ms);
}

function plan(s: MalinaState, seat: Seat): [number, number] | null {
  const g = ground(s);
  const h = s.heroes[seat];
  const friend = s.heroes[seat ? 0 : 1];
  if (s.rest > 0 && !h.ready && !friend.bot && friend.ready) h.ready = true;
  // Out of a stamp's ring first.
  const zone = s.zones.find((z) => far(z.x, z.z, h.x, h.z) < z.r + 0.6);
  if (zone) {
    const d = far(zone.x, zone.z, h.x, h.z) || 0.01;
    return [zone.x + ((h.x - zone.x) / d) * (zone.r + 1.2), zone.z + ((h.z - zone.z) / d) * (zone.r + 1.2)];
  }
  // A friend's burst: join in. Its own only when it helps.
  const crowd = s.foes.filter((f) => {
    const p = placeOf(g, f);
    return far(p.x, p.z, h.x, h.z) < BURST.reach;
  });
  if (h.power && s.foes.length > 2 && (s.t - friend.burstAt < TEAM_BURST.secs * 1000 || crowd.length >= 5 || crowd.some((f) => FOES[f.k].boss) || (crowd.length && s.bush < 40))) burst(s, seat);

  // Always swatting at whatever is near.
  const reach = TOOLS[h.tool].reach;
  if (s.foes.some((f) => { const q = placeOf(g, f); return far(q.x, q.z, h.x, h.z) < reach; })) swat(s, h);
  if (s.t < friend.dizzy) return beside(h, friend.x, friend.z, 1.2);
  const gnawer = s.foes.find((f) => f.gnaw >= 0);
  if (gnawer && !(friend.bot && seat === 1)) {
    const p = placeOf(g, gnawer);
    return beside(h, p.x, p.z, reach * 0.8);
  }
  const broken = s.towers.findIndex((t, i) => !!t && (t.broken || t.hp < 60) && far(g.pads[i][0], g.pads[i][1], h.x, h.z) < 14);
  if (broken >= 0) return beside(h, g.pads[broken][0], g.pads[broken][1], MEND_REACH - 0.6);

  const danger = [...s.foes].sort((a, b2) => togo(s, a) - togo(s, b2))[0];
  const close = danger && togo(s, danger) < 9;
  const next = wish(s);
  // The two don't walk to the same pad: the second hero saves up unless the first can't pay.
  if (next && h.berries >= next.cost && !close && !(friend.bot && seat === 1 && friend.berries >= next.cost)) {
    const [x, z] = g.pads[next.pad];
    if (far(x, z, h.x, h.z) <= BUILD_REACH) {
      if (next.k) build(s, h, next.pad, next.k);
      else upgrade(s, h, next.pad);
    }
    return beside(h, x, z, BUILD_REACH - 0.8);
  }
  if (danger) {
    // The one nearest the bush, or a beetle.
    const target = (seat === 1 && !close ? s.foes.find((f) => f.k === 'gold') : undefined) ?? danger;
    const p = placeOf(g, target);
    return beside(h, p.x, p.z, reach * 0.8);
  }
  return homeOf(g, seat);
}
