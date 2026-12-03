/**
 * The Fossil Dig (docs/DIAMOND-FOSSILS-PLAN.md): 10 fossil beds below the Monster Dig where the claw digs up fossil bones.
 * Every bone is one piece of a skeleton: the Moa has 2 (halves), the Megalodon 12 (twelfths). The Fossil Museum fills
 * each skeleton up to one whole, and the first time a bone goes on, a "Fit the bone" fraction question comes up
 * (James, 4 Dec 2026). The skeletons, the tiers, how often each turns up, how often a bone cracks, the beds' goals, the
 * Museum's sums and the Fit the bone questions all live here.
 */
import { FIRST_BED, FOSSIL_TIERS, LAST_BED, levelSpec, type BedGoal, type FossilTier, type Weight } from './config';
import type { Random } from './random';

export interface Skeleton {
  id: string;
  name: string;
  /** Bones: each is 1/bones of the skeleton. */
  bones: number;
  tier: FossilTier;
  /** The first bed (level) it is found in. */
  from: number;
  /** A New Zealand fossil. */
  nz?: true;
  /** A line for its Museum page. */
  about: string;
}

export const SKELETONS: readonly Skeleton[] = [
  { id: 'moa', name: 'Moa', bones: 2, tier: 'common', from: 21, nz: true, about: 'A giant bird taller than a grown-up. It lived in Aotearoa until about 600 years ago.' },
  { id: 'haast', name: 'Haast’s Eagle', bones: 3, tier: 'common', from: 21, nz: true, about: 'The biggest eagle ever. It hunted moa!' },
  { id: 'kumimanu', name: 'Giant Penguin', bones: 4, tier: 'common', from: 22, nz: true, about: 'Kumimanu, a penguin as tall as a person, found in Otago.' },
  { id: 'triceratops', name: 'Triceratops', bones: 4, tier: 'common', from: 23, about: 'Three horns and a big bony frill.' },
  { id: 'stegosaurus', name: 'Stegosaurus', bones: 5, tier: 'uncommon', from: 24, about: 'Plates on its back and spikes on its tail.' },
  { id: 'sabretooth', name: 'Sabre-tooth Cat', bones: 5, tier: 'uncommon', from: 25, about: 'Two huge front teeth, longer than your hand.' },
  { id: 'mosasaur', name: 'Mosasaur', bones: 6, tier: 'uncommon', from: 25, nz: true, about: 'Taniwhasaurus, a sea reptile found in New Zealand rock.' },
  { id: 'plesiosaur', name: 'Plesiosaur', bones: 6, tier: 'uncommon', from: 26, about: 'A long neck and four flippers for swimming.' },
  { id: 'mammoth', name: 'Woolly Mammoth', bones: 8, tier: 'rare', from: 27, about: 'A hairy elephant from the Ice Age.' },
  { id: 'trex', name: 'T. rex', bones: 8, tier: 'rare', from: 28, about: 'The king of the dinosaurs, with teeth like bananas.' },
  { id: 'brachiosaurus', name: 'Brachiosaurus', bones: 10, tier: 'rare', from: 29, about: 'Taller than a four-storey building.' },
  { id: 'megalodon', name: 'Megalodon', bones: 12, tier: 'super', from: 30, about: 'The biggest shark that ever lived.' },
];
export const SKELETON_IDS: readonly string[] = SKELETONS.map((s) => s.id);
export const skeletonOf = (id: string): Skeleton | undefined => SKELETONS.find((s) => s.id === id);

/** Every bone, as "<skeleton>-<n>" (n from 1). */
export const boneId = (skeleton: string, n: number) => `${skeleton}-${n}`;
export function parseBone(bone: string): { skeleton: Skeleton; n: number } | null {
  const i = bone.lastIndexOf('-');
  const skeleton = skeletonOf(bone.slice(0, i));
  const n = Number(bone.slice(i + 1));
  return skeleton && Number.isInteger(n) && n >= 1 && n <= skeleton.bones ? { skeleton, n } : null;
}
export const ALL_BONES: readonly string[] = SKELETONS.flatMap((s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)));
export const BONE_COUNT = ALL_BONES.length;
/** The Golden Ammonite: the Fossil Dig's shiny, its own Museum showpiece. */
export const AMMONITE = 'ammonite';

export interface FossilTierRule {
  name: string;
  /** Chance a fossil spot is this tier, among the tiers found in the bed (scaled to add up to 1). */
  chance: number;
  /** Chance it cracks on the way up. */
  crack: number;
  weight: Weight;
  /** Coins it pays when brought up. */
  coins: number;
  r: number;
}
export const FOSSIL_RULES: Record<FossilTier, FossilTierRule> = {
  common: { name: 'Common', chance: 0.55, crack: 0.15, weight: 'light', coins: 5, r: 22 },
  uncommon: { name: 'Uncommon', chance: 0.3, crack: 0.3, weight: 'medium', coins: 10, r: 23 },
  rare: { name: 'Rare', chance: 0.13, crack: 0.45, weight: 'medium', coins: 20, r: 24 },
  super: { name: 'Super rare', chance: 0.02, crack: 0.6, weight: 'heavy', coins: 40, r: 26 },
};
/** Chance a fossil spot holds a Golden Ammonite instead. */
export const AMMONITE_CHANCE = 1 / 80;
export const AMMONITE_RULE = { crack: 0.5, weight: 'light' as Weight, coins: 50, r: 22 };
/** Bed 10's deep Megalodon bone: buried at least this deep, and it always cracks twice (like the Heart Diamond). */
export const MEGALODON_DEEP = { minY: 560, r: 28, weight: 'veryHeavy' as Weight, coins: 60 };
export const MEGALODON_CRACKS: readonly [number, number][] = [[0.65, 0.8], [0.25, 0.4]];
/** Home skeletons of a bed are this many times as likely as others of their tier. */
export const HOME_FAVOUR = 2;
/** How deep each tier is buried, at the shallowest. */
export const FOSSIL_MIN_Y: Record<FossilTier, number> = { common: 200, uncommon: 260, rare: 330, super: 420 };

/** A fossil in the ground: one bone of a skeleton, or a Golden Ammonite. */
export interface Fossil {
  /** "<skeleton>-<n>", or AMMONITE. */
  bone: string;
  tier: FossilTier;
  /** Bed 10's deep Megalodon bone (heavier, cracks twice). */
  deep?: true;
  /** A Rare Bone Book find (bone is its id). */
  find?: true;
}

/** The skeletons that can turn up in a bed. */
export const skeletonsIn = (level: number) => SKELETONS.filter((s) => s.from <= level);

/** Each tier's real chance per fossil spot in a bed (only tiers it has, scaled to add up to 1). */
export function fossilTierChances(level: number): Record<FossilTier, number> {
  const here = skeletonsIn(level);
  const out = {} as Record<FossilTier, number>;
  let sum = 0;
  for (const t of FOSSIL_TIERS) {
    out[t] = here.some((s) => s.tier === t) ? FOSSIL_RULES[t].chance : 0;
    sum += out[t];
  }
  for (const t of FOSSIL_TIERS) out[t] /= sum;
  return out;
}

/** Roll one fossil for a spot: a Golden Ammonite now and then, else the rarest tier first, a skeleton of it (home ones likelier), then any of its bones. */
export function rollFossil(rng: Random, level: number, forced?: FossilTier): Fossil {
  if (!forced && rng.fraction() < AMMONITE_CHANCE) return { bone: AMMONITE, tier: 'rare' };
  const chances = fossilTierChances(level);
  const roll = rng.fraction();
  let tier: FossilTier = forced ?? 'common';
  let upTo = 0;
  for (let i = FOSSIL_TIERS.length - 1; i >= 0 && !forced; i--) {
    upTo += chances[FOSSIL_TIERS[i]];
    if (roll < upTo) { tier = FOSSIL_TIERS[i]; break; }
  }
  const home = levelSpec(level).bed?.home ?? [];
  const pool = skeletonsIn(level).filter((s) => s.tier === tier);
  const weights = pool.map((s) => (home.includes(s.id) ? HOME_FAVOUR : 1));
  let pick = rng.fraction() * weights.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < pool.length - 1 && pick >= weights[i]) pick -= weights[i++];
  const s = pool[i];
  return { bone: boneId(s.id, 1 + rng.int(s.bones)), tier };
}

/** The rule for a fossil in the ground. */
export function fossilRule(f: Fossil): { crack: number; weight: Weight; coins: number; r: number } {
  if (f.bone === AMMONITE) return AMMONITE_RULE;
  const find = findOf(f.bone);
  if (find) return find;
  if (f.deep) return { crack: 1, weight: MEGALODON_DEEP.weight, coins: MEGALODON_DEEP.coins, r: MEGALODON_DEEP.r };
  return FOSSIL_RULES[f.tier];
}

/** A fossil brought up in a go. */
export interface Dug {
  bone: string;
}

const tierOfBone = (bone: string): FossilTier | null => (bone === AMMONITE ? 'rare' : parseBone(bone)?.skeleton.tier ?? null);

/** Has a bed's goal been met by these bones? */
export function bedGoalMet(goal: BedGoal, dug: readonly Dug[]): boolean {
  if (goal.megalodon && !dug.some((d) => d.bone.startsWith('megalodon-'))) return false;
  if (dug.length < goal.count) return false;
  if (goal.skeletons && new Set(dug.map((d) => parseBone(d.bone)?.skeleton.id).filter(Boolean)).size < goal.skeletons) return false;
  if (goal.atLeast) {
    const need = FOSSIL_TIERS.indexOf(goal.atLeast);
    if (!dug.some((d) => d.bone !== AMMONITE && FOSSIL_TIERS.indexOf(tierOfBone(d.bone)!) >= need)) return false;
  }
  return true;
}

/** The goal as a pupil reads it. */
export function bedGoalWords(goal: BedGoal): string {
  if (goal.megalodon) return 'Bring up the Megalodon bone';
  let s = `Dig up ${goal.count} fossils`;
  if (goal.skeletons) s += ` from ${goal.skeletons} different skeletons`;
  if (goal.atLeast) s += `, one of them ${FOSSIL_RULES[goal.atLeast].name.toLowerCase()} or rarer`;
  return s;
}

// ---- The Fossil Museum (kept for good) ----

/** A bone in the Museum: how many found, the first date, and its Fit the bone answer (missing: not fitted yet). */
export interface BonePage {
  count: number;
  first: string;
  /** Right (a ⭐) or wrong; missing until the pupil fits it on the skeleton. */
  fit?: boolean;
}
export type Museum = Partial<Record<string, BonePage>>;

export const hasBone = (m: Museum, bone: string) => (m[bone]?.count ?? 0) > 0;
/** Bones of a skeleton found. */
export const bonesOf = (m: Museum, s: Skeleton) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)).filter((b) => hasBone(m, b)).length;
/** Bones of a skeleton already fitted on (the Museum's fraction shows these). */
export const fittedOf = (m: Museum, s: Skeleton) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)).filter((b) => m[b]?.fit !== undefined).length;
export const museumBones = (m: Museum) => ALL_BONES.filter((b) => hasBone(m, b)).length;
export const museumSkeletons = (m: Museum) => SKELETONS.filter((s) => bonesOf(m, s) === s.bones).length;
export const museumHalf = (m: Museum) => SKELETONS.some((s) => 2 * bonesOf(m, s) >= s.bones);
export const museumTotal = (m: Museum) => ALL_BONES.reduce((n, b) => n + (m[b]?.count ?? 0), 0);
/** Bones found but not fitted on yet (they wait in the Museum for their Fit the bone question). */
export const waitingBones = (m: Museum) => ALL_BONES.filter((b) => hasBone(m, b) && m[b]?.fit === undefined);

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** "4/8 = 1/2", or just "3/8" when it's already in its simplest form. */
export function fractionWords(n: number, d: number): string {
  const g = gcd(n, d);
  if (n === d) return `${n}/${d} = 1 whole`;
  return g > 1 && n > 0 ? `${n}/${d} = ${n / g}/${d / g}` : `${n}/${d}`;
}

const PARTS: Record<number, [string, string]> = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'],
  8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'],
};
export const partName = (d: number, plural = true) => PARTS[d]?.[plural ? 1 : 0] ?? `${d}ths`;

// ---- Bone Box swap ----
/** Copies of one bone given up in a swap (a pupil always keeps one). */
export const SWAP_COST = 2;
/** Can this bone be swapped (it has SWAP_COST spare copies)? */
export const canSwap = (m: Museum, bone: string) => (m[bone]?.count ?? 0) > SWAP_COST;
/** Bones a swap can give: missing bones of skeletons the pupil has already started. */
export const swapChoices = (m: Museum) => SKELETONS.filter((s) => bonesOf(m, s) > 0).flatMap((s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1))).filter((b) => !hasBone(m, b));

// ---- Fit the bone (James chose to keep these, 4 Dec 2026) ----

export interface FitQuestion {
  /** What the pupil reads. */
  text: string;
  /** Typed answers are whole numbers; a choice is answered with its number (1 or 2). */
  choices?: [string, string];
  /** The fraction bar to draw: this many parts of `of` shaded (shown as the Help). */
  bar: { have: number; of: number };
  answer: number;
}

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };

/**
 * The Fit the bone question for a bone, by the pupil's school year (null: not known, asked like Years 5-6) and how many
 * bones of its skeleton were already fitted on. The same inputs always give the same question, so the server can mark
 * it without keeping it, and asking again never gives an easier one.
 */
export function fitQuestion(bone: string, year: number | null, fittedBefore: number): FitQuestion | null {
  const parsed = parseBone(bone);
  if (!parsed) return null;
  const { skeleton: s } = parsed;
  const d = s.bones;
  const now = Math.min(d, fittedBefore + 1);
  const bar = { have: now, of: d };
  const name = s.name.startsWith('T.') ? 'the T. rex' : `the ${s.name}`;
  if (year !== null && year <= 4) {
    return { text: `This bone is 1/${d} of ${name}. You had ${fittedBefore}/${d}. How many ${partName(d)} of ${name} do you have now?`, bar, answer: now };
  }
  const g = gcd(now, d);
  if (year !== null && year >= 7) {
    // Compare with another skeleton's fraction (never the same size).
    const others = SKELETONS.filter((o) => o.id !== s.id);
    const o = others[hash(bone) % others.length];
    let n = 1 + (hash(bone + '!') % (o.bones - 1));
    if (n * d === now * o.bones) n = n === 1 ? 2 : n - 1;
    const mine = `${now}/${d} of ${name}`;
    const theirs = `${n}/${o.bones} of the ${o.name}`;
    const first = hash(bone) % 2 === 0;
    const choices: [string, string] = first ? [mine, theirs] : [theirs, mine];
    const mineBigger = now * o.bones > n * d;
    return { text: `You now have ${now}/${d} of ${name}. Which is more of a skeleton?`, choices, bar, answer: mineBigger === first ? 1 : 2 };
  }
  if (g > 1 && now < d) {
    return { text: `You now have ${now}/${d} of ${name}. ${now}/${d} is the same as ?/${d / g}. What number is missing?`, bar, answer: now / g };
  }
  return { text: `${fittedBefore}/${d} + 1/${d} = ?/${d}. What number is missing?`, bar, answer: now };
}

/** Is this bed the last one (the Megalodon)? */
export const isLastBed = (level: number) => level === LAST_BED;

// ---- The Rare Bone Book (docs/DIAMOND-RARE-BONES-PLAN.md, James 4 Dec 2026) ----

export type FindTier = 'uncommon' | 'rare' | 'epic' | 'legendary';
export const FIND_TIERS: readonly FindTier[] = ['uncommon', 'rare', 'epic', 'legendary'];
export const FIND_TIER_NAMES: Record<FindTier, string> = { uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };

/** A rare find: a one-off specimen (not a skeleton bone), at most one a go, kept in the Rare Bone Book. */
export interface RareFind {
  id: string;
  name: string;
  tier: FindTier;
  /** Its real chance on a go (in a bed it can turn up in). */
  chance: number;
  /** "1 in about N" goes. */
  oneIn: number;
  coins: number;
  crack: number;
  weight: Weight;
  r: number;
  /** Buried at least this deep. */
  minY: number;
  /** The first bed (level) it can turn up in. */
  from: number;
  /** Its fun fact, on its page. */
  about: string;
}

export const RARE_FINDS: readonly RareFind[] = [
  { id: 'moaEgg', name: 'Moa Egg', tier: 'uncommon', chance: 0.08, oneIn: 12, coins: 20, crack: 0.3, weight: 'medium', r: 22, minY: 480, from: 21, about: 'A moa egg was as big as a rugby ball.' },
  { id: 'footprint', name: 'Dino Footprint', tier: 'uncommon', chance: 0.06, oneIn: 17, coins: 25, crack: 0.3, weight: 'medium', r: 24, minY: 480, from: 21, about: 'A footprint in stone, from a dinosaur walking in mud.' },
  { id: 'trilobite', name: 'Trilobite', tier: 'rare', chance: 0.04, oneIn: 25, coins: 35, crack: 0.35, weight: 'light', r: 22, minY: 500, from: 21, about: 'A sea bug older than the dinosaurs, with 3 parts to its body.' },
  { id: 'amberMosquito', name: 'Amber Mosquito', tier: 'rare', chance: 0.03, oneIn: 33, coins: 50, crack: 0.35, weight: 'light', r: 21, minY: 500, from: 21, about: 'A tiny insect stuck in tree sap for millions of years.' },
  { id: 'raptorClaw', name: 'Raptor Claw', tier: 'epic', chance: 0.02, oneIn: 50, coins: 75, crack: 0.4, weight: 'medium', r: 22, minY: 530, from: 25, about: 'A curved killing claw, as long as your finger.' },
  { id: 'pteroSkull', name: 'Pterosaur Skull', tier: 'epic', chance: 0.015, oneIn: 67, coins: 120, crack: 0.4, weight: 'heavy', r: 25, minY: 530, from: 25, about: 'From a flying reptile with a head bigger than its body.' },
  { id: 'crystalFern', name: 'Crystal Fern', tier: 'epic', chance: 0.01, oneIn: 100, coins: 150, crack: 0.45, weight: 'medium', r: 23, minY: 530, from: 25, about: 'A fern leaf turned to sparkling crystal.' },
  { id: 'lilyWhite', name: 'Lily White Bone', tier: 'legendary', chance: 0.005, oneIn: 200, coins: 250, crack: 0.45, weight: 'heavy', r: 25, minY: 560, from: 28, about: 'A bone so pure white it glows in the dark of the dig. Only the luckiest diggers ever see one.' },
];
export const FIND_IDS: readonly string[] = RARE_FINDS.map((f) => f.id);
export const findOf = (id: string): RareFind | undefined => RARE_FINDS.find((f) => f.id === id);
export const isFind = (bone: string) => FIND_IDS.includes(bone);
/** The legendary find. */
export const LILY_WHITE = 'lilyWhite';
/** Rare Bone Book trophy: kinds found for bronze, silver and gold. */
export const FIND_CUP_STEPS = [3, 6, 8] as const;

/** Which rare find (if any) a go turns up, from one roll: each find's chance is its real chance, and a find too deep for this bed means none. */
export function rareFindFor(roll: number, level: number): RareFind | null {
  let upTo = 0;
  for (let i = RARE_FINDS.length - 1; i >= 0; i--) {
    upTo += RARE_FINDS[i].chance;
    if (roll < upTo) return RARE_FINDS[i].from <= level ? RARE_FINDS[i] : null;
  }
  return null;
}

/** A find's page in the Rare Bone Book (kept for good). */
export interface FindPage {
  count: number;
  first: string;
}
export type FindBook = Partial<Record<string, FindPage>>;
export const findKinds = (b: FindBook) => FIND_IDS.filter((id) => (b[id]?.count ?? 0) > 0).length;

/** Bed goes dug in a bed level (bedGoes[i] is level FIRST_BED + i). */
export const goesFrom = (bedGoes: readonly number[] | undefined, from: number) =>
  (bedGoes ?? []).reduce((n, g, i) => (FIRST_BED + i >= from ? n + g : n), 0);
/** How many of a find a pupil would expect by now, from their bed goes. */
export const expectedFinds = (f: RareFind, bedGoes: readonly number[] | undefined) => f.chance * goesFrom(bedGoes, f.from);
/** "8% = 8/100 ≈ 1 in 12 goes". */
export function chanceWords(f: RareFind): string {
  const pct = f.chance * 100;
  const frac = Number.isInteger(pct) ? `${pct}/100` : `${pct * 10}/1000`;
  return `${pct}% = ${frac} ≈ 1 in ${f.oneIn} goes`;
}
/** A find's tier as a fossil tier (for the ground's glow). */
export const FIND_AS_FOSSIL: Record<FindTier, FossilTier> = { uncommon: 'uncommon', rare: 'rare', epic: 'super', legendary: 'super' };
