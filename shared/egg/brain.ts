/**
 * Egg Attack's computer partner: it guards the nest, fights what comes, and fetches food when it is quiet. It plays beside a
 * pupil on their own, and steps in when a friend's wifi drops. Its fighting follows Egg Attack by Aik Kuypers (MIT).
 */
import { BABY, DINOS, G, LIGHT, ROAR, WILD_FROM, hitRange, rexOf } from './config';
import { nestOf, type Beast, type Player, type World } from './sim';
import type { Seat } from '../duo/types';

export interface Keys { mx: number; jump: boolean; bite: boolean; roar: boolean }
const none = (): Keys => ({ mx: 0, jump: false, bite: false, roar: false });

/** Every attack on its way, and how to stay out of it. */
export function danger(w: World, p: Player, seat: number) {
  const out = { mx: 0, jump: false, bite: false, face: 0 };
  const ground = p.y >= G;
  for (const b of w.beasts) {
    if (b.atk !== 'wind' && b.atk !== 'strike') continue;
    const def = DINOS[b.kind];
    const off = p.x - b.x;
    const far = Math.abs(off);
    const away = off >= 0 ? 1 : -1;
    const front = off * b.face >= -12;
    const winding = b.atk === 'wind';
    if (b.move === 'bite' || b.move === 'sweep') {
      const reach = hitRange(def) + (b.move === 'sweep' ? 10 : 0) + (LIGHT[def.size] ? 6 : 12);
      if (!(front || b.move === 'sweep') || far > reach || !ground) continue;
      const until = winding ? b.left + 3 : b.left - 5;
      if (until < 0) continue;
      if (until <= 18 && until >= 9 && def.h < 34) out.jump = true;
      else if (until < 26) out.mx = away;
    } else if (b.move === 'stomp') {
      if (far <= 66) out.mx = away;
    } else if (b.move === 'lunge') {
      if (far <= def.reach + 30) out.mx = away;
    } else if (b.move === 'roar') {
      if (far <= 112) {
        out.mx = away;
        if (winding && b.left <= 10 && ground) out.jump = true;
      }
    } else if (b.move === 'charge') {
      if (front && far < 330) {
        if (!winding) out.jump ||= far < 66 && ground;
        else if (far < 90) out.mx = away;
      }
    } else if (b.move === 'pounce') {
      if (b.aim === seat && front && far < 140) out.mx = away;
    } else if (b.aim === seat) {
      if (winding) out.mx = away;
      else if (Math.abs(b.tx - p.x) < 44) out.mx = p.x >= b.tx ? 1 : -1;
    }
  }
  for (const s of w.spits) {
    if ((p.x - s.x) * s.vx <= 0 || Math.abs(p.x - s.x) >= 52) continue;
    if (p.biteCd <= 0 && p.carry < 0) [out.bite, out.face] = [true, s.x >= p.x ? 1 : -1];
    else out.jump ||= ground;
  }
  return out;
}

const dodge = (d: ReturnType<typeof danger>, mx = 0): Keys => ({ ...none(), mx: d.mx || mx, jump: d.jump });

/** One creature: stay out of its attacks and chomp when it is safe. */
export function fight(w: World, p: Player, seat: number, b: Beast): Keys {
  const def = DINOS[b.kind];
  const dx = b.x - p.x;
  const far = Math.abs(dx);
  const dir = dx >= 0 ? 1 : -1;
  const range = 42 * rexOf(p.type).reach - 9 + def.w * 0.38;
  const high = b.y < G - 42;
  const chomp = (way: number): Keys => (p.face !== way ? { ...none(), mx: way } : { ...none(), bite: p.biteCd <= 0 });
  if (LIGHT[def.size] && !b.lead && b.atk === 'wind' && far <= range && !high && p.biteCd <= 0) return chomp(dir);
  // Two bosses taking turns would keep it dodging for ever, so with health to spare it chomps the one that rests.
  if ((b.atk === 'rest' || b.atk === 'dizzy') && far <= range + 20 && !high && p.hp > 40 && p.biteCd <= 0) return far <= range ? chomp(dir) : { ...none(), mx: dir };
  const dg = danger(w, p, seat);
  if (dg.mx || dg.jump) return dodge(dg);
  if (dg.bite) return chomp(dg.face);
  if (high) {
    const k = none();
    if (far > 16) k.mx = dir;
    if (far < 44) {
      if (p.y >= G) k.jump = true;
      else if (p.y < G - 26) return chomp(dir);
    }
    return k;
  }
  if (far > range) return { ...none(), mx: dir };
  // A boss that is only shrugging chomps off: wait beside it for its rest, unless it isn't attacking at all.
  return chomp(dir);
}

export function partner(w: World, seat: Seat): Keys {
  const p = w.players[seat];
  const mate = w.players[seat ? 0 : 1];
  if (p.stun > 0) return none();
  const near = w.beasts.filter((b) => b.raid && Math.abs(b.x) < 620 && DINOS[b.kind].role !== 'hazard');
  // The Mega Roar is kept for a crowd, or a boss about to strike.
  if (p.roars > 0 && near.filter((b) => Math.abs(b.x - p.x) < ROAR.reach - 30 && b.atk !== 'dizzy').some((b, _, all) => (b.lead && b.atk === 'wind') || all.length >= 4)) return { ...none(), roar: true };
  const homeward = p.x > 0 ? -1 : 1;
  if (p.carry >= 0) return dodge(danger(w, p, seat), Math.abs(p.x) > 12 ? homeward : 0);
  const busy = near.length > 0 || w.raidWarn > 0 || (w.boss?.warn ?? 0) > 0;
  if (busy && Math.abs(p.x) > 340 && !near.some((b) => Math.abs(b.x - p.x) < 130)) return dodge(danger(w, p, seat), homeward);
  if (near.length) {
    let best = near[0];
    let score = 1e9;
    for (const b of near) {
      // Closest to the baby first; two T-rexes share two bosses.
      const theirs = b.lead && near.filter((o) => o.lead).length > 1 && Math.abs(mate.x - b.x) < 90 ? 150 : 0;
      const s = Math.abs(b.x) + Math.abs(b.x - p.x) * 0.3 + (b.lead ? 60 : 0) + (b.lead && b.atk === 'rest' ? -90 : 0) + theirs;
      if (s < score) [best, score] = [b, s];
    }
    return fight(w, p, seat, best);
  }
  const dg = danger(w, p, seat);
  if (dg.mx || dg.jump) return dodge(dg);
  // Quiet: fetch food, on the other side from its team-mate, with a rest between trips.
  if (w.nest >= 0 && !w.boss && !busy) {
    const hungry = !nestOf(w).guard;
    const soon = hungry && w.raidCd < 260;
    const want = w.foods.filter((f) => (f.tier > 0 ? hungry || w.happy < 70 : w.happy <= BABY.happy - 20 && Math.abs(f.x) < 420) && !(mate.down <= 0 && Math.abs(mate.x - f.x) < Math.abs(p.x - f.x) * 0.7 && mate.carry < 0));
    const food = want.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (food && (p.rest <= 0 || Math.abs(food.x - p.x) < 160) && !(soon && Math.abs(food.x) > 500 && Math.abs(p.x) < 200)) return { ...none(), mx: Math.abs(food.x - p.x) > 8 ? Math.sign(food.x - p.x) : 0 };
    if (hungry && p.rest <= 0 && !(soon && Math.abs(p.x) < 200)) {
      const side = Math.abs(mate.x) > 200 ? -Math.sign(mate.x) : Math.abs(p.x) > 200 ? Math.sign(p.x) : seat ? 1 : -1;
      const prey = w.beasts.filter((b) => !b.raid && DINOS[b.kind].tier > 0 && Math.sign(b.x) === side && DINOS[b.kind].role !== 'hazard' && !DINOS[b.kind].water)
        .sort((a, b) => Math.abs(a.x - p.x) + DINOS[a.kind].hp * 2 - Math.abs(b.x - p.x) - DINOS[b.kind].hp * 2)[0];
      if (prey) return fight(w, p, seat, prey);
      if (Math.abs(p.x) < WILD_FROM + 200) return { ...none(), mx: side };
    }
  }
  // Wait by the nest, on the side the next raid or boss is coming from.
  const side = w.boss ? w.boss.side : w.raidWarn > 0 ? w.raidSide : seat ? 1 : -1;
  const spot = side * 40;
  return { ...none(), mx: Math.abs(p.x - spot) > 16 ? Math.sign(spot - p.x) : 0 };
}
