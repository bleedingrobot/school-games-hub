/**
 * Dig Pets (docs/DIAMOND-PET-PLAN.md): once a pupil has passed level 5 a Pet Egg appears, and they hatch one of four
 * New Zealand pets that rides on the claw. The pet grows from pet XP (goes and the daily Treat Time) through 5 levels,
 * and each level adds a small power. Every number and rule about pets lives here, so the engine, the server, the screens
 * and How to play all read the same ones.
 *
 * Powers never skip a maths question and never make digging harder. They are worked out once, in `levelStart`, from the
 * pet saved then (`Player.goPerks`), so the browser and the server's replay agree. A pupil with no pet plays exactly as
 * before.
 */
import { gemOf, isRare } from './config';
import { monsterCoins } from './caverns';
import { fossilRule } from './fossils';
import { SHOOTING_STAR, spaceRule } from './space';
import type { Thing } from './field';
import type { Player } from './progress';

export type PetKind = 'kiwi' | 'tuatara' | 'weta' | 'penguin';

export interface PetInfo {
  id: PetKind;
  name: string;
  /** One line for the hatch picker and the Pet page. */
  about: string;
  /** The drawn stand-in's colours until the paintings come: body, then a second colour. */
  colours: [string, string];
}

export const PETS: readonly PetInfo[] = [
  { id: 'kiwi', name: 'Kiwi', about: 'A brown kiwi with a long beak, great at sniffing out treasure in the dark.', colours: ['#8a5a32', '#e0b070'] },
  { id: 'tuatara', name: 'Tuatara', about: 'A spiky tuatara. Tuatara have lived in Aotearoa since the time of the dinosaurs.', colours: ['#6f8a4a', '#c9d98a'] },
  { id: 'weta', name: 'Wētā', about: 'A giant wētā, one of the heaviest insects in the world.', colours: ['#7a3d22', '#d99a5a'] },
  { id: 'penguin', name: 'Little Blue Penguin', about: 'A kororā, the smallest penguin in the world. It swims and digs burrows.', colours: ['#3f6fa8', '#f4f4f4'] },
];
export const PET_IDS: readonly PetKind[] = PETS.map((p) => p.id);
export const isPetKind = (v: unknown): v is PetKind => typeof v === 'string' && (PET_IDS as readonly string[]).includes(v);
export const petOf = (id: PetKind): PetInfo => PETS.find((p) => p.id === id)!;

/** Pet XP needed for each level (index 0 is level 1): about 2, 4, 8 and 14 school days of play and treats. */
export const PET_LEVEL_XP = [0, 100, 250, 500, 900] as const;
export const MAX_PET_LEVEL = PET_LEVEL_XP.length;
/** Pet XP from a go: a passed go, and any other go. */
export const GO_XP = { passed: 10, other: 3 } as const;
/** The most pet XP goes can give in one New Zealand day (replaying over and over doesn't help). */
export const DAILY_GO_XP = 60;
/** Treat Time, once a New Zealand day: this many questions from the pupil's own ladder. */
export const TREAT_QUESTIONS = 5;
/** Pet XP for each Treat Time answer. */
export const TREAT_XP = { right: 10, wrong: 2 } as const;
/** The first egg appears once this level has been passed (in any season). */
export const EGG_LEVEL = 5;
/** A second egg appears once a pet reaches this level. */
export const SECOND_EGG_AT = 5;
export const MAX_PETS = 2;
/** Sniff: buried things glow this long at the start of a go. */
export const SNIFF_SECONDS = 3;
/** Dig Buddy: extra seconds each go (pet level 3 and up). */
export const DIG_BUDDY_SECONDS = 3;
/** Lucky Paw: extra coins on gems, in percent (pet level 5). */
export const LUCKY_PAW_PERCENT = 10;
/** Days without play before the pet naps (no penalty: it just looks sleepy). */
export const NAP_DAYS = 3;

/** One hatched pet, kept for good (`Player.lifetime.pets`). */
export interface PetPage {
  xp: number;
  /** New Zealand date it hatched. */
  hatched: string;
}
export type PetBook = Partial<Record<PetKind, PetPage>>;

/** A pet's level (1 to 5) from its XP. */
export function petLevel(xp: number): number {
  let level = 1;
  for (let i = 1; i < PET_LEVEL_XP.length; i++) if (xp >= PET_LEVEL_XP[i]) level = i + 1;
  return level;
}

/** XP still to go to the next level (null at the top level). */
export const xpToNext = (xp: number): number | null => {
  const level = petLevel(xp);
  return level >= MAX_PET_LEVEL ? null : PET_LEVEL_XP[level] - xp;
};

export interface PetPowers {
  /** Buried things that glow at the start of a go. */
  sniff: number;
  /** Sniff also shows the rare gem, special monster or rare find, if one is buried. */
  rareSniff: boolean;
  extraSeconds: number;
  /** Extra coins on gems, in percent. */
  gemBonusPercent: number;
  golden: boolean;
}

/** The powers of a pet at `level` (0: no pet, no powers). */
export function petPowers(level: number): PetPowers {
  return {
    sniff: level >= 2 ? 2 : level >= 1 ? 1 : 0,
    rareSniff: level >= 4,
    extraSeconds: level >= 3 ? DIG_BUDDY_SECONDS : 0,
    gemBonusPercent: level >= 5 ? LUCKY_PAW_PERCENT : 0,
    golden: level >= 5,
  };
}

/** Each power, for How to play and the Pet page. */
export const POWER_LINES: readonly { level: number; name: string; text: string }[] = [
  { level: 1, name: 'Sniff', text: `At the start of a go, one buried treasure glows for ${SNIFF_SECONDS} seconds.` },
  { level: 2, name: 'Big Sniff', text: 'Sniff shows 2 treasures.' },
  { level: 3, name: 'Dig Buddy', text: `${DIG_BUDDY_SECONDS} more seconds every go.` },
  { level: 4, name: 'Rare Nose', text: 'Sniff also shows the rare gem, rare monster or rare find, if one is buried.' },
  { level: 5, name: 'Lucky Paw', text: `${LUCKY_PAW_PERCENT}% more coins on gems, and a golden look.` },
];

/** The pet that rides on the claw: the chosen one if it has hatched, else the first hatched. Null: no pet yet. */
export function activePet(p: Player): { kind: PetKind; page: PetPage; level: number } | null {
  const pets = p.lifetime.pets ?? {};
  const kind = p.petActive && pets[p.petActive] ? p.petActive : PET_IDS.find((k) => pets[k]);
  if (!kind) return null;
  const page = pets[kind]!;
  return { kind, page, level: petLevel(page.xp) };
}

/** Hatched pets, in hatch-picker order. */
export const petsOf = (p: Player): PetKind[] => PET_IDS.filter((k) => p.lifetime.pets?.[k]);

/** The best level of any hatched pet (0: none). */
export const bestPetLevel = (p: Player): number => Math.max(0, ...petsOf(p).map((k) => petLevel(p.lifetime.pets![k]!.xp)));

/** Eggs earned so far: the first for passing level 5, a second once a pet reaches level 5. */
export function eggsEarned(p: Player): number {
  if (Math.max(p.lifetime.bestLevel, p.deepest) < EGG_LEVEL) return 0;
  return bestPetLevel(p) >= SECOND_EGG_AT ? 2 : 1;
}

/** Eggs waiting to hatch. */
export const eggsWaiting = (p: Player): number => Math.max(0, Math.min(MAX_PETS, eggsEarned(p)) - petsOf(p).length);

/** Hatch a pet from a waiting egg; it rides on the claw from now on. Null if there's no egg or it's hatched already. */
export function hatchPet(p: Player, kind: PetKind, today: string): Player | null {
  if (!isPetKind(kind) || eggsWaiting(p) < 1 || p.lifetime.pets?.[kind]) return null;
  return { ...p, petActive: kind, lifetime: { ...p.lifetime, pets: { ...(p.lifetime.pets ?? {}), [kind]: { xp: 0, hatched: today } } } };
}

/** Choose which hatched pet rides on the claw. Null if that pet hasn't hatched. */
export function pickPet(p: Player, kind: PetKind): Player | null {
  if (!isPetKind(kind) || !p.lifetime.pets?.[kind]) return null;
  return { ...p, petActive: kind };
}

/** Give the riding pet some XP. */
function giveXp(p: Player, kind: PetKind, xp: number): Player {
  const page = p.lifetime.pets![kind]!;
  return { ...p, lifetime: { ...p.lifetime, pets: { ...p.lifetime.pets, [kind]: { ...page, xp: page.xp + xp } } } };
}

/** Pet XP from a go: 10 for a pass, 3 otherwise, at most DAILY_GO_XP a day. No pet: the player unchanged. */
export function goXp(p: Player, passed: boolean, today: string): { player: Player; xp: number } {
  const pet = activePet(p);
  if (!pet) return { player: p, xp: 0 };
  const used = p.petXpDay?.date === today ? p.petXpDay.xp : 0;
  const xp = Math.max(0, Math.min(passed ? GO_XP.passed : GO_XP.other, DAILY_GO_XP - used));
  const next = { ...giveXp(p, pet.kind, xp), petXpDay: { date: today, xp: used + xp } };
  return { player: next, xp };
}

/** Can Treat Time start today (a pet to feed, and not done yet today)? */
export const treatOpen = (p: Player, today: string): boolean => activePet(p) !== null && p.treatDate !== today;

/** Treat Time has started: once today, counted for the Treat Time achievement, its questions kept under `seed`. */
export function startTreat(p: Player, today: string, seed: number): Player {
  return { ...p, treatDate: today, treatSeed: seed, lifetime: { ...p.lifetime, treatDays: (p.lifetime.treatDays ?? 0) + 1 } };
}

/** One Treat Time answer: a treat (+10) when right, +2 when wrong, for the riding pet. */
export function treatXp(p: Player, right: boolean): { player: Player; xp: number } {
  const pet = activePet(p);
  if (!pet) return { player: p, xp: 0 };
  const xp = right ? TREAT_XP.right : TREAT_XP.wrong;
  return { player: giveXp(p, pet.kind, xp), xp };
}

/** The pet's power level for a go that starts now (0: no pet). */
export const goPetLevel = (p: Player): number => activePet(p)?.level ?? 0;

const dayNumber = (d: string) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 86_400_000);

/** How the pet looks on the menu: happy if played in the last day, sleepy after 2 days, napping after NAP_DAYS. */
export function petMood(p: Player, today: string): 'happy' | 'sleepy' | 'napping' {
  const pet = activePet(p);
  if (!pet) return 'happy';
  const last = [p.petXpDay?.date, p.treatDate, pet.page.hatched].filter((d): d is string => !!d).sort().pop()!;
  const days = dayNumber(today) - dayNumber(last);
  return days >= NAP_DAYS ? 'napping' : days >= 2 ? 'sleepy' : 'happy';
}

/** What one buried thing is worth, for choosing what Sniff shows. */
function worth(t: Thing): number {
  if (t.kind === 'gem' && t.gem) return t.value ?? gemOf(t.gem).value;
  if (t.kind === 'fossil' && t.fossil) return fossilRule(t.fossil).coins;
  if (t.kind === 'monster' && t.monster) return monsterCoins(t.monster);
  if (t.kind === 'space' && t.space) return spaceRule(t.space).coins;
  return 0;
}

/** The rare gem, special monster (giant, ultra or shiny), Rare Bone Book find or Shooting Star: Rare Nose shows these too. */
const isSpecial = (t: Thing) => (t.kind === 'gem' && isRare(t.gem)) || (t.kind === 'monster' && !!t.monster && (t.monster.tier === 'giant' || t.monster.tier === 'ultra' || t.monster.shiny)) || (t.kind === 'fossil' && !!t.fossil?.find) || (t.kind === 'space' && t.space?.id === SHOOTING_STAR);

/**
 * The buried things the pet sniffs out at the start of a go (their ids): the most valuable ordinary treasures, then
 * any special one at Rare Nose. Only reads the field (no random numbers), so the field is the same with or without a pet.
 */
export function sniffTargets(things: readonly Thing[], level: number): number[] {
  const powers = petPowers(level);
  if (!powers.sniff) return [];
  const ordinary = things
    .filter((t) => (t.kind === 'gem' || t.kind === 'fossil' || t.kind === 'monster' || t.kind === 'space') && !isSpecial(t) && t.gem !== 'heartDiamond' && !t.space?.deep && worth(t) > 0)
    .sort((a, b) => worth(b) - worth(a) || a.id - b.id)
    .slice(0, powers.sniff)
    .map((t) => t.id);
  const special = powers.rareSniff ? things.filter(isSpecial).map((t) => t.id) : [];
  return [...ordinary, ...special];
}
