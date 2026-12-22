/** What happens when a chef uses a bench: pick up, put down, chop, cook, plate up, serve, wash. */
import type { Seat } from '../duo/types';
import { BURNT, chopped, combosFor, fits, isPlate, isTool, needsPlate, onPlate, plateOf, RECIPES, without, type RecipeId } from './food';
import { floorOf } from './floor';
import { kitchenOf, RUSH, rushGives, rushMenu } from './levels';
import { LAST_MS, type KitchenState } from './state';

export const menuOf = (s: KitchenState): readonly RecipeId[] => (s.lv === RUSH ? kitchenOf(s.lv).menu.slice(0, rushMenu(s.served)) : kitchenOf(s.lv).menu);
export function log(s: KitchenState, seat: Seat, kind: string, cell: number, val: string | number = 0) {
  s.log = [...s.log.filter((h) => s.now - h[1] < 1500), [++s.logs, s.now, kind, cell, val, seat] as KitchenState['log'][number]].slice(-8);
}

export const cooked = (c: { out: string; ms: number; all: number } | undefined) => !!c && !!c.out && c.ms >= c.all;

/** Serves what is on a plate, if somebody ordered it. */
function serve(s: KitchenState, seat: Seat, cell: number, things: string[]): boolean {
  const o = s.orders.find((x) => without(RECIPES[x.r].needs, things)?.length === 0);
  if (!o) return false;
  const last = s.lv !== RUSH && kitchenOf(s.lv).secs * 1000 - s.t <= LAST_MS;
  const tip = Math.round((RECIPES[o.r].points * 0.5 * o.left) / o.all) * (last ? 2 : 1);
  const won = (RECIPES[o.r].points + tip + Math.min(s.combo, 5) * 5) * (o.vip ? 2 : 1);
  s.points += won;
  if (s.lv === RUSH) s.left = Math.min(150_000, s.left + rushGives(s.served) * 1000);
  s.combo++;
  s.served++;
  s.chefs[seat].served++;
  s.orders = s.orders.filter((x) => x !== o);
  // Nobody stands about with nothing to cook.
  if (s.orders.length < 2) s.next = Math.min(s.next, 1200);
  if (floorOf(s.lv).find.K) s.away.push(6000);
  else s.clean++;
  log(s, seat, 'serve', cell, won);
  return true;
}

/** Uses a bench. False (and why, in the log) if nothing came of it. */
export function use(s: KitchenState, seat: Seat, cell: number): boolean {
  const f = floorOf(s.lv);
  const me = s.chefs[seat];
  const kind = f.at[cell];
  const h = me.hold;
  const menu = kitchenOf(s.lv).menu;
  me.idle = 0;
  me.work = -1;
  const no = (why: string) => {
    log(s, seat, 'no', cell, why);
    return false;
  };
  const yes = (what: string, now: string, val: string | number = 0) => {
    me.hold = now;
    log(s, seat, what, cell, val);
    return true;
  };
  /** A thing goes on the plate in my hand, or the plate there comes to it. */
  const add = (plate: string, thing: string) => (fits(menu, [...onPlate(plate), thing]) ? plateOf([...onPlate(plate), thing]) : null);

  if (f.box[cell]) {
    const food = f.box[cell];
    if (!h) return yes('take', food);
    if (h === food) return yes('put', '');
    const on = isPlate(h) ? add(h, food) : null;
    return on ? yes('plate', on) : no('hands');
  }
  if (kind === 'P') {
    if (h === '@') {
      s.clean++;
      return yes('put', '');
    }
    if (!s.clean) return no('plates');
    if (!h) {
      s.clean--;
      return yes('take', '@');
    }
    const on = isPlate(h) ? null : add('@', h);
    if (!on) return no(isPlate(h) ? 'hands' : 'match');
    s.clean--;
    return yes('plate', on);
  }
  if (kind === 'T') {
    if (!h || h === '@') return no('empty');
    return yes('bin', isPlate(h) ? '@' : '');
  }
  if (kind === 'W') {
    if (!isPlate(h) || h === '@') return no('window');
    if (!serve(s, seat, cell, onPlate(h))) return no('order');
    me.hold = '';
    return true;
  }
  if (kind === 'K') {
    if (h) return no('hands');
    if (!s.dirty) return no('sink');
    me.work = cell;
    [me.wx, me.wy] = [me.x, me.y];
    log(s, seat, 'wash', cell);
    return true;
  }
  if (isTool(kind)) {
    const c = s.cook[cell];
    if (c && cooked(c)) {
      if (c.out === BURNT) {
        if (h) return no('hands');
        delete s.cook[cell];
        return yes('take', BURNT);
      }
      if (isPlate(h)) {
        const on = add(h, c.out);
        if (!on) return no('match');
        delete s.cook[cell];
        return yes('plate', on);
      }
      if (h) return no('hands');
      if (needsPlate(c.out)) return no('needplate');
      delete s.cook[cell];
      return yes('take', c.out);
    }
    if (c?.out) return no('cooking');
    if (!h) {
      // Changed our minds: the last thing comes back out.
      if (!c) return no('empty');
      const back = c.in[c.in.length - 1];
      c.in = c.in.slice(0, -1);
      if (!c.in.length) delete s.cook[cell];
      return yes('take', back);
    }
    const now = [...(c?.in ?? []), h];
    const combo = combosFor(menu).filter((x) => x.tool === kind && without(x.in, now));
    if (!combo.length) return no(chopped(h) && combosFor(menu).some((x) => x.tool === kind && x.in.includes(`${h}+`)) ? 'chopfirst' : 'match');
    const full = combo.find((x) => x.in.length === now.length);
    s.cook[cell] = { in: now, out: full?.out ?? '', ms: 0, all: full?.ms ?? 0 };
    return yes(full ? 'cook' : 'put', '');
  }
  // A bench, a board or a belt.
  const there = s.on[cell];
  if (kind === 'B' && there && chopped(there)) {
    if (h) return no('hands');
    me.work = cell;
    [me.wx, me.wy] = [me.x, me.y];
    log(s, seat, 'chop', cell);
    return true;
  }
  if (!there) {
    if (!h) return no('empty');
    if (kind === 'B' && isPlate(h)) return no('board');
    s.on[cell] = h;
    yes('put', '');
    if (kind === 'B' && chopped(h)) {
      s.chop[cell] = 0;
      me.work = cell;
      [me.wx, me.wy] = [me.x, me.y];
    }
    return true;
  }
  if (!h) {
    delete s.on[cell];
    delete s.chop[cell];
    return yes('take', there);
  }
  // Two plates: what's on one goes on the other.
  if (isPlate(h) && isPlate(there)) {
    const both = [...onPlate(h), ...onPlate(there)];
    if (h !== '@' && both.length && fits(menu, both)) {
      s.on[cell] = plateOf(both);
      return yes('plate', '@');
    }
    return no('hands');
  }
  if (isPlate(h)) {
    const on = add(h, there);
    if (!on) return no('match');
    delete s.on[cell];
    delete s.chop[cell];
    return yes('plate', on);
  }
  if (isPlate(there)) {
    const on = add(there, h);
    if (!on) return no('match');
    s.on[cell] = on;
    return yes('plate', '');
  }
  return no('full');
}
