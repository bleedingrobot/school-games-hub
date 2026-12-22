/**
 * The battle: penguins, snow forts, snowballs, snowmen, bosses, targets, fish and the flag, stepped 60 times a second with
 * no drawing, so scripts/siege-play.mjs can play it. Grown from grummpy's Snowball Siege (MIT): the arena, forts, lobbed
 * snowballs, stuns and power-ups are its rules. Ours: teams, the other battle kinds, bosses, places, walls you can hop over
 * when they're yours, patching a wall by standing still beside it, and a landing spot that follows the aim.
 *
 * `give(seat, input)` sets what a penguin wants: { mx, my, pack, aim: { angle, dist } | null }.
 */
import { DT, REACH, chargeFor, integrateArc, lob, throwDamage, throwKinematics } from './core/arc.js';
import { circleIntersectsAabb, clamp, distPointToAabb, resolveCircleAabb, wallCenter } from './core/geom.js';
import { makeRng } from './core/rng.js';
import { rival, stepBoss, stepSnowman } from './brains.js';

export { DT };
export const W = 960, H = 540;
export const R = 16; // a penguin's radius
export const WALL_HP = 54, WALL_Z = 34;
const SPEED = 175, PACK_SLOW = 0.62, PACK_RATE = 1 / 0.8, COOL = 0.32;
const STUN = 0.75, SAFE = 1.1; // dizzy, then a moment when nothing can stun you again
const PATCH_RANGE = 34, PATCH_RATE = 11;
const SPLASH = 28;
export const RING = { x: 480, y: 270, r: 74 };
export const POWERS = ['swift', 'fortify', 'heavy', 'shield', 'triple'];
const MELT_AFTER = 100; // a long siege: the sun comes out and every wall slowly melts

const wall = (x, y, w, h, hp) => ({ x, y, w, h, hp, max: hp, shake: 0 });
const CORNERS = [
  { spawn: [128, 100], walls: [[36, 28, 150, 18], [36, 28, 18, 130], [36, 140, 78, 18]], flag: [45, 40] },
  { spawn: [832, 100], walls: [[774, 28, 150, 18], [906, 28, 18, 130], [846, 140, 78, 18]], flag: [915, 40] },
  { spawn: [832, 440], walls: [[774, 494, 150, 18], [906, 382, 18, 130], [846, 382, 78, 18]], flag: [915, 508] },
  { spawn: [128, 440], walls: [[36, 494, 150, 18], [36, 382, 18, 130], [36, 382, 78, 18]], flag: [45, 508] },
];
const MIDDLE = { spawn: [480, 280], walls: [[420, 206, 120, 18], [420, 340, 120, 18], [386, 232, 18, 100], [556, 232, 18, 100]], flag: [395, 240] };
const SOUTH = { spawn: [480, 462], walls: [[410, 392, 140, 18], [372, 404, 18, 100], [570, 404, 18, 100]], flag: [381, 412] };
/** Things that never break, by place: [x, y, w, h, how high they stop a ball]. */
const ROCKS = {
  bay: [[452, 262, 56, 22, 30]],
  pines: [[330, 168, 22, 16, 90], [612, 356, 22, 16, 90], [470, 60, 22, 16, 90], [300, 400, 22, 16, 90], [640, 132, 22, 16, 90]],
  cave: [[330, 258, 34, 24, 44], [596, 258, 34, 24, 44]],
  lights: [[462, 150, 36, 20, 30], [462, 372, 36, 20, 30]],
};

export class Battle {
  constructor(job, { fails = 0, seed = (Math.random() * 2 ** 32) >>> 0, humans = 1, rivals = null } = {}) {
    this.job = job;
    this.rng = makeRng(seed);
    this.ease = Math.min(4, fails);
    this.humans = humans;
    const { ease } = this, soft = 1 - 0.07 * ease;
    this.soft = 1 - 0.1 * ease; // how hard the other side hits
    this.state = 'play';
    this.time = 0;
    this.have = 0;
    this.need = job.need ?? 1;
    this.left = job.time ? Math.round(job.time * (1 + 0.06 * ease)) : null;
    this.cues = [];
    this.balls = [];
    this.powers = [];
    this.powerIn = 5;
    this.snowmen = [];
    this.targets = [];
    this.fish = [];
    this.lumps = [];
    this.lumpIn = 6;
    this.boss = null;
    this.broken = 0; // rival walls you broke
    this.splats = 0;
    this.melting = false;
    this.wave = 0;
    this.toCome = 0;
    this.nextIn = 1.2;

    const foes = rivals ?? job.foes ?? [], seats = [null, null, null, null];
    const layout = job.kind === 'wave' ? MIDDLE : job.kind === 'boss' ? SOUTH : job.kind === 'targets' ? { spawn: [480, 440], walls: [], flag: null } : null;
    for (let i = 0; i < humans; i++) seats[i] = { skill: null, team: i };
    if (job.kind === 'team') seats[3] = { skill: 0.42 + 0.05 * ease, team: 0 };
    let next = 0;
    for (const at of humans === 2 ? [2, 3] : job.kind === 'team' ? [1, 2] : [2, 1, 3]) {
      if (next < foes.length && !seats[at]) seats[at] = { skill: Math.max(0, foes[next++] - 0.06 * ease), team: job.kind === 'team' ? 1 : at };
    }
    this.players = seats.map((s, seat) => {
      if (!s) return null;
      const plan = layout && seat < humans ? layout : CORNERS[seat];
      const hp = WALL_HP * (s.skill === null || s.team === 0 ? 1.4 : (job.kind === 'wave' || job.kind === 'boss' ? 1 : job.hp ?? 1) * soft);
      return {
        seat, team: s.team, skill: s.skill, x: plan.spawn[0] + (layout && humans === 2 ? (seat ? 26 : -26) : 0), y: plan.spawn[1], vx: 0, vy: 0, spawn: plan.spawn,
        face: Math.atan2(H / 2 - plan.spawn[1], W / 2 - plan.spawn[0]), pack: 0, packing: false, cool: 0, stun: 0, safe: 0,
        swift: 0, shield: 0, heavy: 0, triple: 0, super: 0, out: false, patching: null, still: 0, walk: 0, up: 0, thrown: 0,
        walls: plan.walls.map(([x, y, w, h]) => wall(x, y, w, h, hp)), flag: plan.flag, input: { mx: 0, my: 0, pack: false, aim: null }, mind: {},
      };
    });
    // Two children behind the same walls (nothing uses it yet but the Blizzard with two).
    if (layout && humans === 2) { this.players[1].team = 0; this.players[1].walls = this.players[0].walls; this.players[1].flag = null; }
    this.rocks = (job.kind === 'wave' || job.kind === 'boss' || job.kind === 'targets' ? (job.place === 'pines' ? [[250, 150, 22, 16, 90], [690, 150, 22, 16, 90]] : []) : job.kind === 'hill' ? ROCKS[job.place].filter(([x]) => job.place !== 'bay' && Math.abs(x - 470) > 60) : ROCKS[job.place])
      .map(([x, y, w, h, hi]) => ({ x, y, w, h, hi }));

    if (job.kind === 'last' || job.kind === 'team') this.need = this.foes().length;
    if (job.kind === 'wave' && !job.endless) { this.need = Math.max(5, Math.round(job.need * soft)); this.toCome = this.need; }
    if (job.kind === 'targets' || job.kind === 'fish' || job.kind === 'hill') this.need = Math.max(4, Math.round(job.need * soft));
    if (job.kind === 'boss') {
      const hp = Math.round(job.hp * soft);
      this.boss = { kind: job.boss, x: 480, y: 118, r: 50, hp, max: hp, t: 0, next: 2.6, step: 0, z: 0, act: null, hurt: 0, lean: 0 };
      this.need = hp;
    }
    if (job.kind === 'fish') for (let i = 0; i < 5; i++) this.addFish();
  }

  // ---------------------------------------------------------------- who's who

  get me() { return this.players[0]; }
  live() { return this.players.filter((p) => p && !p.out); }
  foes(team = 0) { return this.players.filter((p) => p && p.team !== team); }
  standing(p) { return p.walls.filter((w) => w.hp > 0); }
  give(seat, input) { const p = this.players[seat]; if (p) Object.assign(p.input, input); }
  cue(what, at = null, text = null, more = {}) { this.cues.push({ what, at: at && { x: at.x, y: at.y }, text, ...more }); }
  rnd(a, b) { return a + this.rng() * (b - a); }
  /** Which walls a ball from `team` can hurt. */
  wallsAgainst(team) { return this.live().filter((p) => p.team !== team).flatMap((p) => this.standing(p).map((w) => ({ w, p }))); }

  bonus() {
    const { job } = this;
    if (job.kind === 'last' || job.kind === 'boss') return this.standing(this.me).length >= this.me.walls.length - 1;
    if (job.kind === 'team') return !this.players[3].out;
    if (job.kind === 'wave') return this.standing(this.me).length === this.me.walls.length;
    return this.left >= job.time * 0.2;
  }

  // ---------------------------------------------------------------- maths rewards

  /** Super snow: ten seconds of quick, heavy triple snowballs, a shield, and stronger walls. */
  boost(seat = 0) {
    const p = this.players[seat];
    p.super = p.shield = p.swift = 10;
    p.stun = 0;
    for (const w of p.walls) if (w.hp > 0) w.hp = Math.min(w.max, w.hp + 25);
    this.cue('super', p);
  }
  /** Another chance: the fort is built again (and the clock wound on). */
  rescue() {
    for (const p of this.players.slice(0, this.humans)) {
      if (this.job.party) break;
      p.out = false;
      p.stun = 0;
      p.shield = 6;
      for (const w of p.walls) w.hp = Math.max(w.hp, w.max * 0.8);
    }
    for (const s of this.snowmen) { const a = Math.atan2(s.y - 280, s.x - 480); s.x += Math.cos(a) * 120; s.y += Math.sin(a) * 120; }
    if (this.left !== null) this.left += 20;
    this.state = 'play';
    this.cue('rescue', this.me);
  }

  // ---------------------------------------------------------------- one step

  step() {
    this.time += DT;
    for (const p of this.players) if (p) for (const w of p.walls) w.shake = Math.max(0, w.shake - DT * 4);
    if (this.state !== 'play') { this.fly(); return; }
    for (const p of this.live()) if (p.skill !== null) rival(this, p);
    for (const p of this.live()) this.move(p);
    this.bump();
    this.fly();
    this.takePowers();
    if (this.job.kind === 'wave') this.snowmenCome();
    for (const s of this.snowmen) stepSnowman(this, s);
    this.snowmen = this.snowmen.filter((s) => s.hp > 0);
    if (this.boss) stepBoss(this, this.boss);
    if (this.job.kind === 'targets') this.stepTargets();
    if (this.job.kind === 'fish') this.stepFish();
    if (this.job.kind === 'hill') this.stepHill();
    if (this.job.place === 'lights' && !this.job.endless) this.stepLumps();
    this.melt();
    this.fall();
    this.judge();
  }

  move(p) {
    const { input } = p;
    for (const k of ['swift', 'shield', 'super', 'cool', 'safe']) if (p[k] > 0) p[k] = Math.max(0, p[k] - DT);
    p.patching = null;
    let mx = 0, my = 0;
    if (p.stun > 0) {
      p.stun = Math.max(0, p.stun - DT);
      p.pack = 0;
      p.packing = false;
      if (p.stun === 0) p.safe = SAFE;
    } else {
      mx = input.mx || 0; my = input.my || 0;
      const l = Math.hypot(mx, my);
      if (l > 1) { mx /= l; my /= l; }
      const moving = l > 0.08;
      p.still = moving ? 0 : p.still + DT;
      if (moving && !input.pack) p.face = Math.atan2(my, mx);
      if (moving) p.walk += DT * 9 * Math.min(1, l);
      this.throwing(p, input);
      if (!p.packing && p.still > 0.18) this.patch(p);
    }
    const fast = SPEED * (p.swift > 0 ? 1.45 : 1) * (p.packing ? PACK_SLOW : 1);
    // On ice a penguin takes a while to get going, and to stop.
    const grip = this.job.place === 'cave' ? 2.6 : 16, k = Math.min(1, grip * DT);
    p.vx += (mx * fast - p.vx) * k;
    p.vy += (my * fast - p.vy) * k;
    p.x += p.vx * DT;
    p.y += p.vy * DT;
  }

  throwing(p, input) {
    if (input.aim) p.face = input.aim.angle;
    if (input.pack && p.cool <= 0) {
      p.packing = true;
      const most = input.aim?.dist ? Math.max(0.1, chargeFor(input.aim.dist - R - 10)) : 1;
      p.pack = Math.min(most, p.pack + PACK_RATE * (p.super > 0 ? 2.5 : 1) * DT);
    } else if (!input.pack && p.packing) {
      this.launch(p, Math.max(0.1, p.pack), p.face);
      p.packing = false;
      p.pack = 0;
      p.cool = COOL;
    }
  }

  launch(p, charge, angle) {
    const heavy = p.heavy > 0 || p.super > 0, triple = p.triple > 0 || p.super > 0;
    for (const turn of triple ? [-0.2, 0, 0.2] : [0]) {
      const a = angle + turn, k = throwKinematics(charge);
      this.balls.push({
        seat: p.seat, team: p.team, x: p.x + Math.cos(a) * (R + 10), y: p.y + Math.sin(a) * (R + 10), z: k.z0,
        vx: Math.cos(a) * k.speed, vy: Math.sin(a) * k.speed, vz: k.vz, r: 5 + charge * 5 + (heavy ? 3 : 0),
        damage: throwDamage(charge, heavy) * (triple ? 0.6 : 1) * (p.team === 0 || this.job.party ? 1 : this.soft), splash: SPLASH, age: 0,
      });
    }
    if (p.heavy > 0) p.heavy--;
    if (p.triple > 0) p.triple--;
    p.thrown = this.time;
    this.cue('throw', p, null, { seat: p.seat, charge });
  }

  /** Something other than a penguin lobs one: it always lands where its ring shows. */
  hurl({ x, y, z = 40 }, to, { time = 1, r = 10, damage = 20, splash = 34, ring = true } = {}) {
    this.balls.push({ seat: -1, team: 9, ...lob(x, y, z, to.x, to.y, time), r, damage: damage * this.soft, splash, age: 0, over: true, mark: ring ? { x: to.x, y: to.y, r: splash, t: 0, long: time } : null });
  }

  patch(p) {
    let best = null, near = PATCH_RANGE;
    for (const w of p.walls) {
      if (w.hp >= w.max || w.hp <= 0) continue;
      const d = distPointToAabb(p.x, p.y, w);
      if (d <= near) { near = d; best = w; }
    }
    if (!best) return;
    best.hp = Math.min(best.max, best.hp + PATCH_RATE * DT);
    p.patching = best;
  }

  bump() {
    const all = this.live();
    for (let pass = 0; pass < 2; pass++) {
      for (const p of all) {
        for (const { w } of this.wallsAgainst(p.team)) this.push(p, w);
        for (const rock of this.rocks) this.push(p, rock);
        const top = this.job.kind === 'targets' ? 330 : 30;
        p.x = clamp(p.x, R + 4, W - R - 4);
        p.y = clamp(p.y, top, H - R - 4);
        if (this.boss) { const b = this.boss, d = Math.hypot(p.x - b.x, p.y - b.y) || 1; if (d < b.r + R && b.z < 20) { p.x = b.x + ((p.x - b.x) / d) * (b.r + R); p.y = b.y + ((p.y - b.y) / d) * (b.r + R); } }
      }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j], dx = b.x - a.x || 1, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < R * 2) { const by = (R * 2 - d) / 2 / d; a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by; }
      }
    }
    // Hopping over your own walls.
    for (const p of all) {
      const on = this.players.some((o) => o && !o.out && o.team === p.team && o.walls.some((w) => w.hp > 0 && circleIntersectsAabb(p.x, p.y, 8, w)));
      p.up += ((on ? 1 : 0) - p.up) * Math.min(1, DT * 14);
    }
  }
  push(p, box) {
    const to = resolveCircleAabb(p.x, p.y, R, box);
    if (to.hit) { p.x = to.x; p.y = to.y; }
  }

  // ---------------------------------------------------------------- snowballs

  fly() {
    for (const b of this.balls) {
      b.age += DT;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      b.z += b.vz * DT - 0.5 * 780 * DT * DT;
      b.vz -= 780 * DT;
      if (b.mark) b.mark.t += DT;
      if (b.age > 4 || b.x < -120 || b.y < -120 || b.x > W + 120 || b.y > H + 120) { b.gone = true; continue; }
      if (b.z <= 0) { b.z = 0; this.splash(b); b.gone = true; continue; }
      if (!b.over && this.hitsOnTheWay(b)) b.gone = true;
    }
    this.balls = this.balls.filter((b) => !b.gone);
  }

  hitsOnTheWay(b) {
    for (const rock of this.rocks) if (b.z <= rock.hi && circleIntersectsAabb(b.x, b.y, b.r * 0.6, rock)) { this.cue('puff', b); return true; }
    if (b.z <= 40) {
      for (const p of this.live()) if (p.team !== b.team && Math.hypot(p.x - b.x, p.y - b.y) <= R + b.r) { this.stun(p, b); return true; }
      if (b.team === 0) for (const s of this.snowmen) if (Math.hypot(s.x - b.x, s.y - b.y) <= s.r + b.r) { this.hitSnowman(s, b); return true; }
    }
    if (b.team === 0 && b.z <= 60) for (const t of this.targets) if (t.up > 0.4 && !t.hit && Math.hypot(t.x - b.x, t.y - b.y) <= 22 + b.r) { this.hitTarget(t, b); return true; }
    const { boss } = this;
    if (boss && b.team === 0 && b.z <= 95 && b.z >= boss.z - 10 && Math.hypot(boss.x - b.x, boss.y - b.y) <= boss.r + b.r) { this.hitBoss(b); return true; }
    if (b.z <= WALL_Z) for (const { w, p } of this.wallsAgainst(b.team)) if (circleIntersectsAabb(b.x, b.y, b.r, w)) { this.hitWall(w, p, b); return true; }
    return false;
  }

  splash(b) {
    this.cue('puff', b, null, { big: b.r > 14 });
    for (const p of this.live()) if (p.team !== b.team && Math.hypot(p.x - b.x, p.y - b.y) <= R + b.splash * 0.8) this.stun(p, b);
    for (const { w, p } of this.wallsAgainst(b.team)) if (circleIntersectsAabb(b.x, b.y, b.splash, w)) this.hitWall(w, p, b);
    if (b.team !== 0) return;
    for (const s of this.snowmen) if (Math.hypot(s.x - b.x, s.y - b.y) <= s.r + b.splash) this.hitSnowman(s, b);
    for (const t of this.targets) if (t.up > 0.4 && !t.hit && Math.hypot(t.x - b.x, t.y - b.y) <= 14 + b.splash) this.hitTarget(t, b);
    if (this.boss && this.boss.z < 20 && Math.hypot(this.boss.x - b.x, this.boss.y - b.y) <= this.boss.r + b.splash * 0.6) this.hitBoss(b);
  }

  stun(p, b) {
    if (p.stun > 0 || p.safe > 0 || p.shield > 0) { this.cue('block', p); return; }
    p.stun = STUN;
    p.pack = 0;
    p.packing = false;
    const l = Math.hypot(b.vx, b.vy) || 1;
    p.vx += (b.vx / l) * 130;
    p.vy += (b.vy / l) * 130;
    this.cue('dizzy', p, b.seat === 0 && p.team !== 0 ? 'Splat!' : null, { seat: p.seat });
  }
  hitWall(w, p, b) {
    w.hp = Math.max(0, w.hp - b.damage);
    w.shake = 1;
    this.cue('wall', b);
    if (w.hp > 0) return;
    if (b.seat >= 0 && b.seat < this.humans) this.broken++;
    this.cue('broke', wallCenter(w), p.team === 0 && !this.job.party ? 'Wall down!' : b.seat === 0 ? 'Smash!' : null, { seat: p.seat, bad: p.seat === 0 });
  }
  hitSnowman(s, b) {
    s.hp -= Math.max(1, Math.round(b.damage / 24));
    s.hurt = 1;
    const l = Math.hypot(b.vx, b.vy) || 1;
    s.x += (b.vx / l) * 14; s.y += (b.vy / l) * 14;
    if (s.hp > 0) return this.cue('wall', s);
    this.have++;
    this.splats++;
    this.cue('splat', s);
  }
  hitTarget(t, b) {
    t.hit = true;
    this.have += t.gold ? 2 : 1;
    this.splats++;
    this.cue(t.gold ? 'gold' : 'in', t, t.gold ? '+2' : '+1');
  }
  hitBoss(b) {
    const { boss } = this;
    boss.hp = Math.max(0, boss.hp - b.damage);
    boss.hurt = 1;
    this.have = boss.max - boss.hp;
    this.cue('wall', b);
    if (boss.hp <= 0) this.cue('splat', boss, null, { big: true });
  }

  // ---------------------------------------------------------------- the other kinds

  addSnowman(kind = 'plain') {
    const side = Math.floor(this.rng() * 4), a = this.rng();
    const at = side === 0 ? [40 + a * 880, 10] : side === 1 ? [40 + a * 880, H - 6] : side === 2 ? [10, 40 + a * 460] : [W - 10, 40 + a * 460];
    const K = { plain: [15, 1, 34], quick: [12, 1, 62], big: [23, 3, 24], thrower: [16, 1, 32] }[kind];
    this.snowmen.push({ kind, x: at[0], y: at[1], r: K[0], hp: K[1], max: K[1], speed: K[2] * (1 - 0.05 * this.ease), t: this.rng() * 5, next: 1.5, hurt: 0 });
  }
  snowmenCome() {
    if (this.job.endless && this.toCome <= 0) {
      if (this.snowmen.length) return;
      if (this.wave) {
        for (const w of this.me.walls) if (w.hp > 0) w.hp = Math.min(w.max, w.hp + 14);
      }
      this.wave++;
      this.toCome = 4 + this.wave * 2;
      this.nextIn = 1.6;
      this.cue('ready', null, `Wave ${this.wave}`);
    }
    this.nextIn -= DT;
    if (this.toCome <= 0 || this.nextIn > 0 || this.snowmen.length > 13) return;
    this.toCome--;
    const { job, wave } = this;
    const mix = job.endless ? ['plain', ...(wave > 1 ? ['quick'] : []), 'plain', ...(wave > 3 ? ['big'] : []), ...(wave > 5 ? ['thrower'] : []), ...(wave > 9 ? ['big', 'quick'] : [])] : job.mix ?? ['plain'];
    this.addSnowman(mix[Math.floor(this.rng() * mix.length)]);
    this.nextIn = (job.endless ? Math.max(0.55, 2.6 - wave * 0.16) : job.gap * (1 + 0.08 * this.ease)) * this.rnd(0.7, 1.2);
  }

  stepTargets() {
    const { job } = this;
    this.nextIn -= DT;
    if (this.nextIn <= 0 && this.targets.filter((t) => !t.hit).length < 4) {
      const x = this.rnd(110, 850), y = this.rnd(70, 250);
      if (this.targets.every((t) => Math.hypot(t.x - x, t.y - y) > 90)) {
        const slide = this.rng() < (job.slide ?? 0) ? this.rnd(45, 90) * (this.rng() < 0.5 ? -1 : 1) : 0;
        this.targets.push({ x, y, vx: slide, gold: this.rng() < 0.18, up: 0, t: 0, long: this.rnd(6, 9) + this.ease * 0.6, hit: false });
        this.nextIn = this.rnd(0.5, 1.1);
      }
    }
    for (const t of this.targets) {
      t.t += DT;
      t.x += t.vx * DT;
      if (t.x < 90 || t.x > 870) t.vx *= -1;
      t.up += ((t.hit || t.t > t.long ? 0 : 1) - t.up) * Math.min(1, DT * 9);
      if ((t.hit || t.t > t.long) && t.up < 0.05) t.gone = true;
    }
    this.targets = this.targets.filter((t) => !t.gone);
  }

  addFish() {
    for (let i = 0; i < 20; i++) {
      const x = this.rnd(210, 750), y = this.rnd(60, 480);
      if (this.fish.some((f) => Math.hypot(f.x - x, f.y - y) < 80) || this.players.some((p) => p && Math.hypot(p.x - x, p.y - y) < 110) || this.rocks.some((r) => distPointToAabb(x, y, r) < 26)) continue;
      this.fish.push({ x, y, t: this.rng() * 6 });
      return;
    }
  }
  stepFish() {
    for (const f of this.fish) {
      f.t += DT;
      for (const p of this.live()) if (p.stun <= 0 && Math.hypot(p.x - f.x, p.y - f.y) < R + 15 && p.team === 0) { f.gone = true; this.have++; this.splats++; this.cue('in', f, '+1'); break; }
    }
    const n = this.fish.length;
    this.fish = this.fish.filter((f) => !f.gone);
    for (let i = this.fish.length; i < n; i++) this.addFish();
    while (this.fish.length < 5 && this.rng() < 0.05) this.addFish();
  }
  stepHill() {
    const p = this.me;
    this.inRing = !p.out && p.stun <= 0 && Math.hypot(p.x - RING.x, p.y - RING.y) < RING.r;
    if (this.inRing) this.have = Math.min(this.need, this.have + DT);
  }

  stepLumps() {
    this.lumpIn -= DT;
    if (this.lumpIn <= 0) {
      this.lumpIn = this.rnd(2.2, 4);
      const near = this.rng() < 0.4 ? this.me : null, x = near ? near.x + this.rnd(-30, 30) : this.rnd(120, 840), y = near ? near.y + this.rnd(-30, 30) : this.rnd(70, 470);
      this.hurl({ x: x + 30, y: y - 20, z: 520 }, { x: clamp(x, 40, 920), y: clamp(y, 40, 500) }, { time: 1.5, r: 17, damage: 12, splash: 36 });
    }
  }

  takePowers() {
    this.powerIn -= DT;
    if (this.powerIn <= 0) {
      this.powerIn = 8;
      const { kind } = this.job;
      if (this.powers.length < 2 && kind !== 'targets') {
        const types = kind === 'fish' || kind === 'hill' ? ['swift', 'shield', 'triple'] : POWERS;
        for (let i = 0; i < 12; i++) {
          const x = this.rnd(200, 760), y = kind === 'boss' ? this.rnd(260, 370) : this.rnd(90, 450);
          if (this.rocks.some((r) => distPointToAabb(x, y, r) < 30) || this.players.some((p) => p && (Math.hypot(p.x - x, p.y - y) < 60 || p.walls.some((w) => distPointToAabb(x, y, w) < 26)))) continue;
          this.powers.push({ type: types[Math.floor(this.rng() * types.length)], x, y, t: 0 });
          this.cue('power', { x, y });
          break;
        }
      }
    }
    for (const u of this.powers) {
      u.t += DT;
      const p = this.live().find((o) => o.stun <= 0 && Math.hypot(o.x - u.x, o.y - u.y) <= R + 16);
      if (p) { u.gone = true; this.power(p, u.type); }
    }
    this.powers = this.powers.filter((u) => !u.gone && u.t < 16);
  }
  power(p, type) {
    if (type === 'swift') p.swift = 6;
    else if (type === 'shield') p.shield = 5;
    else if (type === 'heavy') p.heavy = 3;
    else if (type === 'triple') p.triple = 3;
    else for (const w of p.walls) if (w.hp > 0) w.hp = Math.min(w.max, w.hp + 28);
    const NAMES = { swift: 'Speedy!', shield: 'Shield!', heavy: 'Heavy snow!', triple: 'Triple snow!', fortify: 'Walls mended!' };
    this.cue('pickup', p, p.seat < this.humans ? NAMES[type] : null, { seat: p.seat });
  }

  melt() {
    if ((this.job.kind !== 'last' && this.job.kind !== 'team') || this.time < MELT_AFTER) return;
    if (!this.melting) { this.melting = true; this.cue('ready', null, 'The sun is out! Walls are melting!'); }
    for (const p of this.live()) {
      const up = this.standing(p);
      // The last wall melts slowest, and yours last of all, so a long siege ends with a winner.
      for (const w of up) w.hp = Math.max(p.team === 0 && up.length === 1 ? 1 : 0, w.hp - (up.length === 1 ? 1.2 : 2.4) * DT);
    }
  }

  fall() {
    for (const p of this.live()) {
      if (!p.walls.length || this.standing(p).length) continue;
      p.out = true;
      p.packing = false;
      this.cue('out', p, p.team === 0 && !this.job.party ? null : 'Fort down!', { seat: p.seat });
    }
  }

  judge() {
    const { job } = this;
    if (job.party) {
      const up = this.live();
      if (up.length > 1) return;
      this.winner = up[0]?.seat ?? 0;
      return this.over(this.winner < this.humans);
    }
    if (job.kind === 'last' || job.kind === 'team') this.have = this.foes().filter((p) => p.out).length;
    if (this.me.out) return this.over(false);
    if (job.kind === 'boss' ? this.boss.hp <= 0 : this.have >= this.need) return this.over(true);
    if (this.left !== null) {
      this.left = Math.max(0, this.left - DT);
      if (this.left <= 0) this.over(false);
    }
  }
  over(won) {
    this.state = won ? 'won' : 'lost';
    this.cue(this.state, this.me);
  }

  /** The nearest good thing to throw at, a little happier with what's in front: used when nobody is aiming by hand. */
  aimFor(p, toward = null) {
    let best = null, score = Infinity;
    const look = (x, y, extra = 0) => {
      const d = Math.hypot(x - p.x, y - p.y), a = Math.atan2(y - p.y, x - p.x);
      const off = toward === null ? 0 : Math.abs(Math.atan2(Math.sin(a - toward), Math.cos(a - toward)));
      if (toward !== null && off > 0.38) return;
      const s = d + extra + off * 260 + (d > REACH + 40 ? 400 : 0);
      if (s < score) { score = s; best = { angle: a, dist: d }; }
    };
    for (const s of this.snowmen) look(s.x + (this.nearestPull(s).x) * s.speed * 0.5, s.y + (this.nearestPull(s).y) * s.speed * 0.5);
    for (const t of this.targets) if (!t.hit) look(t.x + t.vx * 0.6, t.y, t.gold ? -120 : 0);
    if (this.boss) look(this.boss.x, this.boss.y);
    // Penguins matter most in the fish and flag battles; in a siege it's the walls, unless one is close and not dizzy.
    const chase = this.job.kind === 'fish' || this.job.kind === 'hill';
    for (const o of this.live()) if (o.team !== p.team) {
      if (chase || (o.stun <= 0 && o.safe <= 0 && o.shield <= 0)) look(o.x + o.vx * 0.3, o.y + o.vy * 0.3, chase ? 0 : 130);
      if (!chase) for (const w of this.standing(o)) { const c = wallCenter(w); look(c.x, c.y, w.hp * 0.6); }
    }
    return best;
  }
  /** Which way a snowman is heading. */
  nearestPull(s) { const w = s.goal; if (!w) return { x: 0, y: 0 }; const c = wallCenter(w), d = Math.hypot(c.x - s.x, c.y - s.y) || 1; return { x: (c.x - s.x) / d, y: (c.y - s.y) / d }; }
  landing(p) { return integrateArc(p.x + Math.cos(p.face) * (R + 10), p.y + Math.sin(p.face) * (R + 10), p.face, Math.max(0.1, p.pack)); }
}
