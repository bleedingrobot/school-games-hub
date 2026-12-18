/**
 * Hearthlight (docs/HEARTH-PLAN.md): the rules, pure functions only. Hearthlight (MIT, github.com/Hearthlight) is a
 * cozy pixel-art adventure for up to 8 heroes on one big screen, phones as controllers. Here the class is dealt into
 * crews of 3 or 4 (James, 18 Dec 2026 NZ: "Crews of 3 or 4"), one hero a crew. One crewmate steers (the Cloudflare
 * room swaps the steering every 3 minutes, shared/classlive/hearthRelay.ts); the others answer maths questions for
 * sparks and send the hero boons with them: heal (or back up), shield, power up, a lantern blast, stardust.
 *
 * The server marks every answer and keeps the sparks; a boon is an event the big screen puts on the hero.
 */
import { DRIVE_MS, MAX_CREWS, type HlSync } from './hearthRelay';

/** Steering swaps this often (minutes, for the words on screens). */
export const DRIVE_MINUTES = Math.round(DRIVE_MS / 60_000);

/** Sparks: one for each right answer, at most this many held. */
export const MAX_SPARKS = 6;
/** A new question this long after the last answer. */
export const ANSWER_GAP_MS = 1_000;
/** Each pupil waits this long between boons. */
export const BOON_COOL_MS = 4_000;
/** A crew's hero takes at most this many boons in BOON_WINDOW_MS (so a crew can't flatten a boss by itself). */
export const BOON_STACK = 4;
export const BOON_WINDOW_MS = 20_000;
/** Crews of about this many. */
export const CREW_SIZE = 4;

export const BOONS = ['heal', 'shield', 'power', 'light', 'dust'] as const;
export type Boon = (typeof BOONS)[number];
export const isBoon = (k: unknown): k is Boon => (BOONS as readonly unknown[]).includes(k);

export const BOON_WORDS: Record<Boon, { name: string; emoji: string; cost: number; how: string }> = {
  heal: { name: 'Heal', emoji: '❤️', cost: 1, how: 'Heals your hero. Knocked out? Back up!' },
  dust: { name: 'Stardust', emoji: '✨', cost: 1, how: 'Five stardust to upgrade your hero\'s gear.' },
  shield: { name: 'Shield', emoji: '🛡️', cost: 2, how: 'A bubble that soaks up hits for 15 seconds.' },
  power: { name: 'Power up', emoji: '⚡', cost: 2, how: 'Stronger hits for 45 seconds, and a burst of speed.' },
  light: { name: 'Lantern blast', emoji: '🏮', cost: 3, how: 'A burst of light round your hero and a big charge for its special move.' },
};

/** Crews: animal names from the cove (Hearthlight's Marigold Cove). */
export const CREW_WORDS = [
  { name: 'Fox Crew', emoji: '🦊' },
  { name: 'Owl Crew', emoji: '🦉' },
  { name: 'Otter Crew', emoji: '🦦' },
  { name: 'Badger Crew', emoji: '🦡' },
  { name: 'Hedgehog Crew', emoji: '🦔' },
  { name: 'Rabbit Crew', emoji: '🐇' },
  { name: 'Deer Crew', emoji: '🦌' },
  { name: 'Heron Crew', emoji: '🪶' },
] as const;

export interface HearthCrew {
  n: number;
  members: string[];
  /** Boons it took (session times), for BOON_STACK. */
  recent: number[];
  boons: number;
}

export interface HearthMine {
  crew: number;
  sparks: number;
  answered: number;
  right: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  lastAt: number;
  boonAt: number;
  boons: number;
}

export interface HearthBoonSent {
  id: number;
  crew: number;
  kind: Boon;
  by: string;
  at: number;
}

export interface HearthGame {
  kind: 'hearth';
  crews: HearthCrew[];
  mine: Record<string, HearthMine>;
  /** The newest boons (the big screen reads them from here as well as from the events). */
  sent: HearthBoonSent[];
  nextBoon: number;
  lastT: number;
}

export type HearthEvent =
  | { type: 'hearth_boon'; t: number; id: number; crew: number; kind: Boon; pupil: string }
  | { type: 'hearth_crews'; t: number };

export function newHearth(): HearthGame {
  return { kind: 'hearth', crews: [], mine: {}, sent: [], nextBoon: 1, lastT: 0 };
}

export function freshHearthMine(crew: number): HearthMine {
  return { crew, sparks: 0, answered: 0, right: 0, wrong: 0, streak: 0, bestStreak: 0, lastAt: -ANSWER_GAP_MS, boonAt: -BOON_COOL_MS, boons: 0 };
}

/** How many crews for this many pupils: about 4 each, 1 to 8. */
export const crewsFor = (players: number): number => Math.max(1, Math.min(MAX_CREWS, Math.ceil(players / CREW_SIZE)));

/** A pupil joins: the smallest crew, or a new crew while every crew is full and there's a seat. */
export function joinHearth(g: HearthGame, who: string): HearthEvent[] {
  if (g.mine[who]) return [];
  let c = g.crews.reduce<HearthCrew | null>((a, x) => (!a || x.members.length < a.members.length ? x : a), null);
  if (!c || (c.members.length >= CREW_SIZE && g.crews.length < MAX_CREWS)) {
    c = { n: g.crews.length, members: [], recent: [], boons: 0 };
    g.crews.push(c);
  }
  c.members.push(who);
  g.mine[who] = freshHearthMine(c.n);
  return [{ type: 'hearth_crews', t: g.lastT }];
}

/** Deal the class into crews at the start, shuffled (`order`: everyone in the room). */
export function dealHearth(g: HearthGame, order: string[], random: () => number): HearthEvent[] {
  const ids = [...order];
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const n = crewsFor(ids.length);
  g.crews = Array.from({ length: n }, (_, k) => ({ n: k, members: [], recent: [], boons: 0 }));
  ids.forEach((id, i) => {
    g.crews[i % n].members.push(id);
    const m = g.mine[id];
    g.mine[id] = m ? { ...m, crew: i % n } : freshHearthMine(i % n);
  });
  return [{ type: 'hearth_crews', t: g.lastT }];
}

export function hearthCanAsk(g: HearthGame, who: string): boolean {
  return !!g.mine[who];
}

export function hearthAnswered(g: HearthGame, who: string, right: boolean, t: number): { ok: true; events: HearthEvent[] } | { ok: false; reason: 'too_soon' | 'not_now' } {
  const m = g.mine[who];
  if (!m) return { ok: false, reason: 'not_now' };
  if (t - m.lastAt < ANSWER_GAP_MS) return { ok: false, reason: 'too_soon' };
  g.lastT = Math.max(g.lastT, t);
  m.lastAt = t;
  m.answered++;
  if (right) {
    m.right++;
    m.streak++;
    m.bestStreak = Math.max(m.bestStreak, m.streak);
    m.sparks = Math.min(MAX_SPARKS, m.sparks + 1);
  } else {
    m.wrong++;
    m.streak = 0;
  }
  return { ok: true, events: [] };
}

export type BoonRefusal = 'unknown' | 'sparks' | 'cool' | 'stack' | 'not_now';

/** A pupil spends sparks on a boon for their crew's hero. */
export function hearthBoon(g: HearthGame, who: string, kind: unknown, t: number): { ok: true; events: HearthEvent[]; sent: HearthBoonSent } | { ok: false; reason: BoonRefusal } {
  const m = g.mine[who];
  if (!m) return { ok: false, reason: 'not_now' };
  if (!isBoon(kind)) return { ok: false, reason: 'unknown' };
  const cost = BOON_WORDS[kind].cost;
  if (m.sparks < cost) return { ok: false, reason: 'sparks' };
  if (t - m.boonAt < BOON_COOL_MS) return { ok: false, reason: 'cool' };
  const crew = g.crews[m.crew];
  if (!crew) return { ok: false, reason: 'not_now' };
  crew.recent = crew.recent.filter((x) => t - x < BOON_WINDOW_MS);
  if (crew.recent.length >= BOON_STACK) return { ok: false, reason: 'stack' };
  g.lastT = Math.max(g.lastT, t);
  m.sparks -= cost;
  m.boonAt = t;
  m.boons++;
  crew.recent.push(t);
  crew.boons++;
  const sent: HearthBoonSent = { id: g.nextBoon++, crew: crew.n, kind, by: who, at: t };
  g.sent = [...g.sent, sent].slice(-20);
  return { ok: true, sent, events: [{ type: 'hearth_boon', t, id: sent.id, crew: crew.n, kind, pupil: who }] };
}

/** What the Cloudflare room needs to relay the crews' pads (shared/classlive/hearthRelay.ts). */
export function hearthSync(state: string, g: HearthGame): HlSync {
  return { live: state === 'live', crews: g.crews.map((c) => ({ n: c.n, name: CREW_WORDS[c.n]?.name ?? `Crew ${c.n + 1}`, members: c.members })) };
}
