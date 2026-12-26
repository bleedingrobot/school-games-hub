/**
 * Mega Mech's rules, with no screen in them. Build a sentence from your cards and the mech does it to the monster: more
 * parts hit harder, joined sentences hit much harder, and a new sentence shape earns a bonus, so playing "who, did what"
 * again and again gets weaker. Every third turn is a Mega Blast (blasts.ts). A state is never changed: each move gives a
 * new one, and the same seed and moves always give the same game.
 */
import { wordSaved, type SaveKind } from '../wordSaves';
import { BLASTS, markBlast, type Answer, type Mark } from './blasts';
import { cardById, CARDS, check, STARTERS, type Card, type Kind, type Shape } from './cards';

export type Weak = 'where' | 'when' | 'how' | 'opener' | 'joined';
export const WEAK_NAME: Record<Weak, string> = {
  where: 'a Where card', when: 'a When card', how: 'a How card', opener: 'sentences that start with When, Where or How', joined: 'joined sentences',
};
export interface Monster {
  id: string;
  name: string;
  line: string;
  hp: number;
  hit: number;
  weak: Weak;
  boss?: true;
}
/** Three cities of four, a boss at the end of each. */
export const CITIES = ['Harbour City', 'Sky Town', 'Moon Base'];
export const MONSTERS: Monster[] = [
  { id: 'crabzilla', name: 'Crabzilla', line: 'It eats jetties for breakfast.', hp: 80, hit: 6, weak: 'where' },
  { id: 'mothballs', name: 'Mothballs', line: 'A moth that eats jerseys. All of them.', hp: 105, hit: 7, weak: 'when' },
  { id: 'gloopy', name: 'Gloopy', line: 'It left slime on the playground.', hp: 120, hit: 7, weak: 'how' },
  { id: 'king-croak', name: 'King Croak', line: 'The biggest frog ever. It sat on the town hall.', hp: 190, hit: 8, weak: 'opener', boss: true },
  { id: 'beakasaurus', name: 'Beakasaurus', line: 'Half chicken, half dinosaur, all noise.', hp: 165, hit: 8, weak: 'when' },
  { id: 'hedgehulk', name: 'Hedgehulk', line: 'Do not give it a hug.', hp: 190, hit: 9, weak: 'joined' },
  { id: 'sky-squid', name: 'Sky Squid', line: 'It thinks planes are toys.', hp: 200, hit: 9, weak: 'where' },
  { id: 'thunder-yeti', name: 'Thunder Yeti', line: 'It stomps, and the whole town jumps.', hp: 290, hit: 10, weak: 'joined', boss: true },
  { id: 'robo-worm', name: 'Robo Worm', line: 'It drills holes in the moon.', hp: 225, hit: 10, weak: 'how' },
  { id: 'cheese-golem', name: 'Cheese Golem', line: 'So the moon IS made of cheese.', hp: 240, hit: 10, weak: 'opener' },
  { id: 'star-muncher', name: 'Star Muncher', line: 'It has eaten six stars today.', hp: 255, hit: 11, weak: 'when' },
  { id: 'galactopus', name: 'Galactopus', line: 'Eight arms. Eight ray guns. One bad mood.', hp: 400, hit: 12, weak: 'joined', boss: true },
];

export type Phase = 'turn' | 'blast' | 'card' | 'won' | 'lost';
export interface Game {
  seed: number;
  battle: number;
  hp: number;
  deck: string[];
  hand: string[];
  /** Cards still to draw. */
  pile: string[];
  foeHp: number;
  foeMax: number;
  turns: number;
  /** Sentence shapes used in this battle. */
  shapes: string[];
  phase: Phase;
  blast: number | null;
  /** Blasts already done, and ones to ask again because they were missed. */
  blasted: number[];
  blastAgain: number[];
  swaps: number;
  offers: string[];
  stats: { sentences: number; best: string; bestHit: number; shapes: string[]; blasts: number };
}
export const MAX_HP = 100;
const HAND = 9;
/** The least of each kind in a hand, so there is always a sentence to make. */
const NEED: [Kind, number][] = [['who', 2], ['did', 2], ['join', 1]];

export const monsterOf = (g: Game): Monster => MONSTERS[g.battle % MONSTERS.length];
export const cityOf = (battle: number) => Math.floor((battle % MONSTERS.length) / 4);
const round = (g: Game) => Math.floor(g.battle / MONSTERS.length);
export const hitOf = (g: Game) => Math.round(monsterOf(g).hit * 1.35 ** round(g));

function chance(g: Game): number {
  g.seed = (g.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(g.seed ^ (g.seed >>> 15), 1 | g.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffled<T>(g: Game, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(chance(g) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Fills the hand: first whatever a sentence needs, then the top of the pile. */
function draw(g: Game) {
  const count = (kind: Kind) => g.hand.filter((id) => cardById(id).kind === kind).length;
  const refill = () => { g.pile = shuffled(g, g.deck.filter((id) => !g.hand.includes(id))); };
  for (const [kind, n] of NEED) {
    while (count(kind) < n) {
      if (!g.pile.some((id) => cardById(id).kind === kind)) refill();
      const at = g.pile.findIndex((id) => cardById(id).kind === kind);
      if (at < 0) break;
      g.hand.push(...g.pile.splice(at, 1));
    }
  }
  while (g.hand.length < Math.min(HAND, g.deck.length)) {
    if (!g.pile.length) refill();
    // Not a hand full of one kind.
    const at = g.pile.findIndex((id) => count(cardById(id).kind) < 3);
    g.hand.push(...g.pile.splice(Math.max(0, at), 1));
  }
}
function startBattle(g: Game) {
  g.foeMax = Math.round(monsterOf(g).hp * 1.5 ** round(g));
  g.foeHp = g.foeMax;
  g.turns = 0;
  g.shapes = [];
  g.hand = [];
  g.pile = shuffled(g, g.deck);
  g.swaps = 2;
  g.offers = [];
  g.phase = 'turn';
  draw(g);
}
export function newGame(seed: number): Game {
  const g: Game = {
    seed, battle: 0, hp: MAX_HP, deck: STARTERS, hand: [], pile: [], foeHp: 0, foeMax: 0, turns: 0, shapes: [], phase: 'turn', blast: null, blasted: [], blastAgain: [], swaps: 2, offers: [],
    stats: { sentences: 0, best: '', bestHit: 0, shapes: [], blasts: 0 },
  };
  startBattle(g);
  return g;
}

export interface Power {
  total: number;
  base: number;
  /** What made it stronger, in words. */
  boosts: string[];
}
export function powerOf(g: Game, cards: Card[], shape: Shape): Power {
  const base = cards.reduce((sum, c) => sum + c.power, 0);
  const boosts: string[] = [];
  let times = 1;
  if (shape.joined) { times += 0.4; boosts.push('Joined sentence'); }
  if (shape.opener) { times += 0.3; boosts.push('Great starter'); }
  if (!g.shapes.includes(shape.shape)) { times += 0.4; boosts.push('New shape'); }
  const { weak } = monsterOf(g);
  if (weak === 'joined' ? shape.joined : weak === 'opener' ? shape.opener : cards.some((c) => c.kind === weak)) { times += 0.5; boosts.push('Weak spot'); }
  return { total: Math.round(base * times), base, boosts };
}

export interface Turn {
  game: Game;
  hit: number;
  boosts: string[];
  hurt: number;
}
function foeGo(g: Game): number {
  if (g.foeHp <= 0) {
    win(g);
    return 0;
  }
  const hurt = Math.min(g.hp, hitOf(g));
  g.hp -= hurt;
  if (g.hp <= 0) g.phase = 'lost';
  return hurt;
}
function win(g: Game) {
  g.hp = Math.min(MAX_HP, g.hp + (monsterOf(g).boss ? 60 : 30));
  if (g.battle === MONSTERS.length - 1) {
    g.phase = 'won';
    return;
  }
  offer(g);
}
function offer(g: Game) {
  const left = CARDS.filter((c) => !g.deck.includes(c.id));
  // Early on the simpler cards, later the wild ones.
  const top = 7 + g.battle * 1.2 + (monsterOf(g).boss ? 5 : 0);
  const near = left.filter((c) => c.power <= top && c.power >= top - 8);
  const picks: Card[] = [];
  for (const c of shuffled(g, near.length >= 3 ? near : left)) if (picks.length < 3 && !picks.some((x) => x.kind === c.kind)) picks.push(c);
  for (const c of shuffled(g, left)) if (picks.length < 3 && !picks.includes(c)) picks.push(c);
  g.offers = picks.map((c) => c.id);
  g.phase = 'card';
}

/** Plays a sentence. The screen has checked it, and it is checked again here. */
export function play(old: Game, ids: readonly string[]): Turn {
  const cards = ids.map(cardById);
  const done = check(cards);
  if (old.phase !== 'turn' || !done.ok || new Set(ids).size !== ids.length || ids.some((id) => !old.hand.includes(id))) throw new Error('Not a sentence from this hand');
  const g = structuredClone(old);
  const power = powerOf(g, cards, done.shape);
  g.foeHp = Math.max(0, g.foeHp - power.total);
  g.shapes.push(done.shape.shape);
  g.hand = g.hand.filter((id) => !ids.includes(id));
  g.turns++;
  g.stats.sentences++;
  if (!g.stats.shapes.includes(done.shape.shape)) g.stats.shapes.push(done.shape.shape);
  if (power.total > g.stats.bestHit) Object.assign(g.stats, { bestHit: power.total, best: ids.join('|') });
  const hurt = foeGo(g);
  if (g.phase === 'turn') {
    draw(g);
    if (g.turns % 3 === 2) nextBlast(g);
  }
  return { game: g, hit: power.total, boosts: power.boosts, hurt };
}

function nextBlast(g: Game) {
  const again = g.blastAgain.find((i) => i !== g.blasted.at(-1));
  if (again !== undefined && g.turns >= 5) {
    g.blastAgain = g.blastAgain.filter((i) => i !== again);
    g.blast = again;
  } else {
    let left = BLASTS.map((_, i) => i).filter((i) => !g.blasted.includes(i));
    if (!left.length) left = BLASTS.map((_, i) => i);
    g.blast = shuffled(g, left)[0];
  }
  g.phase = 'blast';
}
/** A Mega Blast hits hard when the joining word is right, and costs nothing but the blast when it isn't. */
export function fireBlast(old: Game, answer: Answer): { game: Game; mark: Mark; hit: number } {
  if (old.phase !== 'blast' || old.blast === null) return { game: old, mark: 'no', hit: 0 };
  const g = structuredClone(old);
  const mark = markBlast(BLASTS[old.blast], answer);
  const hit = mark === 'no' ? 0 : Math.round((mark === 'strong' ? 0.3 : 0.2) * g.foeMax) + 10;
  g.foeHp = Math.max(0, g.foeHp - hit);
  g.blasted.push(old.blast);
  if (mark === 'no') g.blastAgain.push(old.blast);
  else g.stats.blasts++;
  g.blast = null;
  g.turns++;
  g.phase = 'turn';
  if (g.foeHp <= 0) win(g);
  return { game: g, mark, hit };
}

/** New cards for the whole hand, twice a battle. After that the monster gets a go. */
export function swap(old: Game): Turn {
  const g = structuredClone(old);
  g.hand = [];
  let hurt = 0;
  if (g.swaps > 0) g.swaps--;
  else hurt = foeGo(g);
  if (g.phase === 'turn') draw(g);
  return { game: g, hit: 0, boosts: [], hurt };
}

export function takeCard(old: Game, id: string | null): Game {
  if (old.phase !== 'card' || (id !== null && !old.offers.includes(id))) return old;
  const g = structuredClone(old);
  if (id) g.deck = [...g.deck, id];
  g.battle++;
  startBattle(g);
  return g;
}
/** On from the last boss: the monsters come back bigger. */
export function goOn(old: Game): Game {
  if (old.phase !== 'won') return old;
  const g = structuredClone(old);
  offer(g);
  return g;
}
/** Lost: the same battle again, with every card kept. */
export function retry(old: Game): Game {
  if (old.phase !== 'lost') return old;
  const g = structuredClone(old);
  g.hp = MAX_HP;
  startBattle(g);
  return g;
}

/** A sentence that could be made from this hand, for the hint: a who, an action and one extra. */
export function hintFor(g: Game): string[] {
  const of = (kind: Kind) => g.hand.find((id) => cardById(id).kind === kind);
  const extra = of('where') ?? of('when') ?? of('how');
  return [of('who'), of('did'), extra].filter((x) => x !== undefined);
}

const VERSION = 1;
const key = (me: string) => `sgh-mega-mech-${me}`;
export function readGame(me: string): Game | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key(me)) ?? 'null') as { version: number; game: Game } | null;
    return saved?.version === VERSION ? saved.game : null;
  } catch {
    return null;
  }
}
/** The most this player has ever done, over every game. Sentences and blasts are totals. */
export interface MechBests {
  hit: number;
  monsters: number;
  sentences: number;
  blasts: number;
}
interface Kept {
  bests: MechBests;
  game: { version: number; game: Game } | null;
}
const NO_BESTS: MechBests = { hit: 0, monsters: 0, sentences: 0, blasts: 0 };
const bestsKey = (me: string) => `sgh-mega-mech-bests-${me}`;
const readBests = (me: string): MechBests | null => {
  try {
    return JSON.parse(localStorage.getItem(bestsKey(me)) ?? 'null') as MechBests | null;
  } catch {
    return null;
  }
};
function put(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: the game still plays.
  }
}
const over = (g: Game) => g.phase === 'won' || g.phase === 'lost';
const beaten = (g: Game) => g.battle + (g.phase === 'won' || g.phase === 'card' ? 1 : 0);
const topped = (old: MechBests, g: Game, sentences: number, blasts: number): MechBests => ({
  hit: Math.max(old.hit, g.stats.bestHit),
  monsters: Math.max(old.monsters, beaten(g)),
  sentences: old.sentences + Math.max(0, sentences),
  blasts: old.blasts + Math.max(0, blasts),
});

export function saveGame(me: string, game: Game) {
  const before = readGame(me);
  // A saved game from before bests were kept counts first.
  const old = readBests(me) ?? (before ? topped(NO_BESTS, before, before.stats.sentences, before.stats.blasts) : NO_BESTS);
  // A new game starts its counts again from 0.
  const same = before && before.stats.sentences <= game.stats.sentences && before.battle <= game.battle ? before.stats : { sentences: 0, blasts: 0 };
  put(bestsKey(me), topped(old, game, game.stats.sentences - same.sentences, game.stats.blasts - same.blasts));
  put(key(me), { version: VERSION, game });
  wordSaved('mega-mech', me, over(game) && !(before && over(before)));
}

/** For wordSaves.ts, which keeps a copy with the account. */
export const mechSave: SaveKind<Kept> = {
  read: (me) => {
    const game = readGame(me);
    const bests = readBests(me) ?? (game && topped(NO_BESTS, game, game.stats.sentences, game.stats.blasts));
    return bests && { bests, game: game && { version: VERSION, game } };
  },
  write: (me, stash) => {
    put(bestsKey(me), { ...NO_BESTS, ...stash.bests });
    put(key(me), stash.game ?? null);
  },
  merge: (mine, kept) => {
    const b = { ...NO_BESTS, ...kept.bests };
    const a = mine.bests;
    return {
      bests: { hit: Math.max(a.hit, b.hit), monsters: Math.max(a.monsters, b.monsters), sentences: Math.max(a.sentences, b.sentences), blasts: Math.max(a.blasts, b.blasts) },
      game: mine.game ?? kept.game ?? null,
    };
  },
};
