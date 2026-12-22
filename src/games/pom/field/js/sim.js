/**
 * A patrol, with nothing drawn: cats walk the road, Poms send them home, the den has hearts. The page (main.js) draws it (stage.js) and
 * scripts/pom-play.mjs plays it with pretend pupils. After Pom Patrol (Mangodude1, MIT).
 *
 * The world it needs: { length, at(dist, out), ok(x, z, room) -> { ok, reason } }.
 * What it tells `on(type, data)`: place, learn, sell, shot, hit, home (a cat sent home), leak, round, clear, treat (halfway), down (no hearts left), over,
 * thump, frozen, thaw, howl, bone, boned, vanish, call, dash, roar, split.
 */
import { CATS } from './cats.js';
import { POMS, nextStep, pomStats } from './poms.js';

export const STEP = 1 / 30;
export const HOWL_NEEDS = 26;
export const SELL = 0.7;
const REST = 7;
const hyp = Math.hypot;

export class Patrol {
  /** @param {{ world: any, rounds?: any[], next?: (r: number) => any, train: any, bones: number, seed?: number, on?: (type: string, d?: any) => void, treat?: boolean }} o */
  constructor({ world, rounds = null, next = null, train, bones, seed = 1, on = () => {}, treat = true }) {
    this.world = world; this.rounds = rounds; this.next = next ?? ((r) => rounds[r - 1]); this.train = train; this.on = on;
    this.t = 0; this.phase = 'ready'; this.round = 0; this.going = false; this.rest = 0; this.auto = true;
    this.bones = bones + train.bones; this.hearts = this.full = train.hearts; this.rescued = false;
    this.poms = []; this.cats = []; this.shots = []; this.queue = []; this.gap = 0; this.finds = []; this.findT = 14;
    this.howl = 0; this.howlT = 0; this.treatAt = treat && rounds ? Math.max(1, Math.floor(rounds.length / 2)) : treat ? 4 : 0;
    this.sent = 0; this.placed = 0; this.bossHome = false; this.earned = 0; this.id = 1;
    let a = seed * 7919 + 17; this.rnd = () => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return ((a >>> 8) & 0xffffff) / 0x1000000; };
  }
  get last() { return !!this.rounds && this.round >= this.rounds.length; }

  // -------------------------------------------------------------- what the pupil does
  spot(id, x, z) {
    const room = POMS[id].foot, w = this.world.ok(x, z, room);
    if (!w.ok) return w;
    for (const p of this.poms) if (hyp(p.x - x, p.z - z) < room + POMS[p.id].foot + 0.4) return { ok: false, reason: 'pom' };
    return { ok: true, reason: '' };
  }
  /** The nearest good spot to a tap, so a near miss still works. */
  near(id, x, z, far = 3.2) {
    if (this.spot(id, x, z).ok) return { x, z, ok: true, reason: '' };
    for (let r = 0.6; r <= far; r += 0.6) for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (this.spot(id, nx, nz).ok) return { x: nx, z: nz, ok: true, reason: '' }; }
    return { x, z, ...this.spot(id, x, z) };
  }
  place(id, x, z) {
    const type = POMS[id];
    if (this.bones < type.cost) return { ok: false, reason: 'bones' };
    const s = this.spot(id, x, z);
    if (!s.ok) return s;
    const p = { n: this.id++, id, x, z, steps: [0, 0], spent: type.cost, aim: 'first', wait: 0.3, face: 0, hop: 1, sent: 0, ice: 0, stats: pomStats(id, [0, 0], this.train) };
    this.poms.push(p); this.bones -= type.cost; this.placed++;
    this.on('place', p);
    return { ok: true, reason: '', pom: p };
  }
  canLearn(p, k) { const { step, why } = nextStep(p.id, p.steps, k); return { step, why: step && this.bones < step.cost ? 'bones' : why, ok: !!step && this.bones >= step.cost }; }
  learn(p, k) {
    const { ok, step } = this.canLearn(p, k);
    if (!ok) return false;
    this.bones -= step.cost; p.spent += step.cost; p.steps[k]++; p.stats = pomStats(p.id, p.steps, this.train);
    this.on('learn', p);
    return true;
  }
  sellFor(p) { return Math.floor(p.spent * SELL); }
  sell(p) { const i = this.poms.indexOf(p); if (i < 0) return; this.poms.splice(i, 1); this.bones += this.sellFor(p); this.on('sell', p); }
  thaw(p) { if (p.ice > 0) { p.ice = 0; this.on('thaw', p); } }
  startRound() {
    if (this.going || this.last || (this.phase !== 'ready' && this.phase !== 'play')) return false;
    this.phase = 'play'; this.round++; this.going = true; this.rest = 0;
    this.now = this.next(this.round);
    this.queue = this.now.groups.flatMap((g) => Array.from({ length: g.n }, (_, i) => ({ cat: g.cat, gap: i === g.n - 1 ? 1.6 : g.gap })));
    this.gap = 0.4;
    this.on('round', { r: this.round, boss: this.now.groups.find((g) => CATS[g.cat].boss)?.cat });
    return true;
  }
  get howlReady() { return this.howl >= 1 && this.howlT <= 0 && this.going; }
  /** The Big Howl: every cat stops to listen for a bit, and the Poms go twice as fast. */
  giveHowl(full = true) { this.howl = full ? 0 : 0.5; if (!full) return; this.howlT = this.train.howl; for (const c of this.cats) c.stun = Math.max(c.stun, c.type.boss ? 2 : 3.5); this.on('howl'); }
  giveBones(n) { this.bones += n; this.earned += n; }
  /** The den is saved: half its hearts back, and every cat pushed back down the road. */
  rescue() {
    this.rescued = true; this.hearts = Math.ceil(this.full / 2); this.phase = 'play';
    for (const c of this.cats) { c.dist = Math.max(0, c.dist - this.world.length * 0.45); c.stun = Math.max(c.stun, 2.5); }
    this.howlT = Math.max(this.howlT, 6);
    this.on('howl');
  }
  finish(won) { this.phase = 'over'; this.won = won; this.on('over', this.result()); }
  result() { return { won: !!this.won, rounds: this.won || !this.going ? this.round : this.round - 1, hearts: this.hearts / this.full, sent: this.sent, poms: this.placed, time: this.t, boss: this.bossHome, rescued: this.rescued }; }
  pickBone(b) { const i = this.finds.indexOf(b); if (i < 0) return; this.finds.splice(i, 1); this.giveBones(b.n); this.on('boned', b); }

  // -------------------------------------------------------------- a step of time
  step(dt) {
    if (this.phase !== 'play' && this.phase !== 'ready') return;
    this.t += dt;
    if (this.phase === 'play') this.waves(dt);
    if (this.howlT > 0) this.howlT -= dt;
    this.walk(dt);
    if (this.phase !== 'play' && this.phase !== 'ready') return;
    this.work(dt);
    this.fly(dt);
  }
  addCat(id, dist = 0) {
    const type = CATS[id], hp = type.hp * (type.boss ? this.now.bossTough : this.now.tough);
    const c = { n: this.id++, type, id, dist, hp, max: hp, pos: { x: 0, y: 0, z: 0 }, slowT: 0, slow: 1, stun: 0, bubble: type.bubble ?? 0, dashT: 0, trick: 5, gone: 0, calls: 0, out: false, wob: this.rnd() * 6 };
    this.world.at(dist, c.pos);
    this.cats.push(c);
    this.on('cat', c);
    return c;
  }
  waves(dt) {
    if (!this.going) {
      if (this.auto && this.rest > 0 && (this.rest -= dt) <= 0) this.startRound();
      return;
    }
    if (this.queue.length) { if ((this.gap -= dt) <= 0) { const q = this.queue.shift(); this.addCat(q.cat); this.gap = q.gap; } } else if (!this.cats.length) {
      this.going = false; this.shots.length = 0;
      let baked = 0;
      for (const p of this.poms) baked += Math.round(p.stats.bake);
      const pay = 70 + 8 * this.round + baked;
      this.giveBones(pay);
      this.on('clear', { r: this.round, pay, baked });
      if (this.last) this.finish(true);
      else { this.rest = REST; if (this.round === this.treatAt) this.on('treat'); }
      return;
    }
    // A lost bone beside the road now and then, for sharp eyes.
    if ((this.findT -= dt) <= 0 && this.finds.length < 2) {
      this.findT = 13 + this.rnd() * 8;
      const p = this.world.at(this.world.length * (0.15 + 0.7 * this.rnd()), { x: 0, y: 0, z: 0 }), a = this.rnd() * 6.28, b = { n: 25 + 5 * Math.floor(this.round / 2), x: p.x + Math.cos(a) * 4, z: p.z + Math.sin(a) * 4, left: 9 };
      this.finds.push(b); this.on('bone', b);
    }
    for (let i = this.finds.length - 1; i >= 0; i--) if ((this.finds[i].left -= dt) <= 0) { const [b] = this.finds.splice(i, 1); this.on('boned', { ...b, n: 0, was: b }); }
  }
  hidden(c) { return c.type.hidden || c.gone > 0; }
  walk(dt) {
    for (let i = this.cats.length - 1; i >= 0; i--) {
      const c = this.cats[i], y = c.type;
      let v = y.speed;
      if (c.stun > 0) { c.stun -= dt; v = 0; } else if (c.slowT > 0) { c.slowT -= dt; v *= y.boss ? 1 - (1 - c.slow) * 0.5 : c.slow; if (c.slowT <= 0) c.slow = 1; }
      if (c.dashT > 0) { c.dashT -= dt; v *= 1.9; }
      c.v = v;
      c.dist += v * dt;
      if (y.boss) this.tricks(c, dt);
      if (y.heal) for (const o of this.cats) if (o !== c && o.hp < o.max && hyp(o.pos.x - c.pos.x, o.pos.z - c.pos.z) < y.near) o.hp = Math.min(o.max, o.hp + y.heal * this.now.tough * dt);
      if (c.dist >= this.world.length - 0.5) {
        this.cats.splice(i, 1); c.out = true;
        this.hearts = Math.max(0, this.hearts - y.takes);
        this.on('leak', c);
        if (this.hearts <= 0) { this.phase = 'down'; this.on('down', { can: !this.rescued }); return; }
        continue;
      }
      this.world.at(c.dist, c.pos);
    }
  }
  tricks(c, dt) {
    if ((c.trick -= dt) > 0) { if (c.gone > 0) c.gone -= dt; return; }
    if (c.id === 'swipe') { c.trick = c.hp < c.max * 0.5 ? 5 : 9; c.dashT = 1.6; this.on('dash', c); }
    else if (c.id === 'roarsworth') { c.trick = 9; for (const o of this.cats) if (o !== c && hyp(o.pos.x - c.pos.x, o.pos.z - c.pos.z) < 16) o.dashT = 1.5; this.on('roar', c); }
    else if (c.id === 'frostpaw') {
      c.trick = 6;
      const near = this.poms.filter((p) => p.ice <= 0 && p.stats.dmg > 0).map((p) => [hyp(p.x - c.pos.x, p.z - c.pos.z), p]).filter(([d]) => d < 16).sort((a, b) => a[0] - b[0])[0];
      if (near) { near[1].ice = 6; this.on('frozen', near[1]); }
    } else if (c.id === 'midnight') {
      c.trick = 10; c.gone = 3.5; this.on('vanish', c);
      if (c.calls < 5) { c.calls++; for (let k = 0; k < 3; k++) this.addCat('shadow', Math.max(0, c.dist - 2 - k * 2)); this.on('call', c); }
    } else c.trick = 9;
  }
  target(p) {
    let best = null, top = -Infinity;
    const r2 = p.stats.r * p.stats.r;
    for (const c of this.cats) {
      if (this.hidden(c) && !p.stats.sees) continue;
      const dx = c.pos.x - p.x, dz = c.pos.z - p.z, d2 = dx * dx + dz * dz;
      if (d2 > r2) continue;
      const s = p.aim === 'first' ? c.dist : p.aim === 'strong' ? c.hp : -d2;
      if (s > top) { top = s; best = c; }
    }
    return best;
  }
  work(dt) {
    const fast = this.howlT > 0 ? 2 : 1, cheers = this.poms.filter((p) => p.stats.cheer > 0);
    for (const p of this.poms) {
      if (p.ice > 0) { if ((p.ice -= dt) <= 0) { p.ice = 0; this.on('thaw', p); } continue; }
      if (p.hop < 1) p.hop = Math.min(1, p.hop + dt / 0.3);
      if (!p.stats.dmg) continue;
      let cheer = 0, feast = 0;
      for (const b of cheers) if (hyp(b.x - p.x, b.z - p.z) < b.stats.r * 1.5) { cheer = Math.max(cheer, b.stats.cheer); feast = Math.max(feast, b.stats.feast); }
      p.wait -= dt * fast * (1 + cheer);
      const c = this.target(p);
      if (!c) { p.wait = Math.max(p.wait, 0); continue; }
      p.face = Math.atan2(c.pos.x - p.x, c.pos.z - p.z);
      if (p.wait > 0) continue;
      p.wait += p.stats.gap; if (p.wait < 0) p.wait = 0;
      p.hop = 0;
      const dmg = p.stats.dmg * (1 + feast) * (this.howlT > 0 ? 1.25 : 1);
      if (POMS[p.id].shot === 'thump') {
        this.on('thump', p);
        for (const o of [...this.cats]) if ((!this.hidden(o) || p.stats.sees) && hyp(o.pos.x - p.x, o.pos.z - p.z) <= p.stats.r) { this.bump(o, dmg, p); if (p.stats.stun && !o.type.boss) o.stun = Math.max(o.stun, p.stats.stun); }
      } else {
        const lucky = p.stats.lucky > 0 && this.rnd() < p.stats.lucky, s = { n: this.id++, kind: POMS[p.id].shot, p, c, dmg: dmg * (lucky ? 3 : 1), lucky, x: p.x, z: p.z, gone: 0, far: Math.max(1, hyp(c.pos.x - p.x, c.pos.z - p.z)), v: POMS[p.id].fly, tx: c.pos.x, ty: c.pos.y, tz: c.pos.z };
        this.shots.push(s); this.on('shot', s);
      }
    }
  }
  fly(dt) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      if (!s.c.out) { s.tx = s.c.pos.x; s.ty = s.c.pos.y; s.tz = s.c.pos.z; }
      const dx = s.tx - s.x, dz = s.tz - s.z, d = hyp(dx, dz), m = s.v * dt;
      if (d <= m + 0.6) { this.shots.splice(i, 1); s.over = true; this.land(s); continue; }
      s.x += (dx / d) * m; s.z += (dz / d) * m; s.gone += m;
    }
  }
  land(s) {
    const { p, c } = s, st = p.stats;
    this.on('hit', s);
    if (!c.out) this.bump(c, s.dmg, p);
    const near = (r) => this.cats.filter((o) => o !== c && !o.out && (!this.hidden(o) || st.sees) && hyp(o.pos.x - s.tx, o.pos.z - s.tz) <= r);
    if (st.splash) for (const o of near(st.splash)) this.bump(o, s.dmg * 0.6, p);
    if (st.chain) {
      let from = c;
      const used = new Set([c]);
      for (let k = 0; k < st.chain; k++) {
        const o = this.cats.filter((x) => !used.has(x) && (!this.hidden(x) || st.sees)).map((x) => [hyp(x.pos.x - from.pos.x, x.pos.z - from.pos.z), x]).filter(([d]) => d < 7).sort((a, b) => a[0] - b[0])[0]?.[1];
        if (!o) break;
        used.add(o); from = o; this.bump(o, s.dmg * 0.7, p);
      }
    }
    if (s.kind === 'frost') for (const o of this.cats) {
      if (o.type.cold || hyp(o.pos.x - s.tx, o.pos.z - s.tz) > st.cloud) continue;
      o.slow = o.slowT > 0 ? Math.min(o.slow, st.slow) : st.slow; o.slowT = Math.max(o.slowT, st.slowT);
      if (st.freeze && !o.type.boss && !(o.iced > this.t)) { o.stun = Math.max(o.stun, st.freeze); o.iced = this.t + 4; }
    }
  }
  bump(c, dmg, p) {
    if (c.out) return;
    if (c.bubble > 0) { c.bubble -= dmg > 20 ? 2 : 1; if (c.bubble <= 0) this.on('popped', c); return; }
    c.hp -= dmg;
    if (c.hp > 0) return;
    c.out = true; this.cats.splice(this.cats.indexOf(c), 1); this.sent++;
    if (p) p.sent++;
    this.giveBones(c.type.pay);
    if (this.howlT <= 0) this.howl = Math.min(1, this.howl + c.type.pay / 10 / HOWL_NEEDS);
    if (c.type.boss) this.bossHome = c.id;
    this.on('home', c);
    if (c.id === 'roarsworth') { for (let k = 0; k < 3; k++) this.addCat('tabby', Math.max(0, c.dist - 1.5 - k * 1.8)); this.on('split', c); }
  }
}
