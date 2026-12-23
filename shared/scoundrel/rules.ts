/**
 * Dungeon Scoundrel's rules (docs/SCOUNDREL-PLAN.md), from Dungeon Scoundrel by Gabriel Lima (MIT, LICENSE beside this file).
 * Pure: the same setup and moves always give the same go, so the browser plays with these rules, a half-finished go is kept
 * as its list of moves, and the server plays a finished one through again to see what really happened.
 *
 * A go is `begin(setup)` and then `play(state, move)` for each move. Moves are short words:
 *   c0..c4 take a card of the room      h0..h4 put a card in a pocket      p0.. use a card from a pocket
 *   n      on to the next room (one card may be left behind)               r    run away from an untouched room
 *   a      the hero's power             m1 / m0 a maths moment won / lost (lucky start, chest, second wind)
 *   w1 / w0 the magic whetstone         x    no thanks, or leave           d0.. choose a door
 *   k0..   choose a charm               s0.. buy at the shop               f0..f2 choose at the campfire
 *   e0..   choose in a mystery          g    give up
 */
import {
  CHARMS, CHEST_CRUMBS, CHEST_GOLD, COIN_HEAL, COIN_HURT, DAILY, DANCE_BOOST, DANCE_HEAL, DECK, DEEP, DOORS, DUCK_CHANCE, EVENTS,
  FLOORS, HEARTS, HEART_UP, HEROES, HIDEOUT, JAR_GOLD, MAX_MOVES, NAP, PIE_HEAL, PURSE, RAGE_COST, ROOM_CARDS, RULES, RUN_GOLD,
  SAUCE, SAUCE_BOPS, SHOP, SPECIALS, STAR_HEARTS, STAR_STREAK, STREAK_MOST, THUMP, TOUGH, WEAPON_USES, dungeonOf, type Boost, type Choice, type Door, type Outcome,
} from './config';

export type Mode = 'floor' | 'deep' | 'daily';
export interface Setup {
  rules: number;
  mode: Mode;
  /** 1 to LEVELS on a floor, else 0. */
  floor: number;
  seed: number;
  hero: number;
  /** How many of each thing in the hideout. */
  home: number[];
}
export type Kind = 'monster' | 'weapon' | 'potion' | 'special' | 'boss';
export interface Card { n: number; kind: Kind; v: number; /** A monster's strength before the room made it tougher. */ base?: number }
export interface Weapon { v: number; uses: number; most: number; look: number }
export type Phase = 'lucky' | 'room' | 'doors' | 'camp' | 'shop' | 'chest' | 'mystery' | 'charm' | 'down' | 'won' | 'lost';
type Stage = 'room' | 'tough' | 'boss' | 'doors';

export interface State {
  setup: Setup;
  rng: number;
  phase: Phase;
  hearts: number;
  most: number;
  gold: number;
  weapon: Weapon | null;
  pocket: Card[];
  charms: number[];
  deck: Card[];
  gone: Card[];
  room: Card[];
  /** What is still to come (a floor; the Deep makes its own as it goes). */
  plan: Stage[];
  stage: Stage;
  /** Rooms cleared, and the room now (counting from 1). */
  cleared: number;
  touched: boolean;
  ran: number;
  drunk: number;
  soft: boolean;
  missed: boolean;
  bopped: boolean;
  streak: number;
  best: number;
  smoke: boolean;
  swing: boolean;
  sauce: number;
  sneak: boolean;
  dance: number;
  rage: number;
  wait: number;
  thumps: number;
  /** Used up: the whetstone, second wind, the phoenix. */
  stone: boolean;
  wind: boolean;
  phoenix: boolean;
  doors: Door[];
  offer: number[];
  bought: number[];
  event: number;
  monsters: number;
  /** Strength of every monster bopped, added up (the daily score). */
  bops: number;
  bosses: number;
  moves: number;
  next: number;
}

/** What just happened, for the screen: nothing in the rules reads these. */
export type Happened =
  | { t: 'bop'; card: Card; attack: number; hurt: number; why: '' | 'smoke' | 'cloak' | 'duck'; perfect: boolean; thunder: boolean }
  | { t: 'boss'; card: Card; attack: number; left: number; thunder: boolean }
  | { t: 'thump'; hurt: number }
  | { t: 'broke' }
  | { t: 'heal'; n: number }
  | { t: 'hurt'; n: number }
  | { t: 'poured' }
  | { t: 'gold'; n: number }
  | { t: 'weapon'; v: number }
  | { t: 'special'; id: number }
  | { t: 'swept'; card: Card }
  | { t: 'charm'; id: number }
  | { t: 'say'; text: string }
  | { t: 'power' }
  | { t: 'deal' }
  | { t: 'ran' }
  | { t: 'cleared' }
  | { t: 'bossdown' }
  | { t: 'phoenix' }
  | { t: 'down' }
  | { t: 'won' }
  | { t: 'lost' };

export class BadMove extends Error {}
const no = (why: string): never => { throw new BadMove(why); };

// ---------------------------------------------------------------- luck

function luck(s: State): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const upTo = (s: State, n: number) => Math.floor(luck(s) * n);
function shuffle<T>(s: State, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = upTo(s, i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// ---------------------------------------------------------------- what the hero, charms and hideout add up to

type Num = { [K in keyof Boost]-?: Boost[K] extends number | undefined ? K : never }[keyof Boost];
type Flag = Exclude<keyof Boost, Num>;
/** The daily deck is the same for everyone: no hideout. */
const home = (s: State) => (s.setup.mode === 'daily' ? [] : s.setup.home);
export function sum(s: State, what: Num): number {
  let n = HEROES[s.setup.hero].does[what] ?? 0;
  for (const c of s.charms) n += CHARMS[c].does[what] ?? 0;
  home(s).forEach((have, i) => { n += (HIDEOUT[i].does[what] ?? 0) * have; });
  return n;
}
export const has = (s: State, what: Flag): boolean => s.charms.some((c) => CHARMS[c].does[what] === true);
export const pockets = (s: State) => 1 + sum(s, 'pockets');
export const potionsARoom = (s: State) => 1 + sum(s, 'potions');
export const price = (s: State, base: number) => {
  const dearer = s.setup.mode === 'floor' ? 1 + 0.08 * Math.floor((s.setup.floor - 1) / 4) : 1 + 0.02 * Math.min(25, s.cleared);
  return Math.max(1, Math.round((base * dearer * (100 - Math.min(60, sum(s, 'cheap')))) / 100));
};

/** What the weapon hits with now, before Big Swing, sneaking, roaring and thunder: 0 with bare hands. */
export function attackOf(s: State): number {
  if (!s.weapon) return 0;
  let n = s.weapon.v + sum(s, 'attack') + Math.min(STREAK_MOST, Math.max(0, s.streak - 1)) + Math.min(STREAK_MOST, s.streak) * sum(s, 'streak');
  if (s.sauce > 0) n += SAUCE;
  if (s.dance > 0) n += DANCE_BOOST;
  if (!s.bopped) n += sum(s, 'first');
  const part = s.hearts / s.most;
  if (part <= 0.5) n += sum(s, 'low');
  if (HEROES[s.setup.hero].id === 'viking') n += part <= 0.3 ? 4 : part <= 0.5 ? 3 : part <= 0.75 ? 1 : 0;
  return n;
}
const times = (s: State) => (s.weapon ? (s.swing ? 2 : 1) * (s.sneak ? 2 : 1) * (s.rage > 0 ? 3 : 1) : 1);

/** What a bop would do, leaving out luck (thunder, a druid's duck): the numbers shown on the card. */
export function preview(s: State, card: Card): { attack: number; hurt: number } {
  const attack = attackOf(s) * times(s);
  if (card.kind === 'boss') return { attack, hurt: 0 };
  let hurt = Math.max(0, card.v - attack);
  if (hurt > 0 && !s.soft && has(s, 'softFirst')) hurt = Math.max(0, hurt - 2);
  if (hurt > 0) hurt = Math.max(0, hurt - sum(s, 'armour'));
  if (hurt > 0 && (s.smoke || (!s.missed && has(s, 'missFirst')))) hurt = 0;
  return { attack, hurt };
}
export const thump = (s: State) => Math.max(1, THUMP + (s.setup.mode === 'floor' ? Math.floor((s.setup.floor - 1) / 4) : Math.min(8, Math.floor(s.cleared / 8))) + s.thumps - sum(s, 'armour'));

// ---------------------------------------------------------------- cards and rooms

const card = (s: State, kind: Kind, v: number): Card => ({ n: s.next++, kind, v, ...(kind === 'monster' ? { base: v } : {}) });
/** So many cards spread evenly from the weakest to the strongest. */
const spread = (s: State, kind: Kind, count: number, low: number, high: number) =>
  Array.from({ length: count }, (_, i) => card(s, kind, Math.round(low + ((high - low) * i) / Math.max(1, count - 1))));

function makeDeck(s: State): Card[] {
  const { mode, floor } = s.setup;
  const f = FLOORS[floor - 1];
  const d = mode === 'daily' ? DAILY : mode === 'deep' ? { ...DECK, ...DEEP } : { ...DECK, ...f };
  const deck = [
    ...spread(s, 'monster', d.monsters, d.low, d.high),
    ...spread(s, 'weapon', d.weapons, d.soft, d.sharp),
    ...spread(s, 'potion', d.potions, 3, mode === 'daily' ? 10 : 8),
  ];
  const specials = shuffle(s, SPECIALS.map((_, i) => i));
  for (let i = 0; i < d.specials; i++) deck.push(card(s, 'special', specials[i % specials.length]));
  shuffle(s, deck);
  // Never start with bare hands: the first weapon in the deck comes up to the first room.
  const at = deck.findIndex((c) => c.kind === 'weapon');
  if (at >= ROOM_CARDS) {
    const to = upTo(s, ROOM_CARDS);
    [deck[to], deck[at]] = [deck[at], deck[to]];
  }
  return deck;
}

function draw(s: State): Card | null {
  if (!s.deck.length) {
    if (s.setup.mode === 'daily' || !s.gone.length) return null;
    s.deck = shuffle(s, s.gone);
    s.gone = [];
  }
  return s.deck.shift() ?? null;
}
const tougher = (s: State) => (s.stage === 'tough' ? TOUGH : 0) + (s.setup.mode === 'deep' ? Math.floor(s.cleared / DEEP.tougher + (s.cleared * s.cleared) / DEEP.steeper) : 0);

/** Fills the room up. A boss fight always has a weapon somewhere, so it can always be won. */
function fill(s: State, to: number) {
  while (s.room.length < to) {
    const c = draw(s);
    if (!c) break;
    if (c.kind === 'monster') c.v = (c.base ?? c.v) + tougher(s);
    s.room.push(c);
  }
  if (s.stage === 'boss' && !s.weapon && ![...s.room, ...s.pocket, ...s.deck, ...s.gone].some((c) => c.kind === 'weapon')) s.room.push(card(s, 'weapon', 5));
}
/** Back to the deck's pile: a tougher monster calms down again. */
function away(s: State, c: Card) {
  if (c.kind === 'monster') c.v = c.base ?? c.v;
  s.gone.push(c);
}

function newRoom(s: State) {
  s.phase = 'room';
  s.touched = false;
  s.drunk = 0;
  s.soft = s.missed = s.bopped = false;
  if (s.stage === 'boss') {
    s.thumps = 0;
    const { mode, floor } = s.setup;
    const strength = mode === 'floor' ? FLOORS[floor - 1].boss : DEEP.boss + DEEP.bossUp * s.bosses;
    s.room.unshift({ n: s.next++, kind: 'boss', v: strength, base: strength });
  }
  fill(s, ROOM_CARDS);
}

/** The next thing on the way down. */
function onward(s: State, ev: Happened[]) {
  if (s.setup.mode === 'deep' && !s.plan.length) {
    const n = s.cleared + 1;
    s.plan = n % DEEP.bossEvery === 0 ? ['boss', 'doors'] : n % 2 === 0 ? ['room', 'doors'] : ['room'];
  }
  if (s.setup.mode === 'daily') s.plan = s.deck.length || s.room.length ? ['room'] : [];
  const stage = s.plan.shift();
  if (!stage) {
    s.phase = 'won';
    ev.push({ t: 'won' });
    return;
  }
  s.stage = stage;
  if (stage === 'doors') {
    const kinds = shuffle(s, (Object.keys(DOORS) as Door[]).filter((d) => d !== 'camp'));
    const want = s.setup.mode === 'deep' || s.setup.floor > 8 ? 3 : 2;
    s.doors = kinds.slice(0, want);
    // Always a campfire on offer before a boss, and often otherwise.
    if (s.plan[0] === 'boss' || (s.setup.mode === 'deep' && (s.cleared + 1) % DEEP.bossEvery === 0) || luck(s) < 0.4) s.doors[upTo(s, want)] = 'camp';
    s.phase = 'doors';
    return;
  }
  newRoom(s);
  ev.push({ t: 'deal' });
}

/** The room is done: tidy up, then a charm after a tough room or a boss, or straight on. */
function finishRoom(s: State, ev: Happened[]) {
  s.cleared++;
  if (s.wait > 0) s.wait--;
  s.ran = 0;
  ev.push({ t: 'cleared' });
  gain(s, 1 + sum(s, 'gold'), ev);
  heal(s, sum(s, 'rest'), ev);
  if (s.weapon && has(s, 'mend')) s.weapon.uses = Math.min(s.weapon.most, s.weapon.uses + 1);
  const last = s.setup.mode === 'floor' && !s.plan.length;
  // The Deep never runs dry: a fresh deck after every boss.
  if (s.setup.mode === 'deep' && s.stage === 'boss') { s.room = []; s.gone = []; s.deck = makeDeck(s); }
  if (!last && (s.stage === 'tough' || s.stage === 'boss')) offerCharms(s, s.stage === 'boss' ? 1 : 0, ev);
  else onward(s, ev);
}

function offerCharms(s: State, better: number, ev: Happened[], count = 3) {
  const roll = luck(s) + better * 0.25 + (s.setup.floor > 12 || s.cleared > 16 ? 0.1 : 0);
  const rare = roll < 0.6 ? 0 : roll < 0.95 ? 1 : 2;
  const pick = (want: number) => shuffle(s, CHARMS.map((_, i) => i).filter((i) => CHARMS[i].rare <= want && CHARMS[i].rare >= want - 1 && !s.charms.includes(i)));
  let pool = pick(rare);
  if (!pool.length) pool = CHARMS.map((_, i) => i).filter((i) => !s.charms.includes(i));
  s.offer = pool.slice(0, count);
  if (s.offer.length) s.phase = 'charm';
  else onward(s, ev);
}
function giveCharm(s: State, id: number, ev: Happened[]) {
  s.charms.push(id);
  const more = CHARMS[id].does.hearts ?? 0;
  s.most += more;
  s.hearts += more;
  ev.push({ t: 'charm', id });
}
function randomCharm(s: State, rare: number, ev: Happened[]) {
  const pool = CHARMS.map((_, i) => i).filter((i) => CHARMS[i].rare === rare && !s.charms.includes(i));
  if (pool.length) giveCharm(s, pool[upTo(s, pool.length)], ev);
  else gain(s, 15, ev);
}

// ---------------------------------------------------------------- hearts and gold

function gain(s: State, n: number, ev: Happened[]) {
  if (n <= 0) return;
  s.gold += n;
  ev.push({ t: 'gold', n });
}
function heal(s: State, n: number, ev: Happened[]) {
  const got = Math.min(n, s.most - s.hearts);
  if (got <= 0) return;
  s.hearts += got;
  ev.push({ t: 'heal', n: got });
}
/** True if that knocked the hero down. */
function hurt(s: State, n: number, ev: Happened[]): boolean {
  if (n <= 0) return false;
  s.hearts = Math.max(0, s.hearts - n);
  if (s.hearts > 0) return false;
  if (has(s, 'phoenix') && !s.phoenix) {
    s.phoenix = true;
    s.hearts = Math.min(10, s.most);
    ev.push({ t: 'phoenix' });
    return false;
  }
  return true;
}
function knocked(s: State, ev: Happened[]) {
  if (s.wind) {
    s.phase = 'lost';
    ev.push({ t: 'lost' });
  } else {
    s.phase = 'down';
    ev.push({ t: 'down' });
  }
}

// ---------------------------------------------------------------- bopping

function spendBop(s: State) {
  s.swing = false;
  s.sneak = false;
  if (s.sauce > 0) s.sauce--;
  if (s.dance > 0) s.dance--;
  if (s.rage > 0) s.rage--;
  s.bopped = true;
}
function wear(s: State, ev: Happened[]) {
  if (!s.weapon || has(s, 'forever')) return;
  if (--s.weapon.uses > 0) return;
  away(s, card(s, 'weapon', s.weapon.look));
  s.weapon = null;
  ev.push({ t: 'broke' });
}

function bop(s: State, c: Card, ev: Happened[]): boolean {
  const thunder = !!s.weapon && has(s, 'thunder') && luck(s) < 0.2;
  const attack = attackOf(s) * times(s) * (thunder ? 2 : 1);
  if (c.kind === 'boss') {
    if (!s.weapon) no('A boss needs a weapon.');
    c.v = Math.max(0, c.v - attack);
    s.room.unshift(c);
    ev.push({ t: 'boss', card: { ...c }, attack, left: c.v, thunder });
    spendBop(s);
    wear(s, ev);
    if (c.v === 0) {
      s.room.shift();
      s.bosses++;
      s.monsters++;
      s.streak++;
      s.best = Math.max(s.best, s.streak);
      s.room.splice(0).forEach((x) => away(s, x));
      ev.push({ t: 'bossdown' });
      gain(s, 15, ev);
    }
    return false;
  }
  let cost = Math.max(0, c.v - attack);
  const perfect = !!s.weapon && cost === 0;
  let why: '' | 'smoke' | 'cloak' | 'duck' = '';
  if (cost > 0 && !s.soft && has(s, 'softFirst')) { s.soft = true; cost = Math.max(0, cost - 2); }
  if (cost > 0) cost = Math.max(0, cost - sum(s, 'armour'));
  if (cost > 0 && !s.missed && has(s, 'missFirst')) { s.missed = true; cost = 0; why = 'cloak'; }
  if (cost > 0 && s.smoke) { s.smoke = false; cost = 0; why = 'smoke'; }
  if (cost > 0 && HEROES[s.setup.hero].id === 'druid' && luck(s) < DUCK_CHANCE) { cost = 0; why = 'duck'; }
  if (perfect) s.streak++;
  else if (cost > 0 && !s.sneak) s.streak = 0;
  s.best = Math.max(s.best, s.streak);
  s.monsters++;
  s.bops += c.v;
  ev.push({ t: 'bop', card: { ...c }, attack, hurt: cost, why, perfect, thunder });
  if (s.weapon) { spendBop(s); wear(s, ev); }
  gain(s, Math.ceil(c.v / 4) + sum(s, 'bopGold'), ev);
  if (perfect) heal(s, sum(s, 'bite'), ev);
  away(s, c);
  return hurt(s, cost, ev);
}

const strongest = (cards: Card[]) => cards.reduce<Card | null>((m, c) => (c.kind === 'monster' && (!m || c.v > m.v) ? c : m), null);
function sweepDeck(s: State, ev: Happened[]) {
  const worst = strongest([...s.deck, ...s.gone]);
  if (!worst) return;
  s.deck = s.deck.filter((c) => c !== worst);
  s.gone = s.gone.filter((c) => c !== worst);
  ev.push({ t: 'swept', card: { ...worst } });
}
function newWeapon(s: State, v: number, ev: Happened[]) {
  if (s.weapon) away(s, card(s, 'weapon', s.weapon.look));
  const most = WEAPON_USES + sum(s, 'uses');
  s.weapon = { v, uses: most, most, look: v };
  ev.push({ t: 'weapon', v });
}
function sharpen(s: State, n: number) {
  if (!s.weapon) return;
  s.weapon.v += n;
  s.weapon.uses = s.weapon.most;
}

/** Uses a card, from the room or a pocket. True if it knocked the hero down. */
function use(s: State, c: Card, ev: Happened[]): boolean {
  if (c.kind === 'monster' || c.kind === 'boss') return bop(s, c, ev);
  if (c.kind === 'weapon') {
    s.streak = 0;
    newWeapon(s, c.v, ev);
    return false;
  }
  if (c.kind === 'potion') {
    if (s.drunk >= potionsARoom(s)) ev.push({ t: 'poured' });
    else {
      s.drunk++;
      heal(s, c.v + sum(s, 'potion'), ev);
    }
    away(s, c);
    return false;
  }
  ev.push({ t: 'special', id: c.v });
  away(s, c);
  switch (SPECIALS[c.v].id) {
    case 'smoke': s.smoke = true; break;
    case 'swing': s.swing = true; break;
    case 'pie': heal(s, PIE_HEAL, ev); break;
    case 'heart': s.most += HEART_UP; s.hearts += HEART_UP; ev.push({ t: 'heal', n: HEART_UP }); break;
    case 'sauce': s.sauce = SAUCE_BOPS; break;
    case 'broom': {
      const worst = strongest(s.room);
      if (worst) {
        s.room = s.room.filter((x) => x !== worst);
        ev.push({ t: 'swept', card: { ...worst } });
        away(s, worst);
      } else gain(s, 5, ev);
      break;
    }
    case 'coin':
      if (luck(s) < 0.5) heal(s, COIN_HEAL, ev);
      else {
        ev.push({ t: 'hurt', n: COIN_HURT });
        return hurt(s, COIN_HURT, ev);
      }
      break;
    case 'purse': gain(s, PURSE, ev); break;
  }
  return false;
}

// ---------------------------------------------------------------- what can be done now

const inBoss = (s: State) => s.room.some((c) => c.kind === 'boss');
const others = (s: State) => s.room.filter((c) => c.kind !== 'boss').length;
/** At most one card left, and something done here: the way on is open (against a boss: it calls for more monsters). */
export const canGo = (s: State) => s.phase === 'room' && s.touched && others(s) <= 1 && !(s.setup.mode === 'daily' && !s.deck.length && s.room.length > 0);
export const canRun = (s: State) => s.phase === 'room' && !s.touched && !inBoss(s) && s.deck.length + s.gone.length >= ROOM_CARDS && s.ran < (has(s, 'runs') ? 2 : 1);
export function canPower(s: State): boolean {
  const p = HEROES[s.setup.hero].power;
  if (!p || s.phase !== 'room' || s.wait > 0) return false;
  const id = HEROES[s.setup.hero].id;
  if (id === 'knight') return !!s.weapon && !!strongest(s.room);
  if (id === 'viking') return s.hearts > RAGE_COST && !!s.weapon;
  if (id === 'druid') return !!strongest(s.room);
  return true;
}
export const canSharpen = (s: State) => s.phase === 'room' && !s.stone && !!s.weapon;
export const choiceOpen = (s: State, c: Choice) => (c.need ?? 0) <= s.gold && (!c.weapon || !!s.weapon);
export interface Good { id: 'pie' | 'weapon' | 'sharpen' | 'charm' | 'sweep'; cost: number; open: boolean; v?: number }
/** The shop's five things. offer[0] is the weapon for sale, offer[1] the charm (-1: none left). */
export function goods(s: State): Good[] {
  const g = (id: Good['id'], base: number, ok: boolean, v?: number): Good => {
    const cost = price(s, base);
    return { id, cost, v, open: ok && s.gold >= cost && !s.bought.includes(GOODS.indexOf(id)) };
  };
  return [g('pie', SHOP.pie, s.hearts < s.most), g('weapon', SHOP.weapon, true, s.offer[0]), g('sharpen', SHOP.sharpen, !!s.weapon), g('charm', SHOP.charm, s.offer[1] >= 0, s.offer[1]),
    g('sweep', SHOP.sweep, !!strongest([...s.deck, ...s.gone]))];
}
const GOODS: Good['id'][] = ['pie', 'weapon', 'sharpen', 'charm', 'sweep'];
export const nap = (s: State) => Math.ceil(s.most * NAP);

/** The strongest monster waiting in the deck, for the campfire and the shop. */
export const worstInDeck = (s: State) => strongest([...s.deck, ...s.gone]);

/** Every move the rules would take now (giving up is always one more). */
export function legal(s: State): string[] {
  switch (s.phase) {
    case 'lucky': case 'chest': case 'down': return ['m1', 'm0', 'x'];
    case 'doors': return s.doors.map((_, i) => `d${i}`);
    case 'charm': return [...s.offer.map((_, i) => `k${i}`), 'x'];
    case 'camp': return ['f0', ...(s.weapon ? ['f1'] : []), ...(worstInDeck(s) ? ['f2'] : [])];
    case 'shop': return [...goods(s).flatMap((g, i) => (g.open ? [`s${i}`] : [])), 'x'];
    case 'mystery': return EVENTS[s.event].choices.flatMap((c, i) => (choiceOpen(s, c) ? [`e${i}`] : []));
    case 'room': return [
      ...s.room.flatMap((c, i) => (c.kind === 'boss' && !s.weapon ? [] : [`c${i}`])),
      ...(s.pocket.length < pockets(s) ? s.room.flatMap((c, i) => (c.kind === 'boss' || c.kind === 'monster' ? [] : [`h${i}`])) : []),
      ...s.pocket.map((_, i) => `p${i}`),
      ...(canGo(s) ? ['n'] : []), ...(canRun(s) ? ['r'] : []), ...(canPower(s) ? ['a'] : []), ...(canSharpen(s) ? ['w1', 'w0'] : []),
    ];
    default: return [];
  }
}

// ---------------------------------------------------------------- a go

export function setupOk(x: unknown): x is Setup {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<Setup>;
  const int = (v: unknown, low: number, high: number) => Number.isInteger(v) && (v as number) >= low && (v as number) <= high;
  if (s.rules !== RULES || !int(s.seed, 0, 0xffffffff) || !int(s.hero, 0, HEROES.length - 1)) return false;
  if (!Array.isArray(s.home) || s.home.length !== HIDEOUT.length || !s.home.every((n, i) => int(n, 0, HIDEOUT[i].most))) return false;
  if (s.mode === 'floor') return int(s.floor, 1, FLOORS.length);
  return (s.mode === 'deep' || (s.mode === 'daily' && s.hero === 0)) && s.floor === 0;
}

/** Rooms with doors after every second one, and doors right before a boss. */
function planOf(floor: number): Stage[] {
  const f = FLOORS[floor - 1];
  const out: Stage[] = [];
  for (let i = 1; i <= f.rooms; i++) {
    out.push('room');
    if (i === f.rooms ? f.boss : floor > 1 && i % 2 === 0) out.push('doors');
  }
  if (f.boss) out.push('boss');
  return out;
}

export function begin(setup: Setup): State {
  const s: State = {
    setup, rng: setup.seed | 0, phase: 'lucky', hearts: 0, most: 0, gold: 0, weapon: null, pocket: [], charms: [], deck: [], gone: [], room: [],
    plan: setup.mode === 'floor' ? planOf(setup.floor) : [], stage: 'room', cleared: 0, touched: false, ran: 0, drunk: 0,
    soft: false, missed: false, bopped: false, streak: 0, best: 0, smoke: false, swing: false, sauce: 0, sneak: false, dance: 0, rage: 0, wait: 0,
    thumps: 0, stone: false, wind: false, phoenix: false, doors: [], offer: [], bought: [], event: 0, monsters: 0, bops: 0, bosses: 0, moves: 0, next: 1,
  };
  s.most = HEARTS + sum(s, 'hearts');
  s.hearts = s.most;
  s.gold = (home(s)[2] ?? 0) * JAR_GOLD;
  s.deck = makeDeck(s);
  if (setup.mode === 'daily') onward(s, []);
  return s;
}

const copyCards = (l: Card[]) => l.map((c) => ({ ...c }));
export const copy = (s: State): State => ({
  ...s, weapon: s.weapon && { ...s.weapon }, pocket: copyCards(s.pocket), charms: s.charms.slice(), deck: copyCards(s.deck), gone: copyCards(s.gone), room: copyCards(s.room),
  plan: s.plan.slice(), doors: s.doors.slice(), offer: s.offer.slice(), bought: s.bought.slice(),
});

function outcome(s: State, o: Outcome, ev: Happened[]): boolean {
  ev.push({ t: 'say', text: o.say });
  if (o.gold) gain(s, o.gold, ev);
  if (o.most) { s.most += o.most; s.hearts += o.most; }
  if (o.smoke) s.smoke = true;
  if (o.sauce) s.sauce = SAUCE_BOPS;
  if (o.sharpen && s.weapon) s.weapon.v += o.sharpen;
  if (o.mend && s.weapon) s.weapon.uses = s.weapon.most;
  let down = false;
  if (o.hearts && o.hearts > 0) heal(s, o.hearts, ev);
  // A mystery never knocks anyone out: it leaves 1 heart.
  else if (o.hearts) { const n = Math.min(-o.hearts, s.hearts - 1); ev.push({ t: 'hurt', n }); down = hurt(s, n, ev); }
  if (o.charm !== undefined) randomCharm(s, o.charm, ev);
  return down;
}

/** Plays one move on this very state. Throws BadMove if the rules don't allow it. */
export function apply(s: State, move: string, ev: Happened[] = []): Happened[] {
  if (s.phase === 'won' || s.phase === 'lost') no('This go is over.');
  if (++s.moves > MAX_MOVES) no('Too many moves.');
  if (move === 'g') {
    s.phase = 'lost';
    ev.push({ t: 'lost' });
    return ev;
  }
  if (!legal(s).includes(move)) no(`Not now: ${move}`);
  const kind = move[0];
  const i = move.length > 1 ? Number(move.slice(1)) : 0;
  switch (s.phase) {
    case 'lucky':
      if (kind === 'm' && i === 1) offerCharms(s, 0, ev);
      else onward(s, ev);
      return ev;
    case 'chest':
      if (kind === 'm' && i === 1) { gain(s, CHEST_GOLD, ev); offerCharms(s, 1, ev); }
      else { if (kind === 'm') gain(s, CHEST_CRUMBS, ev); onward(s, ev); }
      return ev;
    case 'down':
      s.wind = true;
      if (kind === 'm' && i === 1) {
        s.phase = 'room';
        s.hearts = Math.ceil(s.most / 2);
        ev.push({ t: 'heal', n: s.hearts });
        settle(s, ev);
      } else knocked(s, ev);
      return ev;
    case 'charm':
      if (kind === 'k') giveCharm(s, s.offer[i], ev);
      onward(s, ev);
      return ev;
    case 'camp':
      if (i === 0) heal(s, nap(s), ev);
      else if (i === 1) sharpen(s, 2);
      else sweepDeck(s, ev);
      onward(s, ev);
      return ev;
    case 'shop': {
      if (kind === 'x') { onward(s, ev); return ev; }
      const g = goods(s)[i];
      s.gold -= g.cost;
      s.bought.push(i);
      if (g.id === 'pie') heal(s, SHOP.pieHeal, ev);
      else if (g.id === 'weapon') newWeapon(s, s.offer[0], ev);
      else if (g.id === 'sharpen') sharpen(s, 2);
      else if (g.id === 'charm') giveCharm(s, s.offer[1], ev);
      else sweepDeck(s, ev);
      return ev;
    }
    case 'mystery': {
      const c = EVENTS[s.event].choices[i];
      s.gold -= c.need ?? 0;
      const good = c.odds === undefined || luck(s) < c.odds;
      outcome(s, good ? c.then : c.or ?? c.then, ev);
      onward(s, ev);
      return ev;
    }
    case 'doors': {
      const d = s.doors[i];
      if (d === 'tough') { s.stage = 'tough'; newRoom(s); ev.push({ t: 'deal' }); return ev; }
      s.phase = d;
      if (d === 'mystery') s.event = upTo(s, EVENTS.length);
      if (d === 'shop') {
        const f = s.setup.mode === 'floor' ? FLOORS[s.setup.floor - 1] : DEEP;
        const left = shuffle(s, CHARMS.map((_, n) => n).filter((n) => CHARMS[n].rare < 2 && !s.charms.includes(n)));
        s.offer = [f.sharp - upTo(s, 2) + (s.setup.mode === 'deep' ? Math.floor(s.cleared / 8) : 0), left[0] ?? -1];
        s.bought = [];
      }
      return ev;
    }
    default: break;
  }
  // In a room.
  let down = false;
  switch (kind) {
    case 'c': {
      const [c] = s.room.splice(i, 1);
      s.touched = true;
      down = use(s, c, ev);
      break;
    }
    case 'h': {
      s.pocket.push(...s.room.splice(i, 1));
      s.touched = true;
      break;
    }
    case 'p': {
      const [c] = s.pocket.splice(i, 1);
      down = use(s, c, ev);
      break;
    }
    case 'w':
      s.stone = true;
      if (i === 1) sharpen(s, 2);
      break;
    case 'a': {
      const h = HEROES[s.setup.hero];
      s.wait = h.power?.wait ?? 0;
      ev.push({ t: 'power' });
      if (h.id === 'rogue') s.sneak = true;
      else if (h.id === 'dancer') { s.dance = 2; heal(s, DANCE_HEAL, ev); }
      else if (h.id === 'viking') { s.rage = 2; s.hearts -= RAGE_COST; ev.push({ t: 'hurt', n: RAGE_COST }); }
      else {
        const worst = strongest(s.room);
        if (!worst) break;
        s.touched = true;
        if (h.id === 'druid') {
          s.room[s.room.indexOf(worst)] = card(s, 'potion', Math.min(8, worst.v));
          away(s, worst);
          ev.push({ t: 'swept', card: { ...worst } });
        } else {
          worst.v -= s.weapon!.v;
          if (worst.v <= 0) {
            s.room = s.room.filter((x) => x !== worst);
            s.monsters++;
            away(s, worst);
            ev.push({ t: 'swept', card: { ...worst } });
          }
        }
      }
      break;
    }
    case 'r': {
      s.ran++;
      s.deck.push(...s.room.splice(0));
      s.deck.forEach((c) => { if (c.kind === 'monster') c.v = c.base ?? c.v; });
      if (HEROES[s.setup.hero].id === 'scoundrel') gain(s, RUN_GOLD, ev);
      ev.push({ t: 'ran' });
      newRoom(s);
      ev.push({ t: 'deal' });
      return ev;
    }
    case 'n':
      if (inBoss(s)) {
        const cost = thump(s);
        s.thumps++;
        ev.push({ t: 'thump', hurt: cost });
        s.drunk = 0;
        s.soft = s.missed = s.bopped = false;
        if (s.wait > 0) s.wait--;
        fill(s, ROOM_CARDS);
        ev.push({ t: 'deal' });
        if (hurt(s, cost, ev)) knocked(s, ev);
      } else finishRoom(s, ev);
      return ev;
  }
  if (down) knocked(s, ev);
  else settle(s, ev);
  return ev;
}

/** After a card: an empty room is done by itself. A boss with nobody left beside it waits for the pupil to go on, or to hit it. */
function settle(s: State, ev: Happened[]) {
  if (s.phase === 'room' && !s.room.length) finishRoom(s, ev);
}

/** Plays one move on a copy. */
export function play(s: State, move: string): { state: State; happened: Happened[] } {
  const next = copy(s);
  return { happened: apply(next, move), state: next };
}

/** Plays a whole go through again. Null: some move wasn't allowed, or it's from older rules. */
export function replay(setup: Setup, moves: readonly string[]): State | null {
  if (!setupOk(setup) || moves.length > MAX_MOVES) return null;
  const s = begin(setup);
  try {
    for (const m of moves) apply(s, m);
  } catch (e) {
    if (e instanceof BadMove) return null;
    throw e;
  }
  return s;
}

// ---------------------------------------------------------------- how it went

/** Stars for a floor, as bits: 1 cleared, 2 with half your hearts, 4 with a streak of STAR_STREAK. */
export const starsOf = (s: State): number =>
  s.setup.mode !== 'floor' || s.phase !== 'won' ? 0 : 1 | (s.hearts >= s.most * STAR_HEARTS ? 2 : 0) | (s.best >= STAR_STREAK ? 4 : 0);
/** The daily deck's score: the strength of everything bopped, gold, and a bonus for getting out. */
export const scoreOf = (s: State): number => s.bops + s.gold + (s.phase === 'won' ? 50 + 5 * s.hearts : 0);
/** Coins to take home: all the gold, or half after a knock-out. */
export const lootOf = (s: State): number => (s.phase === 'won' ? s.gold + 5 : s.setup.mode === 'deep' ? s.gold : Math.floor(s.gold / 2));
export const bossOf = (s: State) => (s.setup.mode === 'floor' ? dungeonOf(s.setup.floor) : dungeonOf((s.bosses % 6) * 4 + 1));
/** The day's deck, the same for everyone: from the NZ date. */
export const dailySeed = (date: string): number => {
  let h = 2166136261;
  for (const c of `scoundrel ${date}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
