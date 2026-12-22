/**
 * Malina's rules (docs/MALINA-PLAN.md) on the shared match rooms (docs/game-guide/12-two-player-live.md): two garden heroes
 * keep the nibblers off the raspberry bush with towers and tools. One shared goal, so there is no winner: `winner: null`.
 * The room decides everything but where a pupil's own hero walks, which their device says and the room checks.
 */
import { BREAK, breakBoost, breakComputer, breakTick, newBreak, READ_BREAK } from '../duo/break';
import type { DuoRules, DuoStart, Seat } from '../duo/types';
import {
  BURST, EASE, FIRST_REST, FOES, FOE_KINDS, foeHealth, GNAW, GNAW_REACH, GOLDS, HEARTS, HELP_REACH, HELP_SECS, HERO_SPEED, MEND, MEND_REACH, NIGHT_BOSS, NIGHT_STOP, nightHealth, NIGHT_WAVES, REST,
  RIGHT_BERRIES, SAFE_SECS, SAVED_BUSH, SKIP_BERRIES, START_BERRIES, TOOLS, TOWER_KINDS, WAVE_BERRIES, WELL, type TowerKind,
} from './config';
import { build, bump, burst, endOf, ground, homeOf, hurt, newHero, placeOf, roll, sell, settle, shoot, spawn, swat, upgrade, type Foe, type MalinaState } from './garden';
import { far, groundOf, LEVELS, NIGHT, PER_LAND, waveCount, waveOf } from './levels';
import { fly, newPilot } from './pilot';

/** The computer's share of right answers at a question stop. */
const COMPUTER_GOOD = 0.7;
const END_MS = 2200;
const STEP = 50;

export interface MalinaPick { tool: number; lv?: number; ease?: number }
const int = (v: unknown, lo: number, hi: number): number | null => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : null);

/** Flags for a hero in a picture. */
export const H = { dizzy: 1, safe: 2, moving: 4, bot: 8, busy: 16, ready: 32 } as const;
/** [x, z, facing (all × 100), flags, times moved by the room, berries, hearts, bursts ready, swings, tool, bursts used, help 0-9] */
export type HeroSent = [number, number, number, number, number, number, number, number, number, number, number, number];
export interface MalinaView {
  lv: number;
  sd: number;
  t: number;
  /** Wave, and ms left to build (0 while it is on). */
  w: number;
  r: number;
  /** The bush. */
  b: number;
  /** Golden berries, team bursts, nibblers sent home. */
  k: number;
  tb: number;
  c: number;
  /** Nibblers and towers, a few letters each (`foesOf`, `towersOf`). */
  f: string;
  o: string;
  h: [HeroSent, HeroSent];
  /** Stamps on their way: [x, z, r (× 10), ms until]. */
  z?: [number, number, number, number][];
  q?: { why: 0 | 1 | 2; ms: number; ans: [number, number] };
  sv?: 1;
  /** 1 the bush is safe, 2 it needs a rest. */
  end?: 1 | 2;
}

const b36 = (n: number, len: number) => Math.max(0, Math.round(n)).toString(36).padStart(len, '0').slice(-len);
/** What a nibbler is doing. */
export const DO = { walk: 0, slow: 1, stop: 2, gnaw: 3 } as const;
const packFoe = (s: MalinaState, f: Foe) => {
  const act = f.gnaw >= 0 ? DO.gnaw : s.t < f.stop ? DO.stop : s.t < f.slow ? DO.slow : DO.walk;
  return b36(f.i, 2) + b36(FOE_KINDS.indexOf(f.k), 1) + b36(f.lane, 1) + b36(f.d * 10, 2) + b36(Math.ceil((f.hp / f.max) * 8) * 4 - 4 + act, 1);
};
const FOE_LETTERS = 7;
export interface FoeSent { i: number; k: (typeof FOE_KINDS)[number]; lane: number; d: number; hp: number; act: number }
export function foesOf(text: string): FoeSent[] {
  const n = (i: number, len: number) => parseInt(text.slice(i, i + len), 36);
  const list: FoeSent[] = [];
  for (let i = 0; i < text.length; i += FOE_LETTERS) {
    const last = n(i + 6, 1);
    list.push({ i: n(i, 2), k: FOE_KINDS[n(i + 2, 1)], lane: n(i + 3, 1), d: n(i + 4, 2) / 10, hp: (Math.floor(last / 4) + 1) / 8, act: last % 4 });
  }
  return list;
}
export interface TowerSent { pad: number; k: TowerKind; l: 1 | 2 | 3; shots: number; at: number; hp: number; broken: boolean; cold: boolean }
export function towersOf(text: string): TowerSent[] {
  const n = (i: number, len: number) => parseInt(text.slice(i, i + len), 36);
  const list: TowerSent[] = [];
  for (let i = 0; i < text.length; i += 6) {
    const kind = n(i + 1, 1);
    const hp = n(i + 5, 1);
    list.push({ pad: n(i, 1), k: TOWER_KINDS[Math.floor(kind / 3)], l: ((kind % 3) + 1) as 1 | 2 | 3, shots: n(i + 2, 1), at: n(i + 3, 2), hp: (hp % 12) / 10, broken: hp >= 24, cold: hp >= 12 && hp < 24 });
  }
  return list;
}

function start({ seed, picks, bots, setup }: DuoStart): MalinaState {
  const first = (picks[0] ?? {}) as Partial<MalinaPick>;
  const from = (setup ?? {}) as Partial<MalinaPick>;
  const lv = int(first.lv, NIGHT, LEVELS) ?? int(from.lv, NIGHT, LEVELS) ?? 1;
  const ease = int(first.ease, 0, 3) ?? int(from.ease, 0, 3) ?? 0;
  const g = groundOf(lv);
  const hero = (seat: Seat) => {
    const h = newHero(...homeOf(g, seat), ((picks[seat] ?? {}) as Partial<MalinaPick>).tool ?? 0, START_BERRIES + (lv === NIGHT ? 90 : Math.min(120, lv * 4)));
    // The computer's tool keeps up with the battle.
    if (bots[seat]) Object.assign(h, { bot: newPilot(0), tool: lv > 18 || lv === NIGHT ? 4 : lv > 9 ? 1 : 0 });
    return h;
  };
  return {
    lv, seed: seed >>> 0, r: [seed >>> 0], t: 0, wave: 1, rest: FIRST_REST * 1000, from: 0, out: [], bush: 100, foes: [], next: 0, towers: g.pads.map(() => null), heroes: [hero(0), hero(1)],
    zones: [], gold: 0, teams: 0, sent: 0, saved: false, ease: ease * EASE, q: { why: 'start', b: stop(bots) }, end: null,
  };
}
const stop = (bots: readonly [boolean, boolean]) => newBreak([bots[0] ? COMPUTER_GOOD : null, bots[1] ? COMPUTER_GOOD : null]);
const seatsBots = (s: MalinaState): [boolean, boolean] => [!!s.heroes[0].bot, !!s.heroes[1].bot];

function input(s: MalinaState, seat: Seat, raw: unknown) {
  if (!raw || typeof raw !== 'object' || s.end) return;
  const m = raw as Record<string, unknown>;
  const h = s.heroes[seat];
  if (h.bot) return;
  if (Array.isArray(m.p) && m.n === h.n && !s.q && s.t >= h.dizzy) {
    const [x, z, w] = m.p as unknown[];
    if (![x, z, w].every((v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 10_000)) return;
    let [px, pz] = settle(ground(s), (i) => !!s.towers[i], (x as number) / 100, (z as number) / 100);
    // As far as a hero could have run since last heard of, with room for bunched-up wifi.
    const d = far(px, pz, h.x, h.z);
    const most = HERO_SPEED * 1.2;
    if (d > most) [px, pz] = [h.x + ((px - h.x) / d) * most, h.z + ((pz - h.z) / d) * most];
    h.moving = d > 0.04;
    [h.x, h.z, h.w] = [px, pz, (w as number) / 100];
    return;
  }
  if (m.q === 1 || m.q === 0) h.busy = m.q === 1;
  if (s.q) return;
  if (m.a === 1) swat(s, h);
  if (m.e === 1) burst(s, seat);
  if (m.g === 1 && s.rest > 0) h.ready = true;
  if (Array.isArray(m.b)) {
    const pad = int(m.b[0], 0, s.towers.length - 1);
    const kind = int(m.b[1], 0, TOWER_KINDS.length - 1);
    if (pad !== null && kind !== null) build(s, h, pad, TOWER_KINDS[kind]);
  }
  const up = int(m.u, 0, s.towers.length - 1);
  if (up !== null) upgrade(s, h, up);
  const sold = int(m.s, 0, s.towers.length - 1);
  if (sold !== null) sell(s, h, sold);
}

/** A question stop is over: berries for each pupil's own right answers, or the bush comes back. */
function endStop(s: MalinaState) {
  const q = s.q;
  if (!q) return;
  s.q = null;
  if (q.why === 'save') {
    if (q.b.right[0] + q.b.right[1] > 0) {
      s.bush = SAVED_BUSH;
      s.saved = true;
      // A breath: those at the bush are blown back.
      for (const f of s.foes) {
        if (!FOES[f.k].boss) f.d = Math.max(0, f.d - 5);
        f.stop = s.t + 2500;
      }
    } else s.end = { won: false, at: s.t };
    return;
  }
  for (const seat of [0, 1] as const) s.heroes[seat].berries += RIGHT_BERRIES[Math.min(2, q.b.right[seat])];
}

function waveDone(s: MalinaState) {
  const g = ground(s);
  for (const h of s.heroes) {
    h.berries += WAVE_BERRIES + s.wave * 3;
    h.hearts = HEARTS;
    h.ready = false;
  }
  if (s.wave >= waveCount(s.lv)) {
    s.end = { won: true, at: s.t };
    return;
  }
  const stopNow = s.lv === NIGHT ? s.wave % NIGHT_STOP === 0 : s.wave === Math.ceil(g.waves.length / 2);
  s.wave++;
  s.rest = REST * 1000;
  if (stopNow) s.q = { why: 'half', b: stop(seatsBots(s)) };
}

function runFoes(s: MalinaState, ms: number) {
  const g = ground(s);
  for (const f of [...s.foes]) {
    if (f.hp <= 0) continue;
    const rule = FOES[f.k];
    if (s.t < f.burn) hurt(s, f, (f.hot * ms) / 1000);
    if (f.hp <= 0 || s.t < f.stop) continue;
    const end = endOf(g, f);
    if (rule.stamp && s.t >= f.stamp) {
      const p = placeOf(g, f);
      if (s.heroes.some((h) => far(h.x, h.z, p.x, p.z) < (rule.stamp?.[1] ?? 0) + 2)) {
        s.zones.push({ x: p.x, z: p.z, r: rule.stamp[1], at: s.t + 1300 });
        f.stop = s.t + 1500;
        f.stamp = s.t + rule.stamp[0] * 1000;
        continue;
      }
    }
    if (rule.calls && s.t >= f.call) {
      f.call = s.t + rule.calls[0] * 1000;
      for (let i = 0; i < rule.calls[2]; i++) spawn(s, rule.calls[1], f.lane, Math.max(0, f.d - 0.8 - i * 0.9), healthNow(s));
    }
    if (rule.chills && s.t >= f.chill) {
      const p = placeOf(g, f);
      const at = s.towers.map((t, i) => ({ t, d: far(g.pads[i][0], g.pads[i][1], p.x, p.z) })).filter((x) => x.t && x.d < 9 && s.t >= x.t.cold).sort((a, b) => a.d - b.d)[0];
      if (at?.t) at.t.cold = s.t + rule.chills[1] * 1000;
      f.chill = s.t + rule.chills[0] * 1000;
    }
    if (f.k === 'gnaw') {
      const p = placeOf(g, f);
      if (f.gnaw >= 0 && (!s.towers[f.gnaw] || s.towers[f.gnaw]?.broken)) f.gnaw = -1;
      if (f.gnaw < 0) f.gnaw = g.pads.findIndex((q, i) => !!s.towers[i] && !s.towers[i]?.broken && far(q[0], q[1], p.x, p.z) < GNAW_REACH);
      const tw = f.gnaw >= 0 ? s.towers[f.gnaw] : null;
      if (tw) {
        tw.hp -= (GNAW * ms) / 1000;
        if (tw.hp <= 0) Object.assign(tw, { hp: 0, broken: true });
        continue;
      }
    }
    if (f.d < end) f.d = Math.min(end, f.d + ((rule.speed * (s.t < f.slow ? 1 - f.by : 1)) * ms) / 1000);
    else if (f.k === 'gold') f.hp = -1;
    else if (s.t >= f.bite) {
      f.bite = s.t + 1000;
      s.bush = Math.max(0, s.bush - rule.bite);
    }
  }
  s.foes = s.foes.filter((f) => f.hp > 0);
}
const healthNow = (s: MalinaState) => (s.lv === NIGHT ? nightHealth(s.wave) : foeHealth(s.lv, s.wave));

function runWave(s: MalinaState) {
  const g = ground(s);
  const wave = waveOf(g, s.seed, s.wave);
  let all = true;
  wave.groups.forEach((x, i) => {
    if ((s.out[i] ?? 0) >= x.n) return;
    all = false;
    if (s.t - s.from < (x.from + (s.out[i] ?? 0) * x.every) * 1000) return;
    if (spawn(s, x.kind, x.lane, 0, healthNow(s) * (s.lv === NIGHT && FOES[x.kind].boss ? NIGHT_BOSS : 1))) s.out[i] = (s.out[i] ?? 0) + 1;
  });
  if (all && !s.foes.length) waveDone(s);
}

function runHeroes(s: MalinaState, ms: number) {
  const g = ground(s);
  for (const seat of [0, 1] as const) {
    const h = s.heroes[seat];
    const friend = s.heroes[seat ? 0 : 1];
    if (h.dizzy) {
      const helped = s.t >= friend.dizzy && far(friend.x, friend.z, h.x, h.z) < HELP_REACH;
      h.help = helped ? h.help + ms : 0;
      if (s.t >= h.dizzy || h.help >= HELP_SECS * 1000) Object.assign(h, { dizzy: 0, help: 0, hearts: HEARTS, safe: s.t + SAFE_SECS * 1000 });
      continue;
    }
    fly(s, seat, ms);
    g.pads.forEach((p, i) => {
      const tw = s.towers[i];
      if (!tw || tw.hp >= 100 || far(p[0], p[1], h.x, h.z) > MEND_REACH) return;
      tw.hp = Math.min(100, tw.hp + (MEND * ms) / 1000);
      if (tw.hp >= 50) tw.broken = false;
    });
  }
  for (const z of s.zones) if (s.t >= z.at) for (const h of s.heroes) if (far(h.x, h.z, z.x, z.z) < z.r) bump(s, h);
  s.zones = s.zones.filter((z) => s.t < z.at);
}

const malina: DuoRules<MalinaState> = {
  id: 'malina',
  tickMs: 100,
  maxMessage: 200,
  readPick(raw): MalinaPick {
    const m = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const lv = int(m.lv, NIGHT, LEVELS);
    return { tool: int(m.tool, 0, TOOLS.length - 1) ?? 0, ...(lv === null ? {} : { lv, ease: int(m.ease, 0, 3) ?? 0 }) };
  },
  start,
  input,
  boost(s, seat, b) {
    if (s.q && breakBoost(s.q.b, seat, b, READ_BREAK)) return;
    if (b.right) s.heroes[seat].power = Math.min(BURST.keep, s.heroes[seat].power + 1);
  },
  computer(s, seat, on) {
    const h = s.heroes[seat];
    h.bot = on ? newPilot(s.t) : null;
    h.busy = false;
    // Back again: the device starts from where the computer left the hero.
    if (!on) h.n++;
    if (s.q) breakComputer(s.q.b, seat, on ? COMPUTER_GOOD : null);
  },
  tick(s, ms) {
    if (s.end) {
      s.t += ms;
      return;
    }
    if (s.q) {
      const b = s.q.b;
      // The computer never keeps a pupil waiting.
      for (const seat of [0, 1] as const) {
        const c = b.computer[seat];
        if (c && !b.computer[seat ? 0 : 1] && b.answered[seat ? 0 : 1] >= BREAK.each) c.at = Math.min(c.at, b.ms);
      }
      if (breakTick(b, ms, () => roll(s))) endStop(s);
      return;
    }
    for (let left = ms; left > 0 && !s.end && !s.q; left -= STEP) {
      const h = Math.min(STEP, left);
      s.t += h;
      if (s.rest > 0) {
        s.rest = Math.max(0, s.rest - h);
        const both = s.heroes.every((x) => x.ready || x.bot) && s.heroes.some((x) => x.ready);
        if (both && s.rest > 0) {
          for (const x of s.heroes) x.berries += Math.floor((s.rest / 1000) * SKIP_BERRIES);
          s.rest = 0;
        }
        if (s.rest === 0) {
          s.from = s.t;
          s.out = [];
          for (const x of s.heroes) x.ready = false;
        }
      } else {
        runWave(s);
        if (s.end || s.q) break;
        s.towers.forEach((t, i) => t && shoot(s, i, t));
        runFoes(s, h);
        if (s.bush <= 0) {
          if (s.saved) s.end = { won: false, at: s.t };
          else s.q = { why: 'save', b: stop(seatsBots(s)) };
        }
      }
      runHeroes(s, h);
    }
  },
  view(s): MalinaView {
    const hero = (seat: Seat): HeroSent => {
      const h = s.heroes[seat];
      const f = (s.t < h.dizzy ? H.dizzy : 0) | (s.t < h.safe ? H.safe : 0) | (h.moving ? H.moving : 0) | (h.bot ? H.bot : 0) | (h.busy ? H.busy : 0) | (h.ready ? H.ready : 0);
      return [Math.round(h.x * 100), Math.round(h.z * 100), Math.round(h.w * 100), f, h.n, Math.floor(h.berries), h.hearts, h.power, h.swings, h.tool, h.bursts, Math.min(9, Math.floor(h.help / 100))];
    };
    return {
      lv: s.lv, sd: s.seed, t: s.t, w: s.wave, r: s.rest, b: Math.ceil(s.bush), k: s.gold, tb: s.teams, c: s.sent,
      f: s.foes.map((f) => packFoe(s, f)).join(''),
      o: s.towers.map((t, i) => (t ? b36(i, 1) + b36(TOWER_KINDS.indexOf(t.k) * 3 + t.l - 1, 1) + b36(t.shots, 1) + b36(t.at, 2) + b36(Math.ceil(t.hp / 10) + (t.broken ? 24 : s.t < t.cold ? 12 : 0), 1) : '')).join(''),
      h: [hero(0), hero(1)],
      ...(s.zones.length ? { z: s.zones.map((z): [number, number, number, number] => [Math.round(z.x * 10), Math.round(z.z * 10), Math.round(z.r * 10), Math.max(0, z.at - s.t)]) } : {}),
      ...(s.q ? { q: { why: s.q.why === 'start' ? 0 : s.q.why === 'half' ? 1 : 2, ms: s.q.b.ms, ans: s.q.b.answered } } : {}),
      ...(s.saved ? { sv: 1 as const } : {}),
      ...(s.end ? { end: s.end.won ? 1 as const : 2 as const } : {}),
    };
  },
  over(s) {
    if (!s.end || s.t - s.end.at < END_MS) return null;
    if (s.lv === NIGHT) {
      const waves = s.end.won ? NIGHT_WAVES : s.wave - 1;
      const n = { nights: 1, gold: s.gold, team: s.teams };
      return { winner: null, add: [n, n], best: [{ night: waves }, { night: waves }] };
    }
    const mark = s.end.won ? 1 + (s.bush >= WELL && !s.saved ? 2 : 0) + (s.gold >= GOLDS ? 4 : 0) : 0;
    const n = { won: s.end.won ? 1 : 0, mark, stars: (mark & 1) + ((mark >> 1) & 1) + ((mark >> 2) & 1), gold: s.gold, team: s.teams, big: s.end.won && s.lv % PER_LAND === 0 ? 1 : 0 };
    return { winner: null, add: [n, n] };
  },
};

export default malina;
