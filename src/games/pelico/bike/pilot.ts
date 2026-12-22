/**
 * A pretend pupil who can ride: it heads for the nearest fish, hops when the fish is above, hops urchins and gaps, and backs
 * up for another go when it misses. It presses the same five keys a pupil has, with a reaction time and wobbly timing.
 * scripts/pelico-play.mjs rides every stage with it, the game's `?debug` page can turn it on, and its times set the goals.
 */
import { noKeys, SEA_Y, STEP, type Keys, type World } from './phys';
import { groundAt } from './stages';

export interface Skill { name: string; /** Seconds behind what it sees. */ late: number; /** How far off its hops are (0: spot on). */ wobble: number; /** Lets go of the gas this much of the time. */ lazy: number }
export const SKILLS: Record<'first' | 'regular' | 'star', Skill> = {
  first: { name: 'first go', late: 0.22, wobble: 0.55, lazy: 0.35 },
  regular: { name: 'regular', late: 0.12, wobble: 0.3, lazy: 0.12 },
  star: { name: 'star', late: 0.05, wobble: 0.12, lazy: 0 },
};

export class Pilot {
  private queue: Keys[] = [];
  private target = -2; private since = 0; private backing = 0; private backDir = 1; private lead = 1; private wing = 0; private tries = 0; private a: number;
  private skill: Skill;
  private skipped = new Map<number, number>();
  constructor(skill: Skill, seed: number) { this.skill = skill; this.a = seed * 7919 + 13; this.newLead(); }
  private rnd(): number { this.a = (this.a * 1103515245 + 12345) & 0x7fffffff; return this.a / 0x7fffffff; }
  private newLead(): void { this.lead = 1 + (this.rnd() - 0.5) * 2 * Math.max(this.skill.wobble, Math.min(0.7, this.tries * 0.12)); }

  keys(w: World): Keys {
    this.queue.push(this.think(w));
    return this.queue.length > this.skill.late / STEP ? this.queue.shift()! : noKeys();
  }

  private pick(w: World): number {
    let best = -1, bestD = Infinity;
    w.stage.fish.forEach(([x, y], i) => {
      if (w.fish[i]) return;
      const d = Math.abs(x - w.x) + Math.abs(y - w.y) * 0.4 + (this.skipped.get(i) ?? 0) * 60;
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  private think(w: World): Keys {
    const k = noKeys(), s = w.stage;
    const t = this.pick(w);
    if (t !== this.target) { this.target = t; this.since = 0; this.tries = 0; this.backing = 0; this.newLead(); }
    this.since += STEP;
    let [tx, ty] = t >= 0 ? s.fish[t] : s.goal;
    const loop = s.loops.find(([cx, cy]) => Math.abs(cx - tx) < 1 && ty < cy && Math.abs(cx - w.x) < 30);
    // Too high to hop to: take the wind, a jellyfish or a lower deck first.
    const h0 = w.y - ty;
    if (h0 > 6 && !loop) {
      const wind = s.winds.find(([x, y, , h]) => Math.abs(x - tx) < 26 && y - h < ty + 5 && w.y > ty + 1);
      const jelly = s.jellies.find(([x]) => Math.abs(x - tx) < 9 && w.y > ty + 5);
      const step = s.decks.map((d) => [d[Math.floor(d.length / 2)], d] as const).filter(([m]) => m[1] < w.y - 1.8 && m[1] > ty - 1 && Math.abs(m[0] - tx) < 46).sort((a, b) => b[0][1] - a[0][1])[0];
      if (wind) [tx, ty] = [wind[0], wind[1] - wind[3]];
      else if (jelly) tx = jelly[0];
      else if (step) {
        const d = step[1], left = d[0][0] + 3, right = d[d.length - 1][0] - 3;
        [tx, ty] = [Math.max(left, Math.min(right, w.x)), step[0][1] - 1.6];
      }
    }
    const dx = tx - w.x, h = w.y - ty, away = Math.abs(dx);
    let dir = dx > 0.6 ? 1 : dx < -0.6 ? -1 : w.dir;

    // Been at this one a while: back off a different distance each time and come at it again.
    if (this.since > (loop ? 22 : 7 + this.tries * 1.5)) {
      this.since = 0; this.tries++; this.newLead();
      this.backing = 0.6 + this.rnd() * 1.8; this.backDir = this.rnd() < 0.5 ? 1 : -1;
      if (this.tries % 4 === 0 && t >= 0) this.skipped.set(t, (this.skipped.get(t) ?? 0) + 1);
    }
    if (this.backing > 0) { this.backing -= STEP; dir = this.backDir; }
    // A fish at the top of a loop: back off for a run-up, then flat out.
    if (loop && this.backing <= 0) {
      const off = w.x - tx, inside = Math.abs(off) < loop[2] + 1 && w.y < loop[1] + loop[2] * 0.6;
      if (inside) dir = w.dir;
      else if (Math.abs(off) > 19) this.run = off > 0 ? -1 : 1;
      else if (off * w.vx > 0 && Math.abs(off) > 3) this.run = 0;
      if (!inside) dir = this.run || (off > 0 ? 1 : -1);
      if (dir > 0) k.right = true; else k.left = true;
      return k;
    }

    const gas = this.skill.lazy === 0 || this.rnd() > this.skill.lazy * 0.5;
    const close = this.backing <= 0 && ((away < 6 && Math.abs(w.vx) > 6 + (this.tries % 3) * 2 && h > 1.9) || (!w.grounded && away < 1.5));
    if (gas && !close) { if (dir > 0) k.right = true; else k.left = true; }

    const v = Math.max(3, Math.abs(w.vx));
    let hop = false, hold = false;
    if (w.grounded) {
      if (this.backing <= 0 && h > 1.9 && dx * w.dir > -1.5) {
        const rise = Math.min(1.1, 0.2 + h * 0.13);
        if (away < v * rise * this.lead + 0.8 && away > v * rise * this.lead * 0.35 - 1) hop = true;
      }
      for (const [ux, uy] of s.urchins) { const d = (ux - w.x) * Math.sign(w.vx || w.dir); if (d > 0 && d < 2.6 + v * 0.3 * this.lead && Math.abs(uy - w.y) < 4) hop = true; }
      const look = w.x + Math.sign(w.vx || w.dir) * (1.8 + v * 0.14 * this.lead);
      if (groundAt(s.ground, look) > SEA_Y + 1 && groundAt(s.ground, w.x) < SEA_Y) hop = true;
    } else {
      const over = groundAt(s.ground, w.x + Math.sign(w.vx) * 2) > SEA_Y + 0.5;
      // Flap only if this jump won't get there by itself.
      const reach = w.vy < 0 ? (w.vy * w.vy) / 27 : 0;
      hold = (h > reach + 0.3 && away < 14 && dx * w.vx > -2) || (over && w.vy > -5);
      const urchin = s.urchins.some(([ux, uy]) => Math.abs(ux - w.x) < 5 && uy - w.y < 3.4 && uy > w.y);
      if (urchin) hold = true;
      if (w.y > SEA_Y - 1) hold = false;
    }
    if (this.wing > 0) { this.wing -= STEP; k.wing = true; }
    else if (hop) { this.wing = 0.05; k.wing = !this.last; }
    else k.wing = hold;
    // The key must come up before it can hop again.
    if (hop && this.last && w.grounded) { k.wing = false; this.wing = 0; }
    this.last = k.wing;
    return k;
  }
  private last = false; private run = 1;
}

/** Rides a whole stage. `limit`: gives up after this many seconds. */
export function ride(w: World, pilot: Pilot, limit = 180): World {
  while (w.status === 'riding' && w.time < limit) w.step(pilot.keys(w));
  return w;
}
