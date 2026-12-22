/**
 * Sky Bashers' computer players. A bot looks around every so often (quicker when more skilful), picks what to do, and holds
 * those buttons until it looks again. `skill` runs from 0 (dawdles, forgets to shield, sometimes falls) to 1. The same bot
 * plays the pupil's part in scripts/bashers-sim.ts, which plays every fight through many times.
 */
import { MOVES, NO_INPUT, type Fight, type Fighter, type Input } from './sim';

export class Bot {
  private look = 0;
  private plan: Input = { ...NO_INPUT };
  private target = -1;
  private retarget = 0;
  private hold = 0;
  private wander = 0;
  private rest = 0;

  /** A one-life rival (only the very first fight) minds the edges, so the pupil has to be the one who knocks it off. */
  private readonly careful: boolean;

  constructor(private readonly fight: Fight, private readonly id: number, private readonly skill: number, private readonly rng: () => number) {
    const me = fight.fighters[id];
    this.careful = me.human < 0 && me.lives === 1;
    this.look = 0.4 + rng() * 0.8;
  }

  next(dt: number): Input {
    const f = this.fight.fighters[this.id];
    if (f.out || f.away > 0) return NO_INPUT;
    return this.careful ? this.offTheEdge(f, this.steer(f, dt)) : this.steer(f, dt);
  }

  /** Never walks off the end of the island by itself, or uses a special (which can carry it off). */
  private offTheEdge(f: Fighter, asked: Input): Input {
    const plan = { ...asked, power: false };
    const out = Math.sign(f.x);
    const home = this.fight.platforms.filter((p) => p.main).sort((a, b) => Math.abs(a.px - f.x) - Math.abs(b.px - f.x))[0];
    if (!home || Math.sign(plan.x) !== out || (f.x - home.px) * out < home.w / 2 - 2) return plan;
    return { ...plan, x: -out * 0.5, power: false };
  }

  private steer(f: Fighter, dt: number): Input {
    this.look -= dt;
    this.retarget -= dt;
    this.hold -= dt;
    this.rest -= dt;
    if (this.hold > 0) return this.plan;
    if (this.offStage(f)) return (this.plan = this.recover(f));
    if (this.look > 0) return this.plan.jump || this.plan.bash || this.plan.power ? (this.plan = { ...this.plan, jump: false, bash: false, power: false }) : this.plan;
    this.look = 0.34 - 0.24 * this.skill + this.rng() * (0.3 - 0.2 * this.skill);
    return (this.plan = this.think(f));
  }

  private offStage(f: Fighter): boolean {
    const g = this.fight;
    if (f.ground >= 0) return false;
    // Anything solid under us?
    return !g.platforms.some((p) => !p.gone && Math.abs(f.x - p.px) < p.w / 2 && p.py <= f.y + 0.2);
  }

  private recover(f: Fighter): Input {
    const g = this.fight;
    const home = g.platforms.filter((p) => p.main).sort((a, b) => Math.abs(a.px - f.x) - Math.abs(b.px - f.x))[0];
    const edge = home.px + Math.sign(f.x - home.px) * (home.w / 2 - 0.6);
    const x = Math.sign(edge - f.x);
    let jump = false;
    if (f.stun <= 0 && f.vy < 2 && (f.y < 1.2 || Math.abs(f.x) > g.edge + 3)) {
      // Presses again only after letting go; a less skilful bot is slower to press, and now and then too late.
      jump = !f.prev.jump && (this.careful || this.rng() < 0.12 + 0.6 * this.skill);
    }
    return { x, y: f.y < 0 ? 0.3 : 0, jump, bash: false, power: false, shield: false };
  }

  private think(f: Fighter): Input {
    const g = this.fight;
    const s = this.skill;
    const out: Input = { ...NO_INPUT };
    if (this.rest > 0) return out;
    // Step out of the way of a geyser or a bolt.
    const zone = g.zones.find((z) => z.warn > 0 && Math.abs(z.x - f.x) < 1.6);
    if (zone && this.rng() < 0.25 + s * 0.7) return { ...out, x: f.x >= zone.x === f.x < g.edge - 2 ? 1 : -1 };
    // Off a crumbling biscuit.
    const under = f.ground >= 0 ? g.platforms[f.ground] : null;
    if (under?.crumbles && under.crack > 0.3) return { ...out, x: Math.sign(-f.x) || 1, jump: true };

    const foes = g.foes(f);
    if (!foes.length) return { ...out, x: Math.abs(f.x) > 2 ? -Math.sign(f.x) * 0.6 : 0 };
    if (this.retarget <= 0 || !foes.some((o) => o.id === this.target)) {
      this.retarget = 2 + this.rng() * 3;
      const by = foes.map((o) => ({ o, d: Math.hypot(o.x - f.x, o.y - f.y) + this.rng() * 5 }));
      this.target = by.sort((a, b) => a.d - b.d)[0].o.id;
    }
    // Anyone close takes over.
    const close = foes.filter((o) => Math.hypot(o.x - f.x, o.y - f.y) < 1.8)[0];
    const o = close ?? foes.find((q) => q.id === this.target) ?? foes[0];
    const dx = o.x - f.x;
    const dy = o.y - f.y;
    const ax = Math.abs(dx);
    const dir = Math.sign(dx) || 1;
    const reach = 1.75 * g.size(f);

    // A pause now and then: the openings a new player needs.
    if (this.rng() < 0.22 * (1 - s) * (1 - s)) {
      this.rest = 0.3 + this.rng() * 0.6 * (1 - s);
      return out;
    }
    // A nearby prize.
    const prize = g.items.find((it) => it.landed && Math.abs(it.x - f.x) < 5 && Math.abs(it.y - f.y) < 1.5);
    if (prize && ax > 2.5 && this.rng() < 0.5) return { ...out, x: Math.sign(prize.x - f.x) };

    // Shield a swing that is coming.
    const coming = o.move && o.t < MOVES[o.move].start + 0.04 && ax < 2.2 && Math.abs(dy) < 1.5;
    if ((coming || (o.charging && ax < 2.6)) && f.ground >= 0 && f.shield > 0.3 && this.rng() < s * 0.75) {
      this.hold = 0.3;
      return { ...out, shield: true };
    }
    // The special.
    if (f.cooldown <= 0 && this.rng() < 0.12 + 0.35 * s && this.specialFits(f, dx, dy)) return { ...out, x: dir * 0.4, power: true };

    if (ax < reach && Math.abs(dy) < 1.3) {
      if (this.rng() > 0.35 + 0.6 * s) return { ...out, x: this.rng() < 0.5 ? -dir * 0.8 : 0 };
      if (f.ground < 0) return { ...out, x: dir * 0.4, bash: true };
      // Tired-out rivals get the big swing.
      if ((o.pct > 55 || o.dizzy > 0 || o.frozen > 0) && this.rng() < 0.25 + 0.4 * s) {
        this.hold = 0.42 + this.rng() * 0.5 * s;
        return { ...out, x: dir * 0.35, bash: true };
      }
      const pick = this.rng();
      if (pick < 0.16) return { ...out, y: 1, bash: true };
      if (pick < 0.28) return { ...out, y: -1, bash: true };
      return { ...out, x: dir * 0.35, bash: true };
    }
    if (ax < 1.2 && dy > 1 && dy < 2.6) return { ...out, y: 1, bash: true };
    if (f.ground < 0 && ax < 1 && dy < -0.8 && f.x > -g.edge && f.x < g.edge && this.rng() < 0.3 + 0.3 * s) return { ...out, y: -1, bash: true };
    // Go after them, but not off the edge.
    const safeX = Math.abs(f.x) < g.edge - 0.9 || Math.sign(dx) !== Math.sign(f.x);
    out.x = safeX ? dir : 0;
    if (Math.abs(o.x) > g.edge && ax < 5) out.x = Math.abs(f.x) < g.edge - 1.4 ? dir * 0.6 : 0;
    if (dy > 1.4 && ax < 5 && this.rng() < 0.4 + 0.4 * s) out.jump = true;
    if (dy < -1.4 && under && !under.main && this.rng() < 0.5) out.y = -1;
    if (ax > 5 && this.rng() < 0.05) out.jump = true;
    this.wander = this.wander > 0 ? this.wander - 1 : this.rng() < 0.12 * (1 - s) ? 3 : 0;
    if (this.wander > 0) out.x *= -0.6;
    return out;
  }

  private specialFits(f: Fighter, dx: number, dy: number): boolean {
    const ax = Math.abs(dx);
    const edge = this.fight.edge;
    const nearEdge = Math.abs(f.x + Math.sign(dx) * 6) > edge + 1;
    switch (f.hero.id) {
      case 'kiwi': return ax < 5.5 && ax > 1 && Math.abs(dy) < 1 && !nearEdge;
      case 'woolly': return ax < 7 && Math.abs(dy) < 1.5 && !nearEdge;
      case 'penguin': return ax < 9 && Math.abs(dy) < 1.4;
      case 'kea': return ax < 6 && Math.abs(dy) < 1.4;
      case 'tuatara': return ax < 3.4 && Math.abs(dy) < 1.5;
      case 'robot': return Math.hypot(dx, dy) < 6.5;
      case 'dragon': return ax > 2 && ax < 8 && dy < 2;
      case 'tiger': return ax < 5 && dy < 2.5 && !nearEdge;
    }
  }
}
