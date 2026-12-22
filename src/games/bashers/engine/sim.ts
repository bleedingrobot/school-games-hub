/**
 * Sky Bashers' fighting, with no pictures: a side-on platform fighter where every hit adds damage and more damage means
 * a bigger launch, until someone sails off the screen. Runs in fixed steps of 1/60 s from inputs alone, so the same
 * seed and inputs always play the same way; the bots (bot.ts), the tests and scripts/bashers-sim.ts run it without a
 * screen, and view.ts draws it. The idea (damage, launches, lives, arena events, a world-by-world campaign) follows
 * Avatars Battleverse by QuestGalaxy; none of its code, art or characters is used.
 */
import { SUPER_SECONDS } from '../../../../shared/bashers/config';
import { ARENAS, type Arena, type Platform, type WorldId } from './arenas';
import { HEROES, type Hero, type HeroId } from './heroes';

export const STEP = 1 / 60;
const GRAVITY = 38;
const MAX_FALL = 19;
/** How far past the arena's edge (and how high or low) a fighter is out. */
export const OUT = { side: 6.5, top: 12.5, bottom: -7 };
/** Every launch is this much bigger than MOVES says: fights last about a minute. */
const LAUNCH = 1.22;

export interface Input {
  x: number;
  y: number;
  jump: boolean;
  bash: boolean;
  power: boolean;
  shield: boolean;
}
export const NO_INPUT: Input = { x: 0, y: 0, jump: false, bash: false, power: false, shield: false };

export type Mode = 'stand' | 'rush' | 'team' | 'survive' | 'boss';

export interface FighterSetup {
  hero: HeroId;
  colour?: number;
  team: number;
  lives: number;
  /** A person (0 or 1), or a bot with this skill (0 to 1). */
  human?: number;
  skill?: number;
  size?: number;
  /** Launch taken and given, as a share (bosses are hard to launch; a new player is a little harder to launch). */
  sturdy?: number;
  strength?: number;
  name?: string;
}

export interface FightSetup {
  arena: WorldId;
  mode: Mode;
  seconds: number;
  fighters: FighterSetup[];
  items?: boolean;
  events?: boolean;
  seed?: number;
}

interface Move {
  start: number;
  stop: number;
  end: number;
  dmg: number;
  base: number;
  grow: number;
  /** Launch angle in degrees: 0 forward, 90 up. */
  angle: number;
  ox: number;
  oy: number;
  r: number;
  lunge?: number;
}

export type MoveName = 'jab1' | 'jab2' | 'jab3' | 'upper' | 'sweep' | 'air' | 'airUp' | 'airDown' | 'smash';
export const MOVES: Record<MoveName, Move> = {
  jab1: { start: 0.05, stop: 0.14, end: 0.24, dmg: 4, base: 3.6, grow: 0.012, angle: 30, ox: 0.95, oy: 0.75, r: 0.75, lunge: 3 },
  jab2: { start: 0.05, stop: 0.14, end: 0.26, dmg: 4, base: 3.8, grow: 0.012, angle: 30, ox: 0.95, oy: 0.75, r: 0.75, lunge: 3 },
  jab3: { start: 0.08, stop: 0.2, end: 0.42, dmg: 7, base: 8, grow: 0.09, angle: 40, ox: 1.05, oy: 0.75, r: 0.9, lunge: 6 },
  upper: { start: 0.07, stop: 0.22, end: 0.4, dmg: 7, base: 10, grow: 0.075, angle: 82, ox: 0.35, oy: 1.6, r: 0.95 },
  sweep: { start: 0.07, stop: 0.2, end: 0.38, dmg: 6, base: 7, grow: 0.065, angle: 60, ox: 0.95, oy: 0.3, r: 0.85, lunge: 4 },
  air: { start: 0.05, stop: 0.26, end: 0.36, dmg: 6, base: 7, grow: 0.07, angle: 42, ox: 0.6, oy: 0.75, r: 1 },
  airUp: { start: 0.05, stop: 0.22, end: 0.36, dmg: 6, base: 8, grow: 0.07, angle: 80, ox: 0.1, oy: 1.6, r: 0.95 },
  airDown: { start: 0.1, stop: 0.36, end: 0.48, dmg: 8, base: 8, grow: 0.07, angle: -70, ox: 0.1, oy: -0.2, r: 0.85 },
  smash: { start: 0.07, stop: 0.22, end: 0.5, dmg: 10, base: 10, grow: 0.115, angle: 38, ox: 1.15, oy: 0.75, r: 1.05, lunge: 7 },
};
const CHARGE_FULL = 0.9;

export type ItemKind = 'star' | 'heart' | 'bubble' | 'boots';
export const ITEM_WORDS: Record<ItemKind, string> = { star: 'Hit harder!', heart: 'Damage healed!', bubble: 'Bubble shield!', boots: 'Speedy boots!' };

export interface Fighter {
  id: number;
  hero: Hero;
  colour: number;
  team: number;
  human: number;
  skill: number;
  name: string;
  baseSize: number;
  sturdy: number;
  strength: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  ground: number;
  dropping: number;
  jumps: number;
  rescue: boolean;
  dodged: boolean;
  pct: number;
  lives: number;
  out: boolean;
  /** Seconds until coming back after being knocked out (0: playing). */
  away: number;
  safe: number;
  stun: number;
  spin: number;
  frozen: number;
  dizzy: number;
  move: MoveName | null;
  special: number;
  t: number;
  hits: number[];
  queued: boolean;
  charge: number;
  charging: boolean;
  smashPower: number;
  cooldown: number;
  shield: number;
  guarding: boolean;
  roll: number;
  rollDir: number;
  superFor: number;
  starFor: number;
  bootsFor: number;
  bubble: boolean;
  lastHitBy: number;
  lastHitAt: number;
  kos: number;
  falls: number;
  /** Has pressed or pushed anything at all: a pupil who never has can't win on time. */
  acted: boolean;
  combo: number;
  comboAt: number;
  prev: Input;
  input: Input;
}

export interface Shot {
  kind: 'snow' | 'gust' | 'fire';
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  r: number;
  hits: number[];
}
export interface Item { kind: ItemKind; x: number; y: number; vy: number; life: number; landed: boolean }
export interface Zone { kind: 'geyser' | 'bolt'; x: number; y: number; warn: number; go: number }

export type FightEvent =
  | { type: 'hit'; x: number; y: number; power: number; by: number; to: number; dmg: number }
  | { type: 'block' | 'land' | 'jump' | 'rescue' | 'swing' | 'charge' | 'spawn' | 'climb' | 'crack' | 'spring' | 'bump' | 'dizzy'; x: number; y: number; who: number }
  | { type: 'ko'; x: number; y: number; who: number; by: number; last: boolean }
  | { type: 'special'; x: number; y: number; who: number; hero: HeroId }
  | { type: 'shock' | 'bang' | 'geyser' | 'bolt' | 'freeze'; x: number; y: number }
  | { type: 'zap'; x: number; y: number; x2: number; y2: number }
  | { type: 'item'; x: number; y: number; who: number; kind: ItemKind }
  | { type: 'super'; x: number; y: number; who: number }
  | { type: 'wind'; dir: number };

export interface Result { win: boolean; stars: number; kos: number; falls: number; seconds: number; winner: number }

/** Small seeded random numbers (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const toward = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

export interface LivePlatform extends Platform {
  px: number;
  py: number;
  dx: number;
  dy: number;
  /** Crumbling: seconds since stepped on (-1: whole); gone while over CRUMBLE_AFTER. */
  crack: number;
  gone: boolean;
}
const CRUMBLE_AFTER = 0.9;
const CRUMBLE_BACK = 4.5;

export class Fight {
  readonly arena: Arena;
  readonly mode: Mode;
  readonly seconds: number;
  readonly rng: () => number;
  readonly fighters: Fighter[];
  readonly platforms: LivePlatform[];
  readonly edge: number;
  shots: Shot[] = [];
  items: Item[] = [];
  zones: Zone[] = [];
  events: FightEvent[] = [];
  t = 0;
  wind = 0;
  pause = 0;
  result: Result | null = null;
  /** Out of lives but a Comeback can still be won: the page decides, and the fight waits. */
  waiting = false;
  /** Set false once the Comeback offer has been used (or there is none). */
  comeback = false;
  private nextItem = 7;
  private nextZone = 4;
  private readonly itemsOn: boolean;
  private readonly eventsOn: boolean;

  constructor(readonly setup: FightSetup) {
    this.arena = ARENAS[setup.arena];
    this.mode = setup.mode;
    this.seconds = setup.seconds;
    this.rng = seeded(setup.seed ?? 1);
    this.itemsOn = setup.items !== false;
    this.eventsOn = setup.events !== false;
    this.platforms = this.arena.platforms.map((p) => ({ ...p, px: p.x, py: p.y, dx: 0, dy: 0, crack: -1, gone: false }));
    this.edge = Math.max(...this.platforms.filter((p) => p.main).map((p) => Math.abs(p.x) + p.w / 2));
    const n = setup.fighters.length;
    this.fighters = setup.fighters.map((f, i) => {
      const spread = this.edge * 1.5;
      const x = n === 1 ? 0 : -spread / 2 + (spread * i) / (n - 1);
      return {
        id: i, hero: HEROES[f.hero], colour: f.colour ?? 0, team: f.team, human: f.human ?? -1, skill: f.skill ?? 0,
        name: f.name ?? HEROES[f.hero].name, baseSize: f.size ?? 1, sturdy: f.sturdy ?? 1, strength: f.strength ?? 1,
        x, y: 0, vx: 0, vy: 0, face: x <= 0 ? 1 : -1, ground: 0, dropping: 0, jumps: 0, rescue: false, dodged: false,
        pct: 0, lives: f.lives, out: false, away: 0, safe: 0, stun: 0, spin: 0, frozen: 0, dizzy: 0,
        move: null, special: -1, t: 0, hits: [], queued: false, charge: 0, charging: false, smashPower: 0,
        cooldown: 1.5, shield: 1, guarding: false, roll: 0, rollDir: 1, superFor: 0, starFor: 0, bootsFor: 0, bubble: false,
        lastHitBy: -1, lastHitAt: -99, kos: 0, falls: 0, acted: false, combo: 0, comboAt: -9, prev: { ...NO_INPUT }, input: { ...NO_INPUT },
      };
    });
  }

  size(f: Fighter): number { return f.baseSize * (f.superFor > 0 ? 1.35 : 1); }
  free(f: Fighter): boolean { return !f.out && f.away <= 0 && f.stun <= 0 && f.frozen <= 0 && f.dizzy <= 0 && f.roll <= 0 && f.special < 0; }
  foes(f: Fighter): Fighter[] { return this.fighters.filter((o) => o.team !== f.team && !o.out && o.away <= 0); }
  timeLeft(): number { return Math.max(0, this.seconds - this.t); }
  score(f: Fighter): number { return f.kos - f.falls; }

  /** Super power (a right answer): big, strong and speedy for a while, with the special ready. */
  superPower(id: number): void {
    const f = this.fighters[id];
    f.superFor = SUPER_SECONDS;
    f.cooldown = 0;
    f.pct = Math.max(0, f.pct - 20);
    this.events.push({ type: 'super', x: f.x, y: f.y + 1, who: id });
  }

  /** The Comeback was answered: right gives one more life; either way the fight goes on. */
  settleComeback(right: boolean): void {
    this.comeback = false;
    this.waiting = false;
    const me = this.fighters.find((f) => f.human === 0);
    if (me && right) {
      me.lives = 1;
      me.out = false;
      me.away = 0.6;
      me.pct = 0;
    }
  }

  step(): void {
    if (this.result || this.waiting) return;
    if (this.pause > 0) {
      this.pause--;
      return;
    }
    const dt = STEP;
    this.t += dt;
    this.movePlatforms(dt);
    if (this.eventsOn) this.arenaEvents(dt);
    for (const f of this.fighters) if (!f.out) this.stepFighter(f, dt);
    this.separate(dt);
    for (const f of this.fighters) if (!f.out && f.away <= 0) this.strike(f);
    this.stepShots(dt);
    this.stepItems(dt);
    for (const f of this.fighters) if (!f.out && f.away <= 0) this.checkOut(f);
    this.checkEnd();
  }

  // ------------------------------------------------------------------ the arena

  private movePlatforms(dt: number): void {
    for (const p of this.platforms) {
      const x = p.px;
      const y = p.py;
      if (p.move) {
        const a = 2 * Math.PI * (this.t / p.move.period + (p.move.phase ?? 0));
        p.px = p.x + p.move.ax * Math.sin(a);
        p.py = p.y + p.move.ay * Math.sin(a);
      }
      p.dx = p.px - x;
      p.dy = p.py - y;
      if (p.crumbles && p.crack >= 0) {
        p.crack += dt;
        if (!p.gone && p.crack > CRUMBLE_AFTER) {
          p.gone = true;
          this.events.push({ type: 'crack', x: p.px, y: p.py, who: -1 });
        } else if (p.crack > CRUMBLE_BACK) {
          p.gone = false;
          p.crack = -1;
        }
      }
    }
  }

  private arenaEvents(dt: number): void {
    const a = this.arena;
    if (a.wind) {
      const at = this.t % a.wind.period;
      const on = at > a.wind.period - a.wind.on;
      const dir = Math.floor(this.t / a.wind.period) % 2 ? 1 : -1;
      const want = on ? dir * a.wind.force : 0;
      if (want && !this.wind) this.events.push({ type: 'wind', dir });
      this.wind = want;
    }
    this.nextZone -= dt;
    if (this.nextZone <= 0) {
      if (a.geysers) {
        this.nextZone = a.geysers.period;
        const at = a.geysers.at[Math.floor(this.rng() * a.geysers.at.length)];
        this.zones.push({ kind: 'geyser', x: at, y: 0, warn: 1.3, go: 0.45 });
      } else if (a.lightning) {
        this.nextZone = a.lightning.period;
        this.zones.push({ kind: 'bolt', x: (this.rng() * 2 - 1) * (this.edge - 1), y: 0, warn: 1.4, go: 0.25 });
      } else this.nextZone = 999;
    }
    for (const z of this.zones) {
      if (z.warn > 0) {
        z.warn -= dt;
        if (z.warn <= 0) this.events.push({ type: z.kind, x: z.x, y: z.y });
        continue;
      }
      z.go -= dt;
      for (const f of this.fighters) {
        if (f.out || f.away > 0 || f.safe > 0 || Math.abs(f.x - z.x) > 1.05 || f.y > 5.5 || f.y < -0.5) continue;
        this.hurt(f, -1, 8, z.kind === 'geyser' ? 16 : 11, 0.03, 90, 1);
        f.safe = Math.max(f.safe, 0.6);
      }
    }
    this.zones = this.zones.filter((z) => z.warn > 0 || z.go > 0);
  }

  private stepItems(dt: number): void {
    if (this.itemsOn) {
      this.nextItem -= dt;
      if (this.nextItem <= 0) {
        this.nextItem = 9 + this.rng() * 5;
        const kinds: ItemKind[] = ['star', 'heart', 'bubble', 'boots'];
        this.items.push({ kind: kinds[Math.floor(this.rng() * 4)], x: (this.rng() * 2 - 1) * (this.edge - 1.5), y: 11, vy: -3, life: 14, landed: false });
      }
    }
    for (const it of this.items) {
      it.life -= dt;
      if (!it.landed) {
        const was = it.y;
        it.y += it.vy * dt;
        const p = this.platforms.find((q) => !q.gone && !q.crumbles && !q.move && Math.abs(it.x - q.px) < q.w / 2 && was >= q.py + 0.5 && it.y <= q.py + 0.5);
        if (p) {
          it.y = p.py + 0.5;
          it.landed = true;
        }
      }
      for (const f of this.fighters) {
        if (it.life <= 0 || f.out || f.away > 0 || Math.hypot(f.x - it.x, f.y + 0.7 - it.y) > 1.1 * this.size(f)) continue;
        it.life = 0;
        if (it.kind === 'star') f.starFor = 9;
        else if (it.kind === 'heart') f.pct = Math.max(0, f.pct - 40);
        else if (it.kind === 'bubble') f.bubble = true;
        else f.bootsFor = 9;
        this.events.push({ type: 'item', x: it.x, y: it.y, who: f.id, kind: it.kind });
      }
    }
    this.items = this.items.filter((it) => it.life > 0 && it.y > OUT.bottom);
  }

  // ------------------------------------------------------------------ one fighter

  private stepFighter(f: Fighter, dt: number): void {
    const i = f.input;
    const pressed = { jump: i.jump && !f.prev.jump, bash: i.bash && !f.prev.bash, power: i.power && !f.prev.power, shield: i.shield && !f.prev.shield };
    f.prev = { ...i };
    if (i.x || i.y || i.jump || i.bash || i.power || i.shield) f.acted = true;
    f.cooldown = Math.max(0, f.cooldown - dt);
    f.superFor = Math.max(0, f.superFor - dt);
    f.starFor = Math.max(0, f.starFor - dt);
    f.bootsFor = Math.max(0, f.bootsFor - dt);
    f.safe = Math.max(0, f.safe - dt);
    f.dropping = Math.max(0, f.dropping - dt);
    if (f.away > 0) {
      f.away -= dt;
      if (f.away <= 0) this.spawn(f);
      return;
    }
    if (f.frozen > 0) f.frozen -= dt;
    if (f.dizzy > 0) f.dizzy -= dt;
    if (f.stun > 0) f.stun -= dt;
    const onGround = f.ground >= 0;
    const free = this.free(f);

    // ---- shield, roll and dodge
    f.guarding = free && i.shield && onGround && !f.move && !f.charging;
    if (f.guarding) {
      f.shield -= dt * 0.28;
      if (f.shield <= 0) this.breakShield(f);
      else if (Math.abs(i.x) > 0.6) {
        f.guarding = false;
        f.roll = 0.36;
        f.rollDir = Math.sign(i.x);
        f.shield -= 0.12;
        f.safe = Math.max(f.safe, 0.3);
      }
    } else f.shield = Math.min(1, f.shield + dt * 0.16);
    if (free && pressed.shield && !onGround && !f.dodged && !f.move) {
      f.dodged = true;
      f.safe = Math.max(f.safe, 0.38);
      f.roll = 0.22;
      f.rollDir = Math.abs(i.x) > 0.3 ? Math.sign(i.x) : 0;
      f.vy = Math.max(f.vy, 2);
    }
    if (f.roll > 0) {
      f.roll -= dt;
      f.vx = f.rollDir * 12;
    }

    // ---- run
    const can = this.free(f) && !f.guarding;
    const speed = f.hero.speed * (f.superFor > 0 ? 1.15 : 1) * (f.bootsFor > 0 ? 1.35 : 1);
    if (can) {
      const busy = f.move !== null || f.charging;
      const want = busy && onGround ? 0 : i.x * speed;
      const grip = onGround ? (this.arena.ice ? (want ? 26 : 9) : want ? 90 : 70) : 42;
      f.vx = toward(f.vx, want, grip * dt);
      if (!busy && Math.abs(i.x) > 0.25) f.face = i.x > 0 ? 1 : -1;
      if (pressed.jump) this.jump(f, i);
      // A short tap is a short hop.
      if (!i.jump && f.vy > 7 && f.jumps === 1 && !f.rescue && !f.move) f.vy = toward(f.vy, 7, 60 * dt);
      if (i.y < -0.6 && onGround && !this.platforms[f.ground]?.main && !busy) {
        f.dropping = 0.22;
        f.ground = -1;
      }
      this.bash(f, i, pressed.bash);
      if (pressed.power && f.cooldown <= 0 && f.special < 0) this.startSpecial(f);
    } else if (f.stun > 0) {
      // Hold a way to bend the launch a little.
      f.vx = f.vx * (1 - 0.9 * dt) + i.x * 7 * dt;
    } else if (onGround && f.roll <= 0 && f.special < 0) f.vx = toward(f.vx, 0, (this.arena.ice ? 12 : 60) * dt);

    if (f.move) {
      f.t += dt;
      const m = MOVES[f.move];
      if (pressed.bash && f.t > 0.04) f.queued = true;
      if (f.t >= m.end || (f.queued && f.t > m.stop + 0.03 && (f.move === 'jab1' || f.move === 'jab2'))) {
        const next = f.queued && onGround && Math.abs(i.y) < 0.6 ? (f.move === 'jab1' ? 'jab2' : f.move === 'jab2' ? 'jab3' : null) : null;
        f.move = null;
        f.queued = false;
        if (next) this.startMove(f, next);
        else if (i.bash && onGround && this.free(f)) {
          f.charging = true;
          f.charge = 0;
        }
      }
    }
    if (f.special >= 0) this.runSpecial(f, dt);

    // ---- fall and land
    const g = GRAVITY * (this.arena.gravity ?? 1);
    if (f.special < 0 || f.hero.id !== 'kiwi' || f.special > 0.42) f.vy -= g * dt * (f.stun > 0 ? 0.72 : 1);
    const fastest = i.y < -0.6 && f.vy < 0 && f.stun <= 0 ? MAX_FALL * 1.45 : MAX_FALL;
    if (f.vy < -fastest && !(f.special >= 0 && f.hero.id === 'tuatara')) f.vy = -fastest;
    if (this.wind) f.vx += this.wind * dt * (onGround ? 0.6 : 1);
    const wasY = f.y;
    if (f.ground >= 0) {
      const p = this.platforms[f.ground];
      f.x += p.dx + (p.belt ?? 0) * dt;
      f.y += p.dy;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    this.landOn(f, wasY);
    this.bumpers(f);
    if (f.spin > 0) f.spin = Math.max(0, f.spin - dt);
  }

  private landOn(f: Fighter, wasY: number): void {
    const before = f.ground;
    f.ground = -1;
    if (f.vy > 0.01) return;
    for (let n = 0; n < this.platforms.length; n++) {
      const p = this.platforms[n];
      if (p.gone || (f.dropping > 0 && !p.main)) continue;
      if (Math.abs(f.x - p.px) > p.w / 2 + 0.25) continue;
      if (wasY >= p.py - p.dy - 0.12 && f.y <= p.py + 0.001) {
        // A hard launch into the floor bounces.
        if (f.stun > 0.12 && f.vy < -9) {
          f.y = p.py;
          f.vy = -f.vy * 0.6;
          return;
        }
        if (before < 0) {
          if (f.vy < -3) this.events.push({ type: 'land', x: f.x, y: p.py, who: f.id });
          if (f.move === 'air' || f.move === 'airUp' || f.move === 'airDown') f.move = null;
        }
        f.y = p.py;
        f.vy = 0;
        f.ground = n;
        f.jumps = 0;
        f.rescue = false;
        f.dodged = false;
        if (p.crumbles && p.crack < 0) p.crack = 0;
        if (this.eventsOn && p.main && this.arena.springs?.some((s) => Math.abs(s - f.x) < 0.7) && f.special < 0) {
          f.vy = 23;
          f.ground = -1;
          f.jumps = 1;
          this.events.push({ type: 'spring', x: f.x, y: f.y, who: f.id });
        }
        return;
      }
      // Just below the edge of the big island and holding towards it: climb back up.
      if (p.main && f.stun <= 0 && f.frozen <= 0 && f.y < p.py && f.y > p.py - 1.5) {
        const side = f.x < p.px ? -1 : 1;
        const edgeX = p.px + (side * p.w) / 2;
        if (Math.abs(f.x - edgeX) < 0.85 && Math.abs(edgeX) >= this.edge - 0.1 && f.input.x * side < -0.3) {
          f.x = edgeX - side * 0.45;
          f.y = p.py;
          f.vy = 0;
          f.vx = -side * 3;
          f.ground = n;
          f.jumps = 0;
          f.rescue = false;
          f.dodged = false;
          f.safe = Math.max(f.safe, 0.3);
          this.events.push({ type: 'climb', x: f.x, y: f.y, who: f.id });
          return;
        }
      }
    }
  }

  private bumpers(f: Fighter): void {
    if (!this.eventsOn) return;
    for (const b of this.arena.bumpers ?? []) {
      const dx = f.x - b.x;
      const dy = f.y + 0.7 - b.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d > 1.25) continue;
      f.vx = (dx / d) * 14;
      f.vy = Math.max(6, (dy / d) * 14);
      f.x = b.x + (dx / d) * 1.27;
      f.ground = -1;
      this.events.push({ type: 'bump', x: b.x, y: b.y, who: f.id });
    }
  }

  private jump(f: Fighter, i: Input): void {
    const spring = f.hero.jump * (f.superFor > 0 ? 1.06 : 1);
    if (f.move && f.ground >= 0 && f.t < MOVES[f.move].stop) return;
    f.charging = false;
    if (f.ground >= 0) {
      f.move = null;
      f.vy = spring;
      f.jumps = 1;
      f.ground = -1;
      this.events.push({ type: 'jump', x: f.x, y: f.y, who: f.id });
    } else if (f.jumps <= f.hero.airJumps) {
      // Walking off an edge uses up the first jump.
      f.jumps = Math.max(1, f.jumps) + 1;
      f.vy = spring * 0.94;
      if (Math.abs(i.x) > 0.3) f.vx = i.x * f.hero.speed;
      this.events.push({ type: 'jump', x: f.x, y: f.y, who: f.id });
    } else if (!f.rescue) {
      // The last jump of all is the rescue boost: a big whoosh up and in, once until you land.
      f.rescue = true;
      f.vy = 19.5;
      f.vx = i.x * f.hero.speed * 1.1;
      f.move = null;
      f.safe = Math.max(f.safe, 0.15);
      this.events.push({ type: 'rescue', x: f.x, y: f.y, who: f.id });
    }
  }

  private startMove(f: Fighter, name: MoveName): void {
    f.move = name;
    f.t = 0;
    f.hits = [];
    f.queued = false;
    const m = MOVES[name];
    if (m.lunge && f.ground >= 0) f.vx = f.face * m.lunge;
    this.events.push({ type: 'swing', x: f.x, y: f.y, who: f.id });
  }

  private bash(f: Fighter, i: Input, pressed: boolean): void {
    if (f.charging) {
      f.charge += STEP;
      if (f.ground < 0) f.charging = false;
      else if (!i.bash || f.charge > CHARGE_FULL + 0.8) {
        f.charging = false;
        f.smashPower = clamp(f.charge / CHARGE_FULL, 0, 1);
        if (Math.abs(i.x) > 0.3) f.face = i.x > 0 ? 1 : -1;
        this.startMove(f, 'smash');
      } else if (f.charge === STEP) this.events.push({ type: 'charge', x: f.x, y: f.y, who: f.id });
      return;
    }
    if (!pressed || f.move) return;
    if (Math.abs(i.x) > 0.3) f.face = i.x > 0 ? 1 : -1;
    if (f.ground >= 0) this.startMove(f, i.y > 0.6 ? 'upper' : i.y < -0.6 ? 'sweep' : 'jab1');
    else this.startMove(f, i.y > 0.6 ? 'airUp' : i.y < -0.6 ? 'airDown' : 'air');
  }

  // ------------------------------------------------------------------ specials

  private startSpecial(f: Fighter): void {
    f.special = 0;
    f.hits = [];
    f.move = null;
    f.charging = false;
    f.cooldown = f.hero.special.cooldown;
    if (Math.abs(f.input.x) > 0.3) f.face = f.input.x > 0 ? 1 : -1;
    if (f.hero.id === 'tuatara') {
      f.vy = 13;
      f.vx = f.face * 4;
      f.ground = -1;
    } else if (f.hero.id === 'tiger') {
      f.vy = 11;
      f.vx = f.face * 12;
      f.ground = -1;
    } else if (f.hero.id === 'kea' && f.ground < 0) f.vy = 11;
    this.events.push({ type: 'special', x: f.x, y: f.y, who: f.id, hero: f.hero.id });
  }

  private runSpecial(f: Fighter, dt: number): void {
    const was = f.special;
    f.special += dt;
    const t = f.special;
    const at = (s: number) => was < s && t >= s;
    const near = (r: number, oy: number, dmg: number, base: number, grow: number, angle: number, again = 0) => {
      for (const o of this.foes(f)) {
        if (f.hits.includes(o.id)) continue;
        if (Math.hypot(o.x - f.x, o.y + 0.7 - f.y - oy) > r * this.size(f) + 0.45 * this.size(o)) continue;
        if (!again) f.hits.push(o.id);
        else if (this.t - o.lastHitAt < again && o.lastHitBy === f.id) continue;
        this.hurt(o, f.id, dmg, base, grow, angle, o.x >= f.x ? 1 : -1);
      }
    };
    const done = () => { f.special = -1; };
    switch (f.hero.id) {
      case 'kiwi':
        if (t < 0.1) { f.vx = 0; f.vy = 0; }
        else if (t < 0.42) { f.vx = f.face * 21; f.vy = 0; near(0.9, 0.7, 9, 9, 0.085, 36); }
        else { f.vx = f.face * 5; if (t > 0.55) done(); }
        break;
      case 'woolly':
        f.vx = f.face * 11.5;
        if (f.ground >= 0) { f.vy = 8.5; f.ground = -1; }
        near(0.95, 0.6, 6, 9, 0.065, 55, 0.4);
        if (t > 1.05) done();
        break;
      case 'penguin':
        if (at(0.16)) this.shots.push({ kind: 'snow', by: f.id, x: f.x + f.face, y: f.y + 0.95, vx: f.face * 16, vy: 2.5, life: 1.3, r: 0.5, hits: [] });
        if (t > 0.4) done();
        break;
      case 'kea':
        if (at(0.14)) this.shots.push({ kind: 'gust', by: f.id, x: f.x + f.face, y: f.y + 0.9, vx: f.face * 14, vy: 0, life: 0.6, r: 1.35, hits: [] });
        if (t > 0.42) done();
        break;
      case 'tuatara':
        if (t > 0.3 && f.ground < 0) { f.vy = -27; f.vx = toward(f.vx, 0, 40 * dt); }
        if (t > 0.3 && f.ground >= 0) {
          for (const o of this.foes(f)) {
            if (Math.abs(o.x - f.x) < 3.7 * this.size(f) && Math.abs(o.y - f.y) < 1.4) this.hurt(o, f.id, 12, 10, 0.085, 62, o.x >= f.x ? 1 : -1);
          }
          this.events.push({ type: 'shock', x: f.x, y: f.y });
          f.vx = 0;
          done();
        } else if (t > 1.6) done();
        break;
      case 'robot':
        f.vx = toward(f.vx, 0, 40 * dt);
        if (at(0.18)) {
          let fx = f.x + f.face * 0.4;
          let fy = f.y + 1.2;
          let reach = 7;
          const hit: number[] = [];
          for (let n = 0; n < 2; n++) {
            const o = this.foes(f).filter((q) => !hit.includes(q.id) && Math.hypot(q.x - fx, q.y + 0.7 - fy) < reach)
              .sort((a, b) => Math.hypot(a.x - fx, a.y - fy) - Math.hypot(b.x - fx, b.y - fy))[0];
            if (!o) break;
            hit.push(o.id);
            this.events.push({ type: 'zap', x: fx, y: fy, x2: o.x, y2: o.y + 0.7 });
            this.hurt(o, f.id, 8, 7, 0.065, 50, o.x >= f.x ? 1 : -1);
            fx = o.x;
            fy = o.y + 0.7;
            reach = 4.5;
          }
        }
        if (t > 0.42) done();
        break;
      case 'dragon':
        if (at(0.18)) this.shots.push({ kind: 'fire', by: f.id, x: f.x + f.face, y: f.y + 1, vx: f.face * 12, vy: 5, life: 1.4, r: 0.5, hits: [] });
        if (t > 0.42) done();
        break;
      case 'tiger':
        if (t > 0.1) near(1.05, 0.7, 10, 9, 0.09, 48);
        if (t > 0.62 || (t > 0.25 && f.ground >= 0)) done();
        break;
    }
  }

  private stepShots(dt: number): void {
    for (const s of this.shots) {
      s.life -= dt;
      if (s.kind !== 'gust') s.vy -= (s.kind === 'snow' ? 9 : 20) * dt;
      const wasY = s.y;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const by = this.fighters[s.by];
      const floor = s.kind !== 'gust' && s.vy < 0 && this.platforms.some((p) => !p.gone && Math.abs(s.x - p.px) < p.w / 2 && wasY >= p.py && s.y <= p.py + 0.1);
      for (const o of this.foes(by)) {
        if (s.life <= 0 || s.hits.includes(o.id) || Math.hypot(o.x - s.x, o.y + 0.7 - s.y) > s.r + 0.6 * this.size(o)) continue;
        s.hits.push(o.id);
        const dir = s.vx > 0 ? 1 : -1;
        if (s.kind === 'gust') this.hurt(o, s.by, 4, 12, 0.055, 30, dir);
        else if (s.kind === 'snow') {
          if (this.hurt(o, s.by, 6, 3, 0.01, 40, dir) && o.baseSize < 1.3) {
            o.frozen = 1.1;
            o.stun = 0;
            this.events.push({ type: 'freeze', x: o.x, y: o.y });
          }
          s.life = 0;
        } else this.bang(s);
      }
      if (floor && s.life > 0) {
        if (s.kind === 'fire') this.bang(s);
        s.life = 0;
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }

  private bang(s: Shot): void {
    s.life = 0;
    this.events.push({ type: 'bang', x: s.x, y: s.y });
    for (const o of this.foes(this.fighters[s.by])) {
      if (Math.hypot(o.x - s.x, o.y + 0.7 - s.y) < 2.1 + 0.4 * this.size(o)) this.hurt(o, s.by, 10, 9, 0.085, 55, o.x >= s.x ? 1 : -1);
    }
  }

  // ------------------------------------------------------------------ hits

  private strike(f: Fighter): void {
    if (!f.move) return;
    const m = MOVES[f.move];
    if (f.t < m.start || f.t > m.stop) return;
    const s = this.size(f);
    const hx = f.x + f.face * m.ox * s;
    const hy = f.y + m.oy * s;
    for (const o of this.foes(f)) {
      if (f.hits.includes(o.id)) continue;
      const os = this.size(o);
      // The nearest point of the other's body (a standing capsule).
      const cy = clamp(hy, o.y + 0.4 * os, o.y + 1.15 * os);
      if (Math.hypot(o.x - hx, cy - hy) > m.r * s + 0.42 * os) continue;
      f.hits.push(o.id);
      const c = f.move === 'smash' ? f.smashPower : 0;
      let angle = m.angle;
      if (f.move === 'airDown' && o.ground >= 0) angle = 65;
      this.hurt(o, f.id, m.dmg + 8 * c, m.base + 3 * c, m.grow + 0.05 * c, angle, f.move === 'air' || f.move === 'airDown' ? (o.x >= f.x ? 1 : -1) : f.face);
    }
  }

  /** Damage and a launch. True if it landed (not shielded, not safe). */
  private hurt(o: Fighter, by: number, dmg: number, base: number, grow: number, angle: number, dir: number): boolean {
    if (o.safe > 0 || o.out || o.away > 0) return false;
    const a = by >= 0 ? this.fighters[by] : null;
    const strong = a ? a.hero.power * a.strength * (a.superFor > 0 ? 1.3 : 1) * (a.starFor > 0 ? 1.3 : 1) : 1;
    if (o.guarding && o.shield > 0) {
      o.shield -= dmg * 0.022 * strong;
      o.vx = dir * 5;
      this.events.push({ type: 'block', x: o.x, y: o.y + 0.8, who: o.id });
      if (o.shield <= 0) this.breakShield(o);
      return false;
    }
    if (o.bubble) {
      o.bubble = false;
      o.safe = 0.5;
      this.events.push({ type: 'block', x: o.x, y: o.y + 0.8, who: o.id });
      return false;
    }
    o.pct = Math.min(300, o.pct + dmg * strong);
    const sturdy = o.hero.weight * o.sturdy * (o.superFor > 0 ? 1.5 : 1) * (o.special >= 0 && o.hero.id === 'woolly' ? 2 : 1);
    const v = ((base + grow * LAUNCH * o.pct) * LAUNCH * Math.sqrt(strong)) / sturdy;
    const rad = (angle * Math.PI) / 180;
    o.vx = Math.cos(rad) * v * dir;
    o.vy = Math.sin(rad) * v;
    if (o.vy > 0.5) o.ground = -1;
    o.stun = clamp(v * 0.03, 0.12, 0.85);
    o.spin = o.stun;
    o.frozen = 0;
    o.move = null;
    o.charging = false;
    if (o.special >= 0 && v > 6) o.special = -1;
    o.lastHitBy = by;
    o.lastHitAt = this.t;
    if (a) {
      a.combo = this.t - a.comboAt < 1.6 ? a.combo + 1 : 1;
      a.comboAt = this.t;
      // A little freeze on a big hit that a person gives or takes makes it feel heavy.
      if ((a.human >= 0 || o.human >= 0) && v > 11) this.pause = Math.max(this.pause, v > 18 ? 6 : 3);
    }
    this.events.push({ type: 'hit', x: o.x, y: o.y + 0.7, power: v, by, to: o.id, dmg });
    return true;
  }

  private breakShield(f: Fighter): void {
    f.shield = 0.4;
    f.guarding = false;
    f.dizzy = 1.4;
    this.events.push({ type: 'dizzy', x: f.x, y: f.y + 1.6, who: f.id });
  }

  /** Fighters standing in each other shuffle apart. */
  private separate(dt: number): void {
    for (let a = 0; a < this.fighters.length; a++) {
      for (let b = a + 1; b < this.fighters.length; b++) {
        const p = this.fighters[a];
        const q = this.fighters[b];
        if (p.out || q.out || p.away > 0 || q.away > 0 || p.ground < 0 || q.ground < 0 || Math.abs(p.y - q.y) > 0.8) continue;
        const gap = 0.75 * (this.size(p) + this.size(q)) * 0.5;
        const dx = q.x - p.x;
        if (Math.abs(dx) >= gap) continue;
        const push = (gap - Math.abs(dx)) * 6 * dt * (dx >= 0 ? 1 : -1);
        p.x -= push;
        q.x += push;
      }
    }
  }

  // ------------------------------------------------------------------ out, back in, and the end

  private checkOut(f: Fighter): void {
    const side = this.edge + OUT.side;
    if (Math.abs(f.x) < side && f.y > OUT.bottom && (f.y < OUT.top || f.stun <= 0)) return;
    f.falls++;
    f.pct = 0;
    const by = f.lastHitBy >= 0 && this.t - f.lastHitAt < 6 ? f.lastHitBy : -1;
    if (by >= 0) this.fighters[by].kos++;
    f.lastHitBy = -1;
    const endless = this.mode === 'rush' || (this.mode === 'survive' && f.human < 0);
    if (!endless) f.lives--;
    const last = !endless && f.lives <= 0;
    this.events.push({ type: 'ko', x: clamp(f.x, -side, side), y: clamp(f.y, OUT.bottom + 1, OUT.top), who: f.id, by, last });
    Object.assign(f, { move: null, special: -1, charging: false, stun: 0, frozen: 0, dizzy: 0, superFor: 0, starFor: 0, bootsFor: 0, bubble: false, roll: 0, guarding: false, vx: 0, vy: 0, ground: -1 });
    if (last) {
      f.out = true;
      if (f.human === 0 && this.comeback) this.waiting = true;
    } else f.away = 1.3;
  }

  private spawn(f: Fighter): void {
    f.away = 0;
    // The middle of a big island, or near it, high up.
    const p = this.platforms.filter((q) => q.main)[f.id % this.platforms.filter((q) => q.main).length];
    f.x = clamp(p.x + (this.rng() * 2 - 1) * (p.w / 2 - 2), -this.edge + 2, this.edge - 2);
    f.y = 8;
    f.vx = 0;
    f.vy = -2;
    f.jumps = 0;
    f.rescue = false;
    f.dodged = false;
    f.shield = 1;
    f.safe = 2.2;
    f.ground = -1;
    this.events.push({ type: 'spawn', x: f.x, y: f.y, who: f.id });
  }

  private checkEnd(): void {
    if (this.waiting) return;
    const people = this.fighters.filter((f) => f.human >= 0);
    const me = people[0] ?? this.fighters[0];
    const time = this.t >= this.seconds;
    const alive = (team: number) => this.fighters.some((f) => f.team === team && !f.out);
    const teams = [...new Set(this.fighters.map((f) => f.team))];
    const left = teams.filter(alive);
    let winner: number | null = null;
    // Time running out never hands the win to a pupil who did nothing at all.
    const idle = (f: Fighter) => (f.human >= 0 && !f.acted ? 1e9 : 0);
    if (this.mode === 'rush') {
      if (time) winner = this.best((f) => this.score(f) * 1000 + (f.human >= 0 ? 1 : 0) - idle(f));
    } else if (this.mode === 'survive') {
      if (!alive(me.team)) winner = left[0] ?? -1;
      else if (time) winner = idle(me) ? -1 : me.team;
    } else if (left.length <= 1) winner = left[0] ?? -1;
    else if (people.every((p) => !alive(p.team))) winner = left[0];
    else if (time) winner = this.best((f) => f.lives * 1000 - f.pct + (f.human >= 0 ? 0.5 : 0) - idle(f));
    if (winner === null) return;
    const win = winner === me.team;
    const stars = !win ? 0 : me.falls === 0 ? 3 : me.falls === 1 ? 2 : 1;
    this.result = { win, stars, kos: me.kos, falls: me.falls, seconds: Math.round(this.t * 10) / 10, winner };
  }

  private best(score: (f: Fighter) => number): number {
    return this.fighters.filter((f) => !f.out).sort((a, b) => score(b) - score(a))[0]?.team ?? -1;
  }
}
