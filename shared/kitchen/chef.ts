/**
 * The computer chef: what is most worth doing next in this kitchen (docs/KITCHEN-PLAN.md "The computer chef"). The same answer is
 * the hint a pupil gets when they are new or stuck. It works back from the oldest order: what still has to go on its plate, what
 * is ready, what is cooking, and what nobody is making yet.
 */
import type { Seat } from '../duo/types';
import { BURNT, chopped, combosFor, isPlate, isTool, needsPlate, onPlate, RECIPES, without, type Combo } from './food';
import { cellAt, floorOf, spread, standBy, tideIn } from './floor';
import { kitchenOf } from './levels';
import type { KitchenState, Todo, Why } from './state';
import { cooked } from './use';

/** A pupil who has stood still this long isn't bringing what they hold. */
const ASLEEP_MS = 7000;

export function think(s: KitchenState, seat: Seat): Todo | null {
  const f = floorOf(s.lv);
  const me = s.chefs[seat];
  const mate = s.chefs[seat ? 0 : 1];
  const h = me.hold;
  const menu = kitchenOf(s.lv).menu;
  const combos = combosFor(menu);
  const { far } = spread(f, cellAt(me.x, me.y), tideIn(f, s.t));
  const reach = (c: number) => {
    const by = standBy(far, c);
    return by < 0 ? Infinity : far[by];
  };
  const nearest = (cells: readonly number[] | undefined, ok: (c: number) => boolean = () => true): number => {
    let best = -1;
    let d = Infinity;
    for (const c of cells ?? []) {
      if (!ok(c)) continue;
      const r = reach(c);
      if (r < d) [best, d] = [c, r];
    }
    return best;
  };
  const go = (cell: number, why: Why, tok = ''): Todo | null => (cell < 0 ? null : { cell, why, tok });
  const claim = mate.bot?.goal ?? null;
  const taken = (c: number) => claim?.cell === c;

  // ---- what there is
  interface Loose { tok: string; cell: number }
  const loose: Loose[] = [];
  /** Being made, or in my mate's hands. */
  const coming: string[] = [];
  /** On a board, half chopped, nobody there. */
  const half: Loose[] = [];
  const plates: { cell: number; on: string[] }[] = [];
  for (const [key, item] of Object.entries(s.on)) {
    const cell = Number(key);
    if (isPlate(item)) {
      if (!taken(cell)) plates.push({ cell, on: onPlate(item) });
    } else if (f.at[cell] === 'B' && chopped(item)) {
      if (mate.work === cell || (claim?.why === 'chop' && taken(cell))) coming.push(`${item}+`);
      else half.push({ tok: `${item}+`, cell });
    } else if (taken(cell)) coming.push(item, ...(chopped(item) ? [`${item}+`] : []));
    else loose.push({ tok: item, cell });
  }
  const awake = !!mate.bot || mate.idle < ASLEEP_MS;
  if (mate.hold && awake && !isPlate(mate.hold)) coming.push(mate.hold, ...(chopped(mate.hold) ? [`${mate.hold}+`] : []));
  if (claim?.why === 'fetch' && claim.tok) coming.push(claim.tok, ...(chopped(claim.tok) ? [`${claim.tok}+`] : []));
  const pots = Object.entries(s.cook).map(([key, c]) => ({ cell: Number(key), c, used: false }));

  const pull = (list: string[], tok: string) => {
    const i = list.indexOf(tok);
    if (i >= 0) list.splice(i, 1);
    return i >= 0;
  };
  const pick = (list: Loose[], tok: string): Loose | null => {
    let best = -1;
    list.forEach((x, i) => {
      if (x.tok === tok && (best < 0 || reach(x.cell) < reach(list[best].cell))) best = i;
    });
    return best < 0 ? null : list.splice(best, 1)[0];
  };

  // ---- working back from what an order needs
  type Got = { is: 'have' } | { is: 'ready'; cell: number } | { is: 'wait' } | { is: 'do'; todo: Todo | null };
  let mine: string = isPlate(h) ? '' : h;
  const todos: (Todo | null)[] = [];
  const clear: number[] = [];
  /** How one thing is to be had. Uses up what it counts on, so two orders never count on the same tomato. */
  function get(tok: string): Got {
    if (mine === tok) {
      mine = '';
      return { is: 'have' };
    }
    const there = pick(loose, tok);
    if (there) return { is: 'ready', cell: there.cell };
    if (pull(coming, tok)) return { is: 'wait' };
    const combo = combos.find((c) => c.out === tok);
    if (combo) return make(combo);
    if (tok.endsWith('+')) {
      const raw = tok.slice(0, -1);
      const cut = pick(half, tok);
      if (cut) return { is: 'do', todo: go(cut.cell, 'chop', tok) };
      const board = nearest(f.find.B, (c) => !s.on[c] && !taken(c));
      // Every board has something on it: one that is done can go on a bench.
      if (board < 0) clear.push(...f.find.B.filter((c) => s.on[c] && !chopped(s.on[c])));
      if (mine === raw) {
        mine = '';
        return { is: 'do', todo: go(board, 'chop', raw) };
      }
      const got = get(raw);
      if (got.is === 'ready') return { is: 'do', todo: board < 0 ? null : go(got.cell, 'take', raw) };
      if (got.is === 'do' && board < 0) return { is: 'do', todo: null };
      return got;
    }
    return { is: 'do', todo: go(nearest(f.find.box, (c) => f.box[c] === tok), 'fetch', tok) };
  }
  function make(c: Combo): Got {
    const on = pots.filter((p) => !p.used && f.at[p.cell] === c.tool);
    const ready = on.find((p) => p.c.out === c.out);
    if (ready) {
      ready.used = true;
      return cooked(ready.c) ? { is: 'ready', cell: ready.cell } : { is: 'wait' };
    }
    const begun = on.filter((p) => !p.c.out && without(c.in, p.c.in)).sort((a, b) => b.c.in.length - a.c.in.length)[0];
    let cell = begun?.cell ?? -1;
    if (begun) begun.used = true;
    else cell = nearest(f.find[c.tool], (x) => !s.cook[x] && !pots.some((p) => p.cell === x));
    if (cell < 0) {
      // All in use: is one in the way?
      for (const p of on) if (p.c.out === BURNT || !p.c.out) clear.push(p.cell);
      return { is: 'wait' };
    }
    if (!begun) pots.push({ cell, c: { in: [], out: '', ms: 0, all: 0 }, used: true });
    let waits = false;
    for (const tok of without(c.in, begun?.c.in ?? []) as string[]) {
      const got = get(tok);
      if (got.is === 'have') todos.push(go(cell, 'cook', tok));
      else if (got.is === 'ready') todos.push(go(got.cell, 'take', tok));
      else if (got.is === 'do') todos.push(got.todo);
      else waits = true;
    }
    return waits ? { is: 'wait' } : { is: 'do', todo: null };
  }

  const orders = [...s.orders].sort((a, b) => a.left - b.left);
  const holding = isPlate(h) ? onPlate(h) : null;
  let myPlate = holding;
  let theirs = mate.hold && isPlate(mate.hold) && awake ? onPlate(mate.hold) : null;
  let bare = s.clean;
  /** Where the plate for each order is: my hand, a bench, or still to be got. */
  for (const o of orders) {
    const needs = RECIPES[o.r].needs;
    // A plate that is just what somebody else ordered isn't half of this one.
    const left = (on: string[]) => (needs.length > on.length && orders.some((x) => x !== o && without(RECIPES[x.r].needs, on)?.length === 0) ? null : without(needs, on));
    if (theirs && theirs.length && left(theirs)) {
      const rest = without(needs, theirs) as string[];
      theirs = null;
      // My mate is plating this one up: help with what it still needs.
      for (const tok of rest) {
        const got = get(tok);
        if (got.is === 'do') todos.push(got.todo);
        else if (got.is === 'have') todos.push(go(nearest(f.find['#'], (c) => !s.on[c]), 'put', tok));
      }
      continue;
    }
    let plate: { cell: number; on: string[] } | null = null;
    if (myPlate && left(myPlate) && !plates.some((p) => p.on.length > (myPlate as string[]).length && left(p.on))) {
      plate = { cell: -1, on: myPlate };
      myPlate = null;
    } else {
      const best = plates.filter((p) => left(p.on)).sort((a, b) => b.on.length - a.on.length || reach(a.cell) - reach(b.cell))[0];
      if (best) {
        plate = best;
        plates.splice(plates.indexOf(best), 1);
      }
    }
    const rest = without(needs, plate?.on ?? []) as string[];
    if (!rest.length && plate) {
      todos.push(plate.cell < 0 ? go(nearest(f.find.W), 'serve') : go(plate.cell, 'take', '@'));
      continue;
    }
    const inHand = plate?.cell === -1;
    const onStack = !plate && bare > 0;
    if (onStack) bare--;
    const bring: Todo[] = [];
    let missing = 0;
    for (const tok of rest) {
      // Bread and seaweed go straight from the box onto a plate, last.
      const straight = !tok.endsWith('+') && !tok.endsWith('*') && !needsPlate(tok);
      if (straight && mine !== tok && !loose.some((x) => x.tok === tok)) {
        if (!pull(coming, tok)) bring.push(go(nearest(f.find.box, (c) => f.box[c] === tok), 'add', tok) as Todo);
        continue;
      }
      const got = get(tok);
      if (got.is === 'have') {
        const to = plate && !inHand ? plate.cell : onStack ? nearest(f.find.P) : -1;
        todos.push(to >= 0 ? go(to, 'plate', tok) : go(nearest(f.find['#'], (c) => !s.on[c]), 'put', tok));
      } else if (got.is === 'ready') bring.push({ cell: got.cell, why: 'add', tok });
      else {
        missing++;
        if (got.is === 'do') todos.push(got.todo);
      }
    }
    const hot = bring.find((b) => isTool(f.at[b.cell]));
    if (inHand) {
      const next = bring.filter((b) => b && !taken(b.cell)).sort((a, b) => reach(a.cell) - reach(b.cell))[0];
      if (next) todos.push(next);
      // Nothing ready for this one: a clean plate may do for the next order.
      else if (!plate?.on.length) myPlate = [];
    } else if (hot && !h && !needsPlate(hot.tok) && !(plate || onStack)) todos.push({ ...hot, why: 'take' });
    else if (!h && bring.length && (!missing || (hot && needsPlate(hot.tok)))) todos.push(plate ? go(plate.cell, 'take', '@') : onStack ? go(nearest(f.find.P), 'take', '@') : null);
    else if (!h && hot && !needsPlate(hot.tok) && kitchenOf(s.lv).burns) todos.push({ ...hot, why: 'take' });
  }

  const canDo = (t: Todo | null): t is Todo => !!t && t.cell >= 0 && reach(t.cell) < Infinity && !(taken(t.cell) && !f.box[t.cell] && f.at[t.cell] !== 'W');
  const bench = () => go(nearest(f.find['#'], (c) => !s.on[c] && !taken(c)), 'put', h);
  const bin = () => go(nearest(f.find.T), 'bin', h);

  if (holding) {
    const t = todos.find((x): x is Todo => canDo(x) && (x.why === 'serve' || x.why === 'add'));
    if (t) return t;
    // Nothing for this plate yet. A clean one goes back; food nobody wants goes in the bin when plates are short.
    if (h === '@') return s.clean + s.dirty > 0 || f.find['#'].every((c) => s.on[c]) ? go(nearest(f.find.P), 'put', '@') : bench();
    const wanted = s.orders.some((o) => without(RECIPES[o.r].needs, holding));
    return (!wanted && s.clean === 0) || f.find['#'].every((c) => s.on[c]) ? bin() : bench();
  }
  if (h) {
    if (h === BURNT) return bin();
    const t = todos.find((x): x is Todo => canDo(x) && x.tok === h && (x.why === 'chop' || x.why === 'cook' || x.why === 'plate' || x.why === 'put'));
    if (t) return t;
    const about = Object.values(s.on).filter((x) => !isPlate(x)).length;
    return about >= 5 ? bin() : bench() ?? bin();
  }
  // ---- empty hands
  if (me.work >= 0 && (f.at[me.work] === 'K' ? s.dirty > 0 : !!s.on[me.work] && !!chopped(s.on[me.work]))) return { cell: me.work, why: f.at[me.work] === 'K' ? 'wash' : 'chop', tok: '' };
  const sink = f.find.K && s.dirty > 0 && mate.work !== f.find.K[0] ? go(nearest(f.find.K), 'wash') : null;
  if (canDo(sink) && s.clean === 0 && !plates.length) return sink;
  const t = todos.find((x): x is Todo => canDo(x) && x.why !== 'cook' && x.why !== 'plate' && x.why !== 'put' && x.why !== 'serve');
  if (t) return t;
  const burnt = pots.find((p) => p.c.out === BURNT && !taken(p.cell));
  if (burnt && canDo(go(burnt.cell, 'take', BURNT))) return go(burnt.cell, 'take', BURNT);
  const stuck = clear.find((c) => !s.cook[c]?.out && !taken(c) && reach(c) < Infinity);
  if (stuck !== undefined && s.orders.length) return go(stuck, 'take');
  if (canDo(sink)) return sink;
  // Every plate has something nobody ordered on it.
  if (s.clean === 0 && s.dirty === 0 && plates.length) return go(nearest(plates.map((p) => p.cell)), 'take', '@');
  return null;
}
