/**
 * The Long Parade (docs/BOOSTER-PLAN.md): one army for as long as it lasts. Open a pack, keep one card, meet the next line. A win
 * goes one further; a loss costs one of three hearts. For one pupil, any time; the furthest is on the board.
 */
import { battle, growAfter, joinUp, type Battle, type Line } from './battle';
import { CARDS } from './cards';
import { LINE, PARADE } from './config';
import { cardOf, levelOf, openPack, type Dealt } from './table';

export interface Parade {
  rng: number;
  /** The line to meet next (1 is the first). */
  at: number;
  hearts: number;
  snacks: number;
  line: Line;
  bench: Line;
  teams: number[];
  pack: Dealt[] | null;
  /** Cards still to keep before the next battle. */
  keeps: number;
}
const small = (at: number) => Math.min(4, 1 + Math.floor((at - 1) / 3));
const offer = (p: Parade) => openPack(p, p.teams, small(p.at), PARADE.pack, Math.min(40, Math.max(0, p.at - 8) * 4));

export function newParade(seed: number): Parade {
  const p: Parade = { rng: seed >>> 0, at: 1, hearts: PARADE.hearts, snacks: 0, line: [], bench: [], teams: [0, 1, 2, 3, 4, 5], pack: null, keeps: PARADE.start };
  p.pack = offer(p);
  return p;
}
export function keepParade(p: Parade, n: number): Parade {
  const d = p.pack?.[n];
  if (d === undefined) return p;
  const q: Parade = structuredClone(p);
  joinUp(q.line, q.bench, LINE, cardOf(d), levelOf(d));
  const trick = CARDS[cardOf(d)].trick;
  if (trick?.when === 'pick') q.snacks += (trick.n ?? 1) * levelOf(d);
  q.keeps--;
  q.pack = q.keeps > 0 ? offer(q) : null;
  return q;
}
/** The line waiting at `at`: the same for everyone who gets there, and always a little stronger than the last. */
export function paradeLine(at: number): Line {
  const t = { rng: (at * 7919 + 13) >>> 0 };
  const line: Line = [];
  const many = Math.min(LINE, 2 + Math.floor(at / 2));
  const teams = [at % 6, (at + 1 + (at % 3)) % 6, (at + 4) % 6];
  while (line.length < many) {
    const c = cardOf(openPack(t, teams, small(at), 1)[0]);
    if (line.some((x) => x.c === c)) continue;
    line.push({ c, l: at > 24 ? 3 : at > 11 && line.length < (at - 9) / 2 ? 2 : 1, b: 0, h: 0 });
  }
  const more = Math.max(0, at - 4) * 0.42 + Math.max(0, at - 14) ** 1.6 * 0.35;
  return line.map((x, i) => ({ ...x, b: Math.floor(more + (i % 2) * 0.5), h: Math.floor(more * 1.25 + ((i + 1) % 2) * 0.5) }));
}
/** The battle, and the parade after it (`over` when that was the last heart). */
export function meet(p: Parade): { fight: Battle; foe: Line; seed: number; after: Parade; over: boolean } {
  const foe = paradeLine(p.at);
  const seed = (p.rng ^ (p.at * 2654435761)) >>> 0 || 1;
  const fight = battle(p.line, foe, seed);
  const q: Parade = structuredClone(p);
  growAfter(q.line);
  const won = fight.winner === 0;
  // A draw goes on too: the way is clear.
  if (won || fight.winner === null) q.at++;
  else q.hearts--;
  q.keeps = 1;
  q.pack = offer(q);
  return { fight, foe, seed, after: q, over: q.hearts <= 0 };
}
