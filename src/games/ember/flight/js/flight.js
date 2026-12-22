/**
 * The rules of one flight: a mission, or the Long Shift that goes on and on. No drawing and no page here, so the
 * playthrough can fly it with nobody watching. What happens is told through `say(type, data)`.
 */
import { FIRST_GAP, LANDS, MISSIONS, TUNE, fit } from './config.js';
import { riverX, seeded } from './world.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TARGETS = new Set(['winch', 'fire', 'drop', 'land', 'blaze']);
export const isTarget = (o) => TARGETS.has(o.kind);

export class Flight {
  /** mission: 1 to 20, or 0 for the Long Shift. ease: how often it was lost lately. storm: the hard version. */
  constructor({ mission = 1, heli = 'ruby', up = {}, ease = 0, storm = false, seed = 1, say = () => {} } = {}) {
    this.id = mission;
    this.shift = mission === 0;
    this.storm = storm;
    this.ease = Math.min(4, ease);
    this.kit = fit(heli, up);
    this.say = say;
    this.rand = seeded(seed * 7919 + mission * 131);
    this.m = this.shift ? { land: 0, jobs: [], perils: ['spire', 'birds'], rate: 0.6, wind: 0.06, gap: 390 } : MISSIONS[mission - 1];
    this.land = this.m.land;
    this.night = this.m.night === true;
    this.x = 0; this.alt = 380; this.z = 0;
    this.speed = 40; this.bank = 0; this.climb = 0;
    this.fuel = 100;
    this.maxHearts = this.kit.hearts + (this.ease >= 2 ? 1 : 0);
    this.hearts = this.maxHearts;
    this.water = 0; this.scoop = 0; this.reload = 0;
    this.combo = 1; this.topCombo = 1;
    this.score = 0; this.coins = 0; this.bulls = 0; this.bumps = 0;
    this.saved = 0; this.done = 0;
    this.time = 0; this.gust = 0; this.push = 0;
    this.hurt = 0; this.hero = 0; this.heroUsed = false; this.fuelUsed = false; this.reviveUsed = false;
    this.hover = false; this.winching = 0;
    this.drops = []; // water and crates in the air
    this.things = [];
    this.jobAt = 0; this.jobLeft = 0;
    this.nextTarget = FIRST_GAP;
    this.nextPeril = 240; this.nextDrum = 520; this.nextCoins = 120;
    this.chase = this.m.chase ? 150 : null;
    this.over = null; // 'won' | 'lost'
    this.why = '';
    this.aboard = [];
    this.wasAct = false;
    this.startJob();
  }

  // ---------------------------------------------------------------- jobs

  get job() { return this.m.jobs[this.jobAt] || null; }
  /** Every job left, counted (for the row of dots at the top). */
  get total() { return this.m.jobs.reduce((n, j) => n + (j.kind === 'blaze' ? j.hp : j.n || 1), 0); }

  startJob() {
    if (this.shift && !this.job) this.m.jobs.push(this.shiftJob());
    const j = this.job;
    if (!j) return this.end('won');
    this.jobLeft = j.n || 1;
    this.sent = 0;
    this.say('job', j);
  }

  /** The Long Shift makes up its own jobs, a little harder each time; every sixth is a landing: fuel, a heart, a new land. */
  shiftJob() {
    const n = this.m.jobs.length + 1;
    const lap = Math.floor((n - 1) / 6);
    const r = this.rand;
    this.m.rate = Math.min(1.7, 0.6 + n * 0.045);
    this.m.wind = Math.min(0.34, 0.05 + n * 0.012);
    this.m.gap = Math.max(300, 390 - n * 3);
    this.m.perils = ['spire', 'birds', ...(n > 3 ? ['wire'] : []), ...(n > 6 ? ['arch', 'gust'] : []), ...(this.land === 1 ? ['smoke'] : []), ...(this.land === 3 ? ['bolt'] : []), ...(this.land === 4 ? ['bomb', 'smoke'] : [])];
    if (n % 6 === 0) return { kind: 'land', refuel: true };
    const sway = this.land === 3 ? 0.13 : lap > 2 ? 0.08 : 0;
    const who = [['hiker', 'sheep'], ['hiker', 'dog'], ['skier', 'goat'], ['sailor', 'cat'], ['scientist', 'goat']][this.land];
    const pick = Math.floor(r() * 4);
    if (pick === 0) return { kind: 'fire', n: 1, sway };
    if (pick === 1) return { kind: 'drop', n: 1 };
    if (pick === 2 && lap > 0) return { kind: 'rings', n: 4 };
    return { kind: 'winch', n: 1, who, sway };
  }

  doneOne(points, label) {
    this.jobLeft -= 1;
    this.done += 1;
    this.win(points, label);
    if (this.jobLeft <= 0) {
      this.jobAt += 1;
      this.startJob();
    }
    this.nextTarget = this.z + this.gap();
  }

  gap() { return this.m.gap * (this.storm ? 0.92 : 1) * (0.9 + this.rand() * 0.2); }

  win(points, label) {
    const got = points * this.combo * (this.hero > 0 ? 2 : 1);
    this.score += got;
    this.say('win', { label, got, combo: this.combo });
    this.combo = Math.min(TUNE.comboMax, this.combo + 1);
    this.topCombo = Math.max(this.topCombo, this.combo);
  }

  end(how, why = '') {
    if (this.over) return;
    this.over = how;
    this.why = why;
    this.say('over', { how, why });
  }

  // ---------------------------------------------------------------- what is out there

  target() {
    let best = null;
    for (const o of this.things) if ((isTarget(o) || o.kind === 'ring') && !o.done && (!best || o.z < best.z)) best = o;
    return best;
  }

  add(o) {
    o.id = this.nextId = (this.nextId || 0) + 1;
    o.born = this.time;
    this.things.push(o);
    return o;
  }

  place(sway = 0) {
    const side = this.rand() > 0.5 ? 1 : -1;
    return side * (0.18 + this.rand() * (0.52 - sway));
  }

  spawnTarget() {
    const j = this.job;
    if (!j || this.nextTarget > this.z + 640) return;
    const have = this.things.filter((o) => (isTarget(o) || o.kind === 'ring') && !o.done).length;
    if (j.kind === 'rings') {
      if (have >= Math.min(5, this.jobLeft)) return;
      const last = this.lastRing || { x: 0, alt: 330 };
      const x = clamp(last.x + (this.rand() * 2 - 1) * 0.5, -0.72, 0.72);
      const alt = clamp(last.alt + (this.rand() * 2 - 1) * 230, 130, 620);
      this.lastRing = this.add({ kind: 'ring', z: this.nextTarget, x, alt, r: 0.21 });
      this.nextTarget += this.m.gap * (0.9 + this.rand() * 0.2);
      return;
    }
    if (have) return;
    const z = Math.max(this.nextTarget, this.z + 250);
    const sway = j.sway || 0;
    const x = j.kind === 'land' ? this.place(sway) * 0.6 : j.kind === 'blaze' ? this.place() * 0.6 : this.place(sway);
    const o = this.add({ kind: j.kind, z, x, base: x, sway, turn: this.rand() * 6, alt: { winch: 125, fire: 20, drop: 20, land: 30, blaze: 40 }[j.kind] });
    if (j.kind === 'winch') {
      o.who = j.who[this.sent % j.who.length];
      o.crowd = Math.min(j.crowd || 1, this.jobLeft);
      this.sent += 1;
    }
    if (j.kind === 'fire') o.hp = j.hp || 1;
    if (j.kind === 'blaze') { o.hp = j.hp; o.full = j.hp; o.crater = j.crater === true; if (o.crater) o.alt = 150; }
    if (j.kind === 'land') o.refuel = j.refuel === true;
    this.clearRound(z);
    if (j.kind !== 'winch' || !sway) this.coinTrail(z - 190, x, 6);
  }

  /** Nothing nasty within this far of a target. */
  clearRound(z) {
    this.things = this.things.filter((o) => isTarget(o) || ['ring', 'coin', 'drum'].includes(o.kind) || Math.abs(o.z - z) > 95);
  }

  coinTrail(z, toX, n) {
    const fromX = this.x * 0.5;
    const top = 300 + this.rand() * 120;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      this.add({ kind: 'coin', z: z + i * 22, x: fromX + (toX - fromX) * t, alt: top - t * 70 });
    }
  }

  spawnPerils() {
    const rate = this.m.rate * (this.storm ? 1.35 : 1) * (1 - this.ease * 0.14);
    while (this.nextPeril < this.z + 620) {
      const z = this.nextPeril;
      this.nextPeril += (105 + this.rand() * 105) / rate;
      if (this.things.some((o) => isTarget(o) && Math.abs(o.z - z) < 95)) continue;
      const kind = this.m.perils[Math.floor(this.rand() * this.m.perils.length)];
      const r = this.rand;
      if (kind === 'spire') this.add({ kind, z, x: r() * 1.7 - 0.85, alt: 0, top: 260 + r() * 260, r: 0.115 });
      else if (kind === 'birds') this.add({ kind, z, x: r() * 1.1 - 0.55, alt: 230 + r() * 260, r: 0.17, tall: 62, drift: (r() > 0.5 ? 1 : -1) * (0.05 + r() * 0.09) });
      else if (kind === 'smoke') this.add({ kind, z, x: r() * 1.4 - 0.7, alt: 0, top: 480, r: 0.15 });
      else if (kind === 'wire') this.add({ kind, z, x: 0, alt: 250 + r() * 200, r: 9, tall: 24 });
      else if (kind === 'arch') this.add({ kind, z, x: r() * 1 - 0.5, alt: 0, r: 0.34 });
      else if (kind === 'bolt') this.add({ kind, z, x: r() * 1.4 - 0.7, alt: 0, r: 0.14, beat: r() * 1.9 });
      else if (kind === 'bomb') this.add({ kind, z, x: clamp(this.x + (r() * 0.9 - 0.45), -0.85, 0.85), alt: 1000, r: 0.13, tall: 55 });
      else if (kind === 'gust') this.add({ kind, z, x: 0, push: (r() > 0.5 ? 1 : -1) * 0.55 });
    }
    while (this.nextDrum < this.z + 620) {
      const r = this.rand;
      this.add({ kind: 'drum', z: this.nextDrum, x: r() * 1.2 - 0.6, alt: 230 + r() * 200 });
      this.nextDrum += (this.fuel < 40 ? 420 : 700) + r() * 260;
    }
    while (this.nextCoins < this.z + 560) {
      const r = this.rand;
      const x = r() * 1.1 - 0.55, alt = 180 + r() * 330, bend = r() * 0.5 - 0.25, rise = r() * 160 - 80;
      for (let i = 0; i < 5; i++) this.add({ kind: 'coin', z: this.nextCoins + i * 20, x: clamp(x + bend * Math.sin(i / 1.6), -0.85, 0.85), alt: alt + rise * (i / 4) });
      this.nextCoins += 330 + r() * 220;
    }
  }

  // ---------------------------------------------------------------- one step

  /** input: bx and by from -1 to 1 (right and up), act (the big button is down), fast (turbo). */
  step(dt, input) {
    if (this.over) return;
    this.time += dt;
    this.hurt = Math.max(0, this.hurt - dt);
    this.hero = Math.max(0, this.hero - dt);
    this.reload = Math.max(0, this.reload - dt);
    this.spawnTarget();
    this.spawnPerils();

    const t = this.target();
    const press = input.act && !this.wasAct;
    this.wasAct = input.act === true;

    // How fast: cruise or turbo, and slowing by itself for someone to winch or a pad to land on.
    let want = TUNE.cruise;
    const turbo = input.fast === true;
    if (turbo) want = TUNE.turbo * this.kit.turbo;
    this.hover = false;
    if (t && (t.kind === 'winch' || t.kind === 'land')) {
      const dz = t.z - this.z;
      if (dz < 110 && dz > -14 && Math.abs(t.x - this.x) < TUNE.assist && this.alt < TUNE.assistHigh) {
        want = clamp(dz * 1.25, 0, want);
        this.hover = dz < 9;
      }
    }
    this.speed += (want - this.speed) * Math.min(1, dt * (want < this.speed ? 4.2 : 1.7));
    if (this.hover && Math.abs(t.z - this.z) < 9) this.speed = clamp((t.z - this.z) * 1.6, -8, 20);

    // Wind, and where the stick is pointing.
    const wind = this.m.wind * (this.storm ? 1.35 : 1) * (1 - this.ease * 0.1) * this.kit.wind * (this.hero > 0 ? 0 : 1);
    this.push *= Math.max(0, 1 - dt * 1.6);
    this.gust = (Math.sin(this.time * 0.8) + Math.sin(this.time * 2.1) * 0.4) * wind + this.push * this.kit.wind * (this.hero > 0 ? 0 : 1);
    this.bank += (clamp(input.bx, -1, 1) - this.bank) * Math.min(1, dt * 7);
    this.climb += (clamp(input.by, -1, 1) - this.climb) * Math.min(1, dt * 7);
    this.x = clamp(this.x + (this.bank * TUNE.bank * this.kit.bank * (this.hover ? 0.55 : 1) + this.gust * 0.55) * dt, -0.95, 0.95);
    const floor = this.floor(t);
    this.alt = clamp(this.alt + this.climb * TUNE.climb * (this.hover ? 0.55 : 1) * dt, floor, TUNE.high);
    this.z += this.speed * dt;

    // Fuel.
    const burn = turbo && !this.hover ? TUNE.fuelTurbo : this.hover ? TUNE.fuelHover : TUNE.fuelCruise;
    if (!(this.hero > 0)) this.fuel = Math.max(0, this.fuel - burn * this.kit.fuel * dt);
    if (this.fuel <= 0) return this.end('lost', 'fuel');

    // The avalanche.
    if (this.chase !== null && this.job && this.job.kind === 'rings') {
      this.chase = Math.min(220, this.chase - (7.6 * (1 - this.ease * 0.12) + (TUNE.cruise - this.speed) * 0.35) * dt);
      if (this.chase <= 0) {
        this.chase = 110;
        this.bump('snow', true);
        if (this.over) return;
      }
    } else if (this.chase !== null) this.chase = Math.min(400, this.chase + 60 * dt);

    this.doWater(dt);
    if (press && this.job) this.act(t);
    this.doWinch(dt, t);
    this.doDrops(dt);
    if (!this.over) this.meet(dt);
    this.things = this.things.filter((o) => !o.gone && o.z > this.z - 70);
  }

  /** The lowest you can fly just here: the ground, a ledge under a winch target, the pad. */
  floor(t) {
    if (t && t.kind === 'winch' && Math.abs(t.z - this.z) < 26 && Math.abs(t.x - this.x) < 0.25) return 165;
    return TUNE.low;
  }

  get overRiver() { return this.land === 3 || Math.abs(this.x - riverX(this.z)) < TUNE.scoopWide; }
  get needsWater() { return !!this.job && (this.job.kind === 'fire' || this.job.kind === 'blaze'); }

  doWater(dt) {
    if (this.needsWater && this.water < this.kit.bucket && this.overRiver && this.alt <= TUNE.scoopHigh) {
      this.scoop += dt / TUNE.scoopTime;
      this.say('spray', {});
      if (this.scoop >= 1) {
        this.scoop = 0;
        this.water += 1;
        this.say('scooped', { full: this.water >= this.kit.bucket });
      }
    } else this.scoop = Math.max(0, this.scoop - dt * 1.5);
  }

  /** Where something dropped now would land: metres ahead, and seconds to get there. */
  aim() {
    const t = 0.3 + this.alt / 620;
    return { t, z: this.z + this.speed * t * 0.82, x: clamp(this.x + this.bank * 0.1 * t, -1, 1) };
  }

  /** Is the aim on the target? 2: right in the middle, 1: on it. */
  onTarget(t, a) {
    if (!t || !['fire', 'blaze', 'drop'].includes(t.kind)) return 0;
    const wide = TUNE.splash * this.kit.splash * (t.kind === 'blaze' ? 1.5 : t.kind === 'drop' ? 0.9 : 1) * (1 + this.ease * 0.08);
    const long = TUNE.splashZ * this.kit.splash * (t.kind === 'blaze' ? 1.4 : 1) * (1 + this.ease * 0.08);
    const x = t.sway ? t.base + Math.sin(this.time * 0.9 + a.t * 0.9 + t.turn) * t.sway : t.x;
    const d = Math.hypot((x - a.x) / wide, (t.z - a.z) / long);
    return d < 0.42 ? 2 : d < 1 ? 1 : 0;
  }

  act(t) {
    if (t && t.kind === 'winch' && this.canWinch(t)) {
      if (!this.winching) { this.winching = 0.001; this.say('winch', {}); }
      return;
    }
    if (this.needsWater) {
      if (this.water < 1) return this.say('dry', {});
      this.water -= 1;
      this.letGo('water');
    } else if (this.job.kind === 'drop' && this.reload <= 0) {
      this.reload = 0.9;
      this.letGo('crate');
    }
  }

  letGo(kind) {
    const a = this.aim();
    this.drops.push({ kind, x0: this.x, alt0: this.alt, z0: this.z, ...a, left: a.t });
    this.say('drop', { kind });
  }

  canWinch(t) {
    return this.hover && Math.abs(t.x - this.x) < TUNE.ring && this.alt >= TUNE.winchLow && this.alt <= TUNE.winchHigh;
  }

  doWinch(dt, t) {
    if (!this.winching) return;
    if (!t || t.kind !== 'winch' || Math.abs(t.z - this.z) > 30 || Math.abs(t.x - this.x) > TUNE.assist) { this.winching = 0; return; }
    if (this.canWinch(t)) this.winching += dt / (TUNE.winchTime * this.kit.winch * (this.hero > 0 ? 0.5 : 1));
    else this.winching = Math.max(0.001, this.winching - dt * 0.35);
    if (this.winching < 1) return;
    this.winching = 0;
    this.saved += 1;
    this.aboard.push(t.who);
    t.crowd -= 1;
    this.say('saved', { who: t.who });
    if (t.crowd > 0) {
      const who = this.job.who;
      t.who = who[this.sent++ % who.length];
    } else { t.done = true; t.gone = true; this.keep(t); }
    this.doneOne(100, 'Rescued!');
  }

  /** The empty ledge stays to look at. */
  keep(t) { this.add({ kind: 'ledge', z: t.z, x: t.x, sway: t.sway, base: t.base, turn: t.turn, was: t.who }); }

  doDrops(dt) {
    for (const d of this.drops) {
      d.left -= dt;
      if (d.left > 0) continue;
      d.gone = true;
      const t = this.target();
      const hit = this.onTarget(t, { x: d.x, z: d.z, t: 0 });
      this.say('splash', { kind: d.kind, x: d.x, z: d.z, hit });
      if (!hit || (t.kind === 'drop') !== (d.kind === 'crate')) {
        // Something still in the air may do it, so only a last miss breaks the combo.
        if (this.combo > 1) { this.combo = 1; }
        this.say('miss', { kind: d.kind });
        continue;
      }
      if (hit === 2) { this.bulls += 1; this.score += 50; }
      if (t.kind === 'blaze') {
        t.hp -= 1;
        if (t.hp > 0) {
          this.done += 1;
          this.win(80, hit === 2 ? 'Bullseye!' : 'Good shot!');
          t.z += this.gap() * 0.9;
          t.x = t.base = this.place() * 0.6;
          this.clearRound(t.z);
          this.coinTrail(t.z - 200, t.x, 5);
          this.say('blaze', { hp: t.hp });
          continue;
        }
      } else if (t.kind === 'fire') t.hp -= 1;
      if (t.hp > 0) continue;
      t.done = true;
      if (t.kind === 'drop') { t.fed = true; } else t.out = true;
      this.doneOne(t.kind === 'blaze' ? 300 : 100, hit === 2 ? 'Bullseye!' : t.kind === 'drop' ? 'Delivered!' : 'Fire out!');
      if (this.over) return;
    }
    this.drops = this.drops.filter((d) => !d.gone);
  }

  bump(why, force = false) {
    if (this.over || this.hero > 0 || (this.hurt > 0 && !force)) return;
    this.hearts -= 1;
    this.bumps += 1;
    this.combo = 1;
    this.hurt = 1.8;
    this.say('bump', { why });
    if (this.hearts <= 0) this.end('lost', why);
  }

  /** Everything we fly into, through or past. */
  meet(dt) {
    const hero = this.hero > 0;
    for (const o of this.things) {
      if (o.gone) continue;
      if (o.sway) o.x = o.base + Math.sin(this.time * 0.9 + o.turn) * o.sway;
      if (o.kind === 'birds') o.x = clamp(o.x + o.drift * dt, -0.9, 0.9);
      const dz = o.z - this.z;
      const dx = Math.abs(o.x - this.x);
      const dy = Math.abs(o.alt - this.alt);

      if (o.kind === 'coin' || o.kind === 'drum') {
        const pull = o.kind === 'coin' ? this.kit.magnet * (hero ? 2.2 : 1) : 0.2;
        if (dz < 12 && dz > -8 && dx < pull && dy < 40 + pull * 420) {
          o.gone = true;
          if (o.kind === 'coin') { this.coins += 1; this.score += 5; this.say('coin', { x: o.x, z: o.z, alt: o.alt }); }
          else { this.fuel = Math.min(100, this.fuel + TUNE.drum); this.say('drum', {}); }
        }
        continue;
      }
      if (o.kind === 'ring') {
        if (o.done || dz > 0) continue;
        if (dx < o.r && dy < 85) {
          o.done = o.hit = true;
          if (this.chase !== null) this.chase = Math.min(220, this.chase + 24);
          this.doneRing();
          if (this.over) return;
        } else { o.done = true; this.combo = 1; this.say('missed', { kind: 'ring' }); }
        continue;
      }
      if (o.kind === 'land') {
        if (Math.abs(dz) < 12 && dx < TUNE.padWide && this.alt <= TUNE.low + 14) {
          o.done = true;
          this.aboard = [];
          this.fuel = Math.min(100, this.fuel + (o.refuel ? 60 : 0));
          if (o.refuel) { this.hearts = Math.min(this.maxHearts, this.hearts + 1); this.land = (this.land + 1) % LANDS.length; }
          this.say('landed', { refuel: o.refuel === true });
          this.doneOne(150, 'Touchdown!');
          if (this.over) return;
          this.alt = 60;
          continue;
        }
      }
      if (isTarget(o)) {
        const past = o.kind === 'winch' || o.kind === 'land' ? -16 : -34;
        const inAir = this.drops.some((d) => Math.abs(d.z - o.z) < 60);
        if (!o.done && dz < past && !inAir) {
          // Missed: it comes round again.
          o.z = this.z + 330;
          o.x = o.base = clamp(this.place(o.sway || 0) * (o.kind === 'land' || o.kind === 'blaze' ? 0.6 : 1), -0.75, 0.75);
          this.clearRound(o.z);
          this.combo = 1;
          this.say('missed', { kind: o.kind });
        }
        continue;
      }
      if (o.kind === 'gust') {
        if (dz < 0 && !o.hit) { o.hit = true; this.push = o.push * (1 - this.ease * 0.15); this.say('gust', { push: o.push }); }
        continue;
      }
      if (o.kind === 'bomb') {
        // Falls so that it crosses the way ahead as we get there.
        if (dz < 300) o.alt = clamp((dz + 30) * 3, 0, 1000);
      }
      if (Math.abs(dz) > 11) continue;
      let hit = false;
      let near = false;
      if (o.kind === 'spire' || o.kind === 'smoke') { hit = dx < o.r && this.alt < o.top; near = !hit && dx < o.r + 0.13 && this.alt < o.top; }
      else if (o.kind === 'birds' || o.kind === 'wire' || o.kind === 'bomb') { hit = dx < o.r && dy < o.tall; near = !hit && dx < o.r + 0.1 && dy < o.tall + 45 && o.kind !== 'birds'; }
      else if (o.kind === 'bolt') { hit = dx < o.r && this.strikes(o); }
      else if (o.kind === 'arch') {
        const under = this.alt < 285;
        const leg = Math.abs(dx - 0.31) < 0.07;
        hit = (under && leg) || (dx < 0.38 && this.alt >= 285 && this.alt < 390);
        if (!hit && !o.told && under && dx < 0.24 && dz < 0) { o.told = true; this.coins += 5; this.score += 100; this.say('arch', {}); }
      }
      if (hit && !o.hit) {
        o.hit = true;
        if (hero) this.say('smash', { kind: o.kind }); else this.bump(o.kind);
        if (this.over) return;
      } else if (near && dz < 0 && !o.hit && !o.near) { o.near = true; this.score += 30; this.say('near', {}); }
    }
  }

  /** Lightning: a glow for 1.3 seconds, then a strike. */
  strikes(o) { return (this.time + o.beat) % 1.9 > 1.45; }

  doneRing() {
    this.jobLeft -= 1;
    this.done += 1;
    this.win(40, 'Hoop!');
    if (this.jobLeft <= 0) {
      this.jobAt += 1;
      this.lastRing = null;
      this.things = this.things.filter((o) => o.kind !== 'ring' || o.done);
      this.nextTarget = this.z + this.gap() + 120;
      this.startJob();
    }
  }

  // ---------------------------------------------------------------- the gold buttons

  heroTime() { this.hero = TUNE.heroTime; this.heroUsed = true; if (this.needsWater) this.water = Math.max(this.water, 3); this.say('hero', {}); }
  refuel() { this.fuel = 100; this.fuelUsed = true; this.say('drum', {}); }
  revive() {
    this.reviveUsed = true;
    this.over = null;
    this.hearts = Math.max(2, Math.min(this.maxHearts, 3));
    this.fuel = Math.max(60, this.fuel);
    this.hurt = 3;
    this.alt = Math.max(this.alt, 380);
    if (this.chase !== null) this.chase = 150;
    this.things = this.things.filter((o) => isTarget(o) || ['ring', 'coin', 'drum'].includes(o.kind) || o.z > this.z + 160);
    this.say('revive', {});
  }

  /** What to do next, in a few words, and whether the big button would work now. */
  tip() {
    const t = this.target();
    const j = this.job;
    if (!j) return { text: '', go: false };
    if (j.kind === 'rings') return { text: `Fly through the hoops: ${this.jobLeft} to go`, go: false };
    if (this.needsWater && this.water < 1) return { text: this.land === 3 ? 'Fly low to scoop up water' : 'Fly low over the river to scoop up water', go: false };
    if (!t) return { text: 'Keep flying!', go: false };
    if (t.kind === 'winch') {
      if (this.winching) return { text: 'Hold it steady…', go: false };
      if (this.canWinch(t)) return { text: 'Winch now!', go: true };
      if (t.z - this.z > 150) return { text: 'Someone is on the ledge ahead. Line up!', go: false };
      if (this.alt > TUNE.winchHigh) return { text: 'Fly lower!', go: false };
      return { text: 'Get right over the yellow ring', go: false };
    }
    if (t.kind === 'land') return { text: this.hover ? (Math.abs(t.x - this.x) < TUNE.padWide ? 'Down, nice and gently' : 'Get over the green ring') : 'Land on the green pad', go: false };
    const on = this.onTarget(t, this.aim());
    if (on) return { text: 'Drop it now!', go: true };
    return { text: t.kind === 'drop' ? 'Line up your target ring with the hut' : 'Line up your target ring with the fire', go: false };
  }
}
