/**
 * Kitchen Sync's rules for the live match room (docs/game-guide/12-two-player-live.md). Each device walks its own chef and says where
 * it is; everything in the kitchen (food, pans, plates, orders, points) is decided here. A seat the computer plays is walked here,
 * by chef.ts.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import { think } from './chef';
import { BURNT, chopped, fits, isPlate, RECIPES, type RecipeId } from './food';
import { cellAt, cellX, cellY, floorOf, follow, inReach, isBench, standable, tideIn, wayTo } from './floor';
import { kitchenOf, LEVELS, PER_WORLD, RUSH, starsFor } from './levels';
import { BELT_MS, CHOP_MS, HATS_N, MAX_ORDERS, MAX_ZEST, rnd, SPEED, TOOL, TOOLS_N, WASH_MS, ZEST_MS, type Bot, type Chef, type Happening, type KitchenState, type Why } from './state';
import { cooked, log, menuOf, use } from './use';

/** How often the computer gets its questions right, and how long it thinks between jobs. */
const GOOD = 0.75;
const PAUSE_MS = 450;
/** A pupil who hasn't done anything for this long is shown a hint. */
const STUCK_MS = 6000;

export interface Pick { lv: number; hat: number; tool: number; tip: boolean; say: boolean }
const whole = (v: unknown, lo: number, hi: number, or = lo) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);
const newBot = (): Bot => ({ goal: null, way: [], wait: PAUSE_MS });

export const speedOf = (tool: number, boosted: boolean) => SPEED * (tool === TOOL.shoes ? 1.18 : 1) * (boosted ? 1.5 : 1);

function chefAt(lv: number, seat: Seat, pick: Pick, bot: boolean): Chef {
  // The free square nearest a third (or two thirds) of the way across.
  const f = floorOf(lv);
  const want = seat ? 8.5 : 4.5;
  const cell = [...f.find['.']].sort((a, b) => Math.hypot(cellX(a) - want, cellY(a) - 4.5) - Math.hypot(cellX(b) - want, cellY(b) - 4.5))[0];
  return {
    x: cellX(cell), y: cellY(cell), d: 2, hold: '', work: -1, wx: 0, wy: 0, zest: pick.tool === TOOL.zest ? 2 : 0, boost: 0, ep: 1, bot: bot ? newBot() : null, idle: 0,
    hat: pick.hat, tool: pick.tool, tip: pick.tip, served: 0,
  };
}

function order(s: KitchenState) {
  const l = kitchenOf(s.lv);
  const menu = menuOf(s);
  // Never the same meal three times running when there is a choice.
  const last = s.orders.slice(-2).map((o) => o.r);
  let r: RecipeId = menu[Math.floor(rnd(s) * menu.length)];
  if (menu.length > 1 && last.length === 2 && last.every((x) => x === r)) r = menu[(menu.indexOf(r) + 1) % menu.length];
  const all = l.waits * 1000 * (s.chefs.some((c) => c.tool === TOOL.clock) ? 1.2 : 1);
  s.orders.push({ id: ++s.ids, r, left: all, all, vip: s.ids > 3 && rnd(s) < 0.14 });
  s.next = l.every * 1000 * (0.85 + rnd(s) * 0.3);
  log(s, 0, 'new', -1, s.ids);
}

function kitchen(s: KitchenState, ms: number) {
  const f = floorOf(s.lv);
  const l = kitchenOf(s.lv);
  // Orders.
  s.next -= ms;
  if (s.next <= 0 && s.orders.length < MAX_ORDERS) order(s);
  for (const o of s.orders) o.left -= ms;
  const late = s.orders.filter((o) => o.left <= 0);
  if (late.length) {
    s.orders = s.orders.filter((o) => o.left > 0);
    s.lost += late.length;
    s.combo = 0;
    log(s, 0, 'lost', -1, late.length);
  }
  // Cooking, and burning.
  const grace = l.burns * 1000 * (s.chefs.some((c) => c.tool === TOOL.timer) ? 1.6 : 1);
  for (const key of Object.keys(s.cook)) {
    const cell = Number(key);
    const c = s.cook[cell];
    if (!c.out || c.out === BURNT) continue;
    const was = c.ms;
    c.ms += ms;
    if (was < c.all && c.ms >= c.all) log(s, 0, 'ding', cell);
    if (grace && f.at[cell] !== 'M' && c.ms >= c.all + grace) {
      s.cook[cell] = { in: [], out: BURNT, ms: 1, all: 1 };
      log(s, 0, 'burn', cell);
    }
  }
  // Belts.
  s.belt += ms;
  if (s.belt >= BELT_MS) {
    s.belt -= BELT_MS;
    const moves: [number, number][] = [];
    for (const cell of f.find.belt ?? []) {
      if (!s.on[cell]) continue;
      const to = cell + ({ '>': 1, '<': -1, '^': -13, v: 13 } as Record<string, number>)[f.at[cell]];
      if (!s.on[to] && (f.at[to] === '#' || /[><^v]/.test(f.at[to] ?? ''))) moves.push([cell, to]);
    }
    for (const [from, to] of moves) {
      if (s.on[to]) continue;
      s.on[to] = s.on[from];
      delete s.on[from];
    }
  }
  // Plates on their way back.
  s.away = s.away.map((x) => x - ms);
  s.dirty += s.away.filter((x) => x <= 0).length;
  s.away = s.away.filter((x) => x > 0);
  // Chopping and washing up, for whoever is still standing there.
  for (const seat of [0, 1] as const) {
    const c = s.chefs[seat];
    c.boost = Math.max(0, c.boost - ms);
    c.idle = c.work >= 0 ? 0 : c.idle + ms;
    if (c.work < 0) continue;
    const cell = c.work;
    if (Math.hypot(c.x - c.wx, c.y - c.wy) > 0.3 || !inReach(c.x, c.y, cell)) {
      c.work = -1;
      continue;
    }
    const fast = ms * (c.boost ? 2 : 1);
    if (f.at[cell] === 'K') {
      if (!s.dirty) {
        c.work = -1;
        continue;
      }
      s.wash += fast;
      if (s.wash < WASH_MS) continue;
      s.wash = 0;
      s.dirty--;
      s.clean++;
      log(s, seat, 'washed', cell);
      if (!s.dirty) c.work = -1;
      continue;
    }
    const item = s.on[cell];
    const done = item && chopped(item);
    if (!done) {
      c.work = -1;
      continue;
    }
    s.chop[cell] = (s.chop[cell] ?? 0) + fast * (c.tool === TOOL.knife ? 1.4 : 1);
    if (s.chop[cell] < CHOP_MS) continue;
    s.on[cell] = done;
    delete s.chop[cell];
    c.work = -1;
    log(s, seat, 'chopped', cell);
  }
}

function runBot(s: KitchenState, seat: Seat, ms: number) {
  const c = s.chefs[seat];
  const b = c.bot as Bot;
  if (b.wait > 0) {
    b.wait -= ms;
    return;
  }
  if (c.work >= 0) return;
  if (c.zest > 0 && !c.boost && s.orders.length >= 3) {
    c.zest--;
    c.boost = ZEST_MS;
    log(s, seat, 'zest', cellAt(c.x, c.y));
  }
  const f = floorOf(s.lv);
  if (!b.goal) {
    b.goal = think(s, seat);
    b.way = b.goal ? wayTo(f, c.x, c.y, b.goal.cell, tideIn(f, s.t)) ?? [] : [];
    if (!b.goal || !b.way.length) {
      b.goal = null;
      b.wait = 300;
      return;
    }
  }
  // The tide has come in across the way there.
  if (tideIn(f, s.t) && b.way.some((w, i) => i > 0 && f.at[w] === '~')) {
    b.goal = null;
    return;
  }
  if (!follow(c, b.way, (speedOf(c.tool, c.boost > 0) * ms) / 1000)) return;
  const { cell } = b.goal;
  c.d = Math.abs(cellX(cell) - c.x) > Math.abs(cellY(cell) - c.y) ? (cellX(cell) > c.x ? 1 : 3) : cellY(cell) > c.y ? 2 : 0;
  // The kitchen has moved on while it walked: is this still the thing to do?
  const still = think(s, seat);
  b.goal = null;
  if (still?.cell === cell) use(s, seat, cell);
  b.wait = still?.cell === cell ? PAUSE_MS : 100;
}

const gate = (s: KitchenState) => newBreak([s.chefs[0].bot ? GOOD : null, s.chefs[1].bot ? GOOD : null]);
const secsOf = (s: KitchenState) => kitchenOf(s.lv).secs * 1000;
/** Dinner Rush stops for questions each time this many more meals are out. */
const RUSH_BREAK = 8;
const RUSH_RIGHT_MS = 4000;

const rules: DuoRules<KitchenState> = {
  id: 'kitchen',
  tickMs: 100,
  maxMessage: 200,
  readPick(raw, _seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
    return { lv: whole(r.lv ?? from.lv, 0, LEVELS.length, 1), hat: whole(r.hat, 0, HATS_N - 1), tool: whole(r.tool, 0, TOOLS_N - 1), tip: r.tip === true, say: r.say === true };
  },
  start({ seed, picks, bots }) {
    const [a, b] = picks as [Pick, Pick];
    // The first seat says which kitchen, or the other one if the first has gone.
    const lv = b.say && (!a.say || bots[0]) ? b.lv : a.lv;
    const l = kitchenOf(lv);
    const s: KitchenState = {
      lv, t: 0, now: 0, random: seed >>> 0, q: null, breaks: 0, on: {}, chop: {}, cook: {}, clean: l.plates + [a, b].filter((p) => p.tool === TOOL.plates).length * 2, dirty: 0, away: [], wash: 0, belt: 0,
      orders: [], next: 5000, ids: 0, points: 0, served: 0, combo: 0, lost: 0, chefs: [chefAt(lv, 0, a, bots[0]), chefAt(lv, 1, b, bots[1])], left: lv === RUSH ? l.secs * 1000 : 0, log: [], logs: 0, done: 0,
    };
    order(s);
    order(s);
    s.next = 5000;
    s.q = gate(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object' || s.done) return;
    const c = s.chefs[seat];
    const m = raw as Record<string, unknown>;
    if (c.bot || m.n !== c.ep) return;
    if (Array.isArray(m.p) && m.p.length === 2 && m.p.every(Number.isInteger)) {
      const [x, y] = (m.p as number[]).map((v) => v / 100);
      if (standable(floorOf(s.lv), x, y)) {
        if (Math.hypot(x - c.x, y - c.y) > 0.02) c.idle = 0;
        [c.x, c.y] = [x, y];
      }
    }
    if (Number.isInteger(m.d)) c.d = (m.d as number) & 3;
    if (s.q) return;
    if (m.z === 1 && c.zest > 0 && !c.boost) {
      c.zest--;
      c.boost = ZEST_MS;
      log(s, seat, 'zest', cellAt(c.x, c.y));
    }
    const cell = m.u as number;
    if (isBench(floorOf(s.lv), cell) && inReach(c.x, c.y, cell)) {
      c.did = true;
      use(s, seat, cell);
    }
  },
  boost(s, seat, b) {
    if (s.done) return;
    if (s.q) {
      breakBoost(s.q, seat, b, READ_BREAK);
      return;
    }
    // Asked for while the kitchen is going.
    if (b.right) s.chefs[seat].zest = Math.min(MAX_ZEST, s.chefs[seat].zest + 2);
  },
  computer(s, seat, on) {
    const c = s.chefs[seat];
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null);
    c.bot = on ? newBot() : null;
    c.work = -1;
    c.idle = 0;
    c.ep++;
  },
  tick(s, ms) {
    s.now += ms;
    if (s.done) {
      s.done += ms;
      return;
    }
    if (s.q) {
      // The computer doesn't keep a pupil waiting once they have done theirs.
      for (const me of [0, 1] as const) {
        const c = s.q.computer[me];
        const pupil = me === 0 ? 1 : 0;
        if (c && !s.q.computer[pupil] && s.q.answered[pupil] >= BREAK.each) c.at = Math.min(c.at, s.q.ms + 400);
      }
      if (!breakTick(s.q, ms, () => rnd(s))) return;
      for (const me of [0, 1] as const) {
        const won = breakWon(s.q, me);
        s.chefs[me].zest = Math.min(MAX_ZEST, s.chefs[me].zest + won);
        if (s.lv === RUSH && s.breaks) s.left += won * RUSH_RIGHT_MS;
      }
      s.q = null;
      s.breaks++;
    }
    const f = floorOf(s.lv);
    const wet = tideIn(f, s.t);
    s.t += ms;
    if (tideIn(f, s.t) !== wet) log(s, 0, 'tide', -1, wet ? 0 : 1);
    for (const me of [0, 1] as const) if (s.chefs[me].bot) runBot(s, me, ms);
    kitchen(s, ms);
    if (s.lv === RUSH) {
      s.left -= ms;
      if (s.left <= 0) s.done = 1;
      else if (s.served >= s.breaks * RUSH_BREAK) s.q = gate(s);
    } else if (s.t >= secsOf(s)) s.done = 1;
    else if (s.breaks === 1 && s.t >= secsOf(s) / 2) s.q = gate(s);
  },
  view(s, seat) {
    return viewOf(s, seat);
  },
  over(s) {
    if (s.done < 1800) return null;
    if (s.lv === RUSH) {
      const add = { rushes: 1, meals: s.served };
      return { winner: null, add: [add, { ...add }], best: [{ rush: s.served }, { rush: s.served }] };
    }
    const stars = starsFor(s.lv, s.points);
    // No stars for only watching: a pupil who never used a bench, while the helper cooked, gets none.
    const got = s.chefs.map((c) => (c.did || c.bot ? stars : 0));
    const add = (n: number) => ({ levels: n ? 1 : 0, stars: n, meals: s.served, points: s.points, ...(n && s.lv % PER_WORLD === 0 ? { big: 1 } : {}) });
    return { winner: null, add: [add(got[0]), add(got[1])], best: [{ level: got[0] ? s.lv : 0 }, { level: got[1] ? s.lv : 0 }] };
  },
};
export default rules;

// ------------------------------------------------------------------ what is sent

/** One chef as sent: x and y in hundredths, facing, what they hold, the bench they work at, zest, boost in tenths of a second, places, hat, tool, meals served. */
export type ChefSent = [x: number, y: number, d: number, hold: string, work: number, zest: number, boost: number, ep: number, hat: number, tool: number, served: number];

export interface KitchenView {
  lv: number;
  /** Tenths of a second. */
  t: number;
  s: [ChefSent, ChefSent];
  /** What is on each bench: square, thing, and for something on a board how far it is chopped (0 to 100). */
  i: ([number, string] | [number, string, number])[];
  /** Pans, pots, ovens and mixers: square, what is in it, what it makes, and how far (100 is ready, up to 200 is burning). */
  k: [number, string, string, number][];
  /** Clean plates, dirty plates, how far one is washed. */
  p: [number, number, number];
  /** Orders: number, recipe, tenths of a second left, how long it had, gold. */
  o: [number, RecipeId, number, number, 0 | 1][];
  c: number;
  sv: number;
  cb: number;
  e: [number, string, number, string | number, Seat][];
  q?: { ms: number; ans: [number, number] };
  /** Dinner Rush: tenths of a second on the clock. */
  r?: number;
  /** What I could do next. */
  h?: [number, Why, string];
  end?: 1;
}

function viewOf(s: KitchenState, seat: Seat): KitchenView {
  const l = kitchenOf(s.lv);
  const grace = l.burns * 1000 * (s.chefs.some((c) => c.tool === TOOL.timer) ? 1.6 : 1);
  const sent = (c: Chef): ChefSent => [Math.round(c.x * 100), Math.round(c.y * 100), c.d, c.hold, c.work, c.zest, Math.ceil(c.boost / 100), c.ep, c.hat, c.tool, c.served];
  const me = s.chefs[seat];
  const help = !me.bot && !s.q && !s.done && (me.tip || me.idle > STUCK_MS) ? think(s, seat) : null;
  return {
    lv: s.lv, t: Math.round(s.t / 100), s: [sent(s.chefs[0]), sent(s.chefs[1])],
    i: Object.entries(s.on).map(([cell, item]) => (s.chop[Number(cell)] === undefined ? [Number(cell), item] : [Number(cell), item, Math.round((s.chop[Number(cell)] / CHOP_MS) * 20) * 5])),
    k: Object.entries(s.cook).map(([cell, c]) => [
      Number(cell), c.out ? '' : c.in.join(','), c.out,
      !c.out ? 0 : !cooked(c) ? Math.min(99, Math.floor((c.ms / c.all) * 25) * 4) : !grace || c.out === BURNT ? 100 : 100 + Math.round(((c.ms - c.all) / grace) * 20) * 5,
    ]),
    p: [s.clean, s.dirty, Math.round((s.wash / WASH_MS) * 10) * 10],
    // The page counts the seconds down by itself between pictures.
    o: s.orders.map((o) => [o.id, o.r, Math.ceil(o.left / 1000), Math.round(o.all / 1000), o.vip ? 1 : 0]),
    c: s.points, sv: s.served, cb: s.combo, e: s.log.map(([n, , kind, cell, val, who]: Happening) => [n, kind, cell, val, who]),
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered } } : {}),
    ...(s.lv === RUSH ? { r: Math.max(0, Math.round(s.left / 100)) } : {}),
    ...(help ? { h: [help.cell, help.why, help.tok] as [number, Why, string] } : {}),
    ...(s.done ? { end: 1 as const } : {}),
  };
}

/** Is this plate something on the menu so far? For the page's own hints. */
export const goesTogether = (lv: number, things: readonly string[]) => fits(kitchenOf(lv).menu, things);
export { isPlate, RECIPES };
