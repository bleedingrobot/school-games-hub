/**
 * The Jeweller's Bench (docs/DIAMOND-JEWELLER-PLAN.md, James 17 Dec 2026): every gem a pupil brings up also drops one into
 * their Gem Pouch (`lifetime.pouch`, kept for good). At the bench they make 16 pieces of jewellery from pouch gems plus
 * coins; each piece gets a Polish! round of 3 ladder questions (a sparkle for each right answer, 0 to 3 ✨). Made pieces
 * live in the Jewel Case (`lifetime.jewels`, kept for good) and one can be worn by Nugget (`jewelWorn`).
 *
 * Pure rules only: the server (server.ts) runs them before saving, and the screens read the same ones. Nobody loses a
 * piece because of maths: a wrong answer only means fewer sparkles, and a re-polish can only add sparkles.
 */
import type { Question } from '../maths/skillPack';
import { GEM_IDS, RARE_IDS, type GemId, type RareId } from './config';
import { bookKinds } from './caverns';
import { museumSkeletons } from './fossils';
import type { Player } from './progress';

/** Gems in the pouch, by gem id (the 10 gems including the Heart Diamond, and the rare gems). */
export type Pouch = Partial<Record<GemId, number>>;

/** A made piece in the Jewel Case. */
export interface Jewel {
  /** 0 to 3, the best Polish! so far. */
  sparkles: number;
  /** New Zealand date it was made. */
  date: string;
  /** Polish! rounds started (the first one is free). Missing: none yet. */
  polishes?: number;
}
export type JewelCase = Partial<Record<string, Jewel>>;

/** What else a piece needs besides gems and coins (from the other digs, checked but never spent). */
export interface PieceNeeds {
  /** Kinds of monster in the Monster Book. */
  monsters?: number;
  /** Whole skeletons in the Fossil Museum. */
  skeletons?: number;
  /** Kinds in the Star Chart (the Asteroid Mine). */
  starKinds?: number;
}

export interface Piece {
  id: string;
  name: string;
  /** Gems taken from the pouch. */
  gems: Pouch;
  /** Rare gems of any kind taken from the pouch (the commonest kinds first, so the rarest are kept). */
  anyRare?: number;
  coins: number;
  needs?: PieceNeeds;
  /** One line for its Jewel Case card. */
  about: string;
}

/** The top gems, for the Heart Diamond Crown (3 of each). */
const TOP_GEMS: readonly GemId[] = ['ruby', 'fireOpal', 'starSapphire'];
/** The 9 everyday gems (not the Heart Diamond), for the Rainbow Necklace (2 of each). */
const NINE_GEMS: readonly GemId[] = GEM_IDS.filter((g) => g !== 'heartDiamond');

/** The 16 pieces, in bench order (docs/DIAMOND-JEWELLER-PLAN.md table; costs from the plan, to tune with the simulator). */
export const PIECES: readonly Piece[] = [
  { id: 'quartz-ring', name: 'Quartz Ring', gems: { quartz: 5 }, coins: 20, about: 'A clear little ring, bright as a raindrop.' },
  { id: 'jade-bangle', name: 'Jade Bangle', gems: { jade: 5 }, coins: 30, about: 'A smooth green bangle, cool to touch.' },
  { id: 'amethyst-earrings', name: 'Amethyst Earrings', gems: { amethyst: 4, quartz: 4 }, coins: 40, about: 'Purple drops that swing and sparkle.' },
  { id: 'topaz-brooch', name: 'Topaz Brooch', gems: { topaz: 4 }, coins: 60, about: 'A golden flower to pin on a jacket.' },
  { id: 'emerald-pendant', name: 'Emerald Pendant', gems: { emerald: 4, jade: 4 }, coins: 80, about: 'A deep green gem on a fine chain.' },
  { id: 'sapphire-bracelet', name: 'Sapphire Bracelet', gems: { sapphire: 4 }, coins: 100, about: 'A row of blue sapphires, like a little river.' },
  { id: 'ruby-ring', name: 'Ruby Ring', gems: { ruby: 3, amethyst: 3 }, coins: 140, about: 'A red ruby with purple stones round it.' },
  { id: 'fire-opal-hairpin', name: 'Fire Opal Hairpin', gems: { fireOpal: 3 }, coins: 180, about: 'Flickers orange and red, like a tiny fire.' },
  { id: 'star-sapphire-medal', name: 'Star Sapphire Medal', gems: { starSapphire: 3, topaz: 3 }, coins: 220, about: 'A medal with a star shining inside the stone.' },
  { id: 'rainbow-necklace', name: 'Rainbow Necklace', gems: Object.fromEntries(NINE_GEMS.map((g) => [g, 2])), coins: 300, about: 'Two of every gem, all the colours of the mine.' },
  { id: 'pounamu-toki', name: 'Pounamu Toki', gems: { jade: 10, emerald: 3 }, coins: 200, about: 'A greenstone adze pendant, a taonga to treasure.' },
  { id: 'monster-charm', name: 'Monster Charm', gems: { sapphire: 3 }, coins: 250, needs: { monsters: 10 }, about: 'A charm for a monster tamer. Needs 10 monsters in your Monster Book.' },
  { id: 'amber-fossil-locket', name: 'Amber Fossil Locket', gems: { fireOpal: 3 }, coins: 250, needs: { skeletons: 1 }, about: 'A locket with a tiny fossil in amber. Needs a whole skeleton in your Fossil Museum.' },
  { id: 'meteorite-cufflinks', name: 'Meteorite Cufflinks', gems: { starSapphire: 3 }, coins: 300, needs: { starKinds: 4 }, about: 'Made from a fallen star. Needs 4 kinds in your Star Chart.' },
  { id: 'rare-gem-tiara', name: 'Rare Gem Tiara', gems: {}, anyRare: 3, coins: 400, about: 'A tiara set with three rare gems.' },
  { id: 'heart-diamond-crown', name: 'Heart Diamond Crown', gems: { heartDiamond: 1, ...Object.fromEntries(TOP_GEMS.map((g) => [g, 3])) }, coins: 600, about: 'The Heart Diamond, set in a crown fit for a queen or king.' },
];
export const PIECE_IDS: readonly string[] = PIECES.map((p) => p.id);
export const pieceOf = (id: string): Piece | undefined => PIECES.find((p) => p.id === id);
export const HEART_CROWN = 'heart-diamond-crown';

/** Most sparkles a piece can have, and the Polish! questions in a round (one sparkle each). */
export const MAX_SPARKLES = 3;
export const POLISH_QUESTIONS = 3;
/** A re-polish costs this many coins (the first polish of a piece is free). */
export const POLISH_COST = 10;
/** Jewel Case trophy steps: pieces made for bronze, silver and gold. */
export const JEWEL_CUP_STEPS = [4, 10, 16] as const;
/** Wearing a piece with every sparkle adds this share to the coins from gems (James's plan: a small perk). */
export const JEWEL_PERK_SHARE = 0.05;

// ---- The Gem Pouch ----

/** The pouch after banking a level's gems (every gem kind brought up, rare gems and the Heart Diamond too). */
export function addToPouch(pouch: Pouch | undefined, caught: Partial<Record<GemId, number>>): Pouch {
  const next: Pouch = { ...(pouch ?? {}) };
  for (const id of [...GEM_IDS, ...RARE_IDS] as GemId[]) {
    const n = caught[id] ?? 0;
    if (Number.isInteger(n) && n > 0) next[id] = (next[id] ?? 0) + n;
  }
  return next;
}

export const pouchCount = (pouch: Pouch | undefined, id: GemId) => pouch?.[id] ?? 0;
export const pouchRares = (pouch: Pouch | undefined) => RARE_IDS.reduce((n, id) => n + pouchCount(pouch, id), 0);

/** The rare gems a piece's "any rare gems" would take: the commonest kinds first, so the rarest stay in the pouch. */
export function raresTaken(pouch: Pouch | undefined, n: number): Partial<Record<RareId, number>> {
  const out: Partial<Record<RareId, number>> = {};
  let left = n;
  for (const id of RARE_IDS) {
    if (left <= 0) break;
    const take = Math.min(left, pouchCount(pouch, id));
    if (take > 0) { out[id] = take; left -= take; }
  }
  return out;
}

// ---- The other digs a piece can need ----

/** Kinds in the Star Chart (the Asteroid Mine expansion keeps it in `lifetime.space`). */
export const starChartKinds = (p: Player) => Object.keys(p.lifetime.space ?? {}).length;

/** How far a pupil has got with each extra need, for the bench's lines. */
export function needsHave(p: Player): Required<PieceNeeds> {
  return { monsters: bookKinds(p.lifetime.monsters ?? {}), skeletons: museumSkeletons(p.lifetime.fossils ?? {}), starKinds: starChartKinds(p) };
}

// ---- Making a piece ----

export type CraftCheck =
  | { ok: true }
  | { ok: false; reason: 'unknown' | 'made' | 'gems' | 'needs' | 'coins'; missing?: Pouch; rareMissing?: number };

/** Can this pupil make this piece now? Gems missing come back as `missing` (and rare gems as `rareMissing`). */
export function canCraft(p: Player, id: string): CraftCheck {
  const piece = pieceOf(id);
  if (!piece) return { ok: false, reason: 'unknown' };
  if (p.lifetime.jewels?.[id]) return { ok: false, reason: 'made' };
  const pouch = p.lifetime.pouch;
  const missing: Pouch = {};
  for (const [g, n] of Object.entries(piece.gems) as [GemId, number][]) {
    if (pouchCount(pouch, g) < n) missing[g] = n - pouchCount(pouch, g);
  }
  const rareMissing = Math.max(0, (piece.anyRare ?? 0) - pouchRares(pouch));
  if (Object.keys(missing).length || rareMissing) return { ok: false, reason: 'gems', missing, ...(rareMissing ? { rareMissing } : {}) };
  const have = needsHave(p);
  const needs = piece.needs ?? {};
  if ((needs.monsters ?? 0) > have.monsters || (needs.skeletons ?? 0) > have.skeletons || (needs.starKinds ?? 0) > have.starKinds) return { ok: false, reason: 'needs' };
  if (p.coins < piece.coins) return { ok: false, reason: 'coins' };
  return { ok: true };
}

/** Make a piece (gems out of the pouch, coins paid, into the Jewel Case with no sparkles yet), or null if it can't be made. */
export function craft(p: Player, id: string, today: string): Player | null {
  if (!canCraft(p, id).ok) return null;
  const piece = pieceOf(id)!;
  const pouch: Pouch = { ...(p.lifetime.pouch ?? {}) };
  for (const [g, n] of Object.entries(piece.gems) as [GemId, number][]) pouch[g] = pouchCount(pouch, g) - n;
  for (const [g, n] of Object.entries(raresTaken(pouch, piece.anyRare ?? 0)) as [RareId, number][]) pouch[g] = pouchCount(pouch, g) - n;
  const jewels: JewelCase = { ...(p.lifetime.jewels ?? {}), [id]: { sparkles: 0, date: today, polishes: 0 } };
  return { ...p, coins: p.coins - piece.coins, lifetime: { ...p.lifetime, pouch, jewels } };
}

// ---- Polish! ----

/** A Polish! round as the server keeps it: the questions (with answers) never leave the server. */
export interface PolishRound {
  piece: string;
  /** This round's own number, for the maths records' once-keys. */
  id: number;
  /** Only on the server (stripped from every reply by `publicPlayer`). */
  questions?: Question[];
  marks: (boolean | null)[];
}

/** What a Polish! round costs now: nothing the first time, then POLISH_COST. Null: it can't be polished (not made, or already 3 ✨). */
export function polishCost(p: Player, id: string): number | null {
  const j = p.lifetime.jewels?.[id];
  if (!j || j.sparkles >= MAX_SPARKLES) return null;
  return (j.polishes ?? 0) === 0 ? 0 : POLISH_COST;
}

/** An open round for this piece with questions still to answer (the pop-up was closed, or the page reloaded). */
export const openRound = (p: Player, id: string): PolishRound | null =>
  p.polish && p.polish.piece === id && p.polish.marks.some((m) => m === null) ? p.polish : null;

/** Start a Polish! round with the server's questions: pays its cost and counts it. Null if it can't be polished or afforded. */
export function startPolish(p: Player, id: string, roundId: number, questions: Question[]): Player | null {
  const cost = polishCost(p, id);
  if (cost === null || cost > p.coins || !questions.length) return null;
  const j = p.lifetime.jewels![id]!;
  const jewels: JewelCase = { ...p.lifetime.jewels, [id]: { ...j, polishes: (j.polishes ?? 0) + 1 } };
  return { ...p, coins: p.coins - cost, polish: { piece: id, id: roundId, questions, marks: questions.map(() => null) }, lifetime: { ...p.lifetime, jewels } };
}

/** Mark one slot of the open round: a right answer adds a sparkle to the round; the piece keeps its best round. */
export function markPolish(p: Player, slot: number, right: boolean): Player | null {
  const round = p.polish;
  if (!round || !Number.isInteger(slot) || slot < 0 || slot >= round.marks.length || round.marks[slot] !== null) return null;
  const marks = round.marks.map((m, i) => (i === slot ? right : m));
  const j = p.lifetime.jewels?.[round.piece];
  if (!j) return null;
  const sparkles = Math.min(MAX_SPARKLES, Math.max(j.sparkles, marks.filter((m) => m === true).length));
  return { ...p, polish: { ...round, marks }, lifetime: { ...p.lifetime, jewels: { ...p.lifetime.jewels, [round.piece]: { ...j, sparkles } } } };
}

/** The player as the browser may see it: an open Polish! round without its questions (they hold the answers). */
export function publicPlayer(p: Player): Player {
  if (!p.polish?.questions) return p;
  const { questions: _hidden, ...round } = p.polish; // eslint-disable-line @typescript-eslint/no-unused-vars
  return { ...p, polish: round };
}

// ---- Wearing a piece ----

/** Put a made piece on Nugget (only one at a time), or take it off (null). Null if the piece isn't theirs. */
export function wearJewel(p: Player, id: string | null): Player | null {
  if (id === null) {
    const next = { ...p };
    delete next.jewelWorn;
    return next;
  }
  if (!p.lifetime.jewels?.[id]) return null;
  return { ...p, jewelWorn: id };
}

/**
 * The worn-jewel perk: a piece with every sparkle (3 ✨) worn by Nugget adds 5% (rounded down) to the coins a go kept from
 * gems. `gemCoins` is those coins after the replay share. Worked out on the server from the save, so a replay is never
 * changed by it: it is added on top when the go is saved (progress.ts `applyResult`).
 */
export function jewelPerkCoins(p: Player, gemCoins: number): number {
  const worn = p.jewelWorn ? p.lifetime.jewels?.[p.jewelWorn] : undefined;
  if (!worn || worn.sparkles < MAX_SPARKLES || !(gemCoins > 0)) return 0;
  return Math.floor(gemCoins * JEWEL_PERK_SHARE);
}

// ---- Counts for achievements ----

export const jewelKinds = (c: JewelCase | undefined) => PIECE_IDS.filter((id) => c?.[id]).length;
export const jewelSparkled = (c: JewelCase | undefined) => PIECE_IDS.filter((id) => (c?.[id]?.sparkles ?? 0) >= MAX_SPARKLES).length;
