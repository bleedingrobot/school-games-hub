/**
 * The Flyer Workshop (Expansion 2, docs/plans/toonflap-expansions/PLAN.md): a colour, a hat and a sticker for any
 * unlocked flyer. Looks only: every flyer still has the fantail's hit box. Saved with the pupil's picks (`picks.looks`),
 * checked by the server like the flyer and trail picks.
 */
import { bossesBeaten, bossesClean, golds, golds2, levelRecord, levelsFinished2, type Progress } from './collection';

export interface Look {
  colour?: string;
  hat?: string;
  sticker?: string;
}

export interface Extra {
  id: string;
  name: string;
  /** The stand-in drawing (an emoji) until its painting is in. */
  emoji: string;
  /** How to earn it, in a pupil's words (missing: everyone has it). */
  how?: string;
  earned?: (p: Progress) => boolean;
}

/** Colours: a tint over the flyer's painting. Everyone has all of them. */
export const COLOURS: readonly { id: string; name: string; hex: string }[] = [
  { id: 'red', name: 'Red', hex: '#e5484d' },
  { id: 'orange', name: 'Orange', hex: '#f76b15' },
  { id: 'yellow', name: 'Yellow', hex: '#ffc53d' },
  { id: 'green', name: 'Green', hex: '#30a46c' },
  { id: 'teal', name: 'Teal', hex: '#12a594' },
  { id: 'blue', name: 'Blue', hex: '#0090ff' },
  { id: 'purple', name: 'Purple', hex: '#8e4ec6' },
  { id: 'pink', name: 'Pink', hex: '#d6409f' },
];

const finished = (id: string) => (p: Progress) => levelRecord(p, id).finishes > 0;
const beat = (id: string) => (p: Progress) => (levelRecord(p, id).wins ?? 0) > 0;

export const HATS: readonly Extra[] = [
  { id: 'party', name: 'Party hat', emoji: '🥳' },
  { id: 'cap', name: 'Cap', emoji: '🧢' },
  { id: 'bow', name: 'Bow', emoji: '🎀' },
  { id: 'top-hat', name: 'Top hat', emoji: '🎩', how: 'Finish Old Reel', earned: finished('reel') },
  { id: 'crown', name: 'Crown', emoji: '👑', how: 'Gold on 5 levels', earned: (p) => golds(p) + golds2(p) >= 5 },
  { id: 'helmet', name: 'Hero helmet', emoji: '⛑️', how: 'Beat a boss', earned: (p) => bossesBeaten(p) >= 1 },
  { id: 'wizard', name: 'Wizard hat', emoji: '🧙', how: 'Beat all 4 bosses', earned: (p) => bossesBeaten(p) >= 4 },
  { id: 'santa', name: 'Santa hat', emoji: '🎅', how: 'Finish Christmas Coast', earned: finished('xmas') },
  { id: 'bunny-ears', name: 'Bunny ears', emoji: '🐰', how: 'Finish Easter Egg Sky', earned: finished('easter') },
  { id: 'beanie', name: 'Winter beanie', emoji: '🧶', how: 'Finish Matariki Sky', earned: finished('matariki') },
];

export const STICKERS: readonly Extra[] = [
  { id: 'heart', name: 'Heart', emoji: '❤️' },
  { id: 'star', name: 'Star', emoji: '⭐' },
  { id: 'bolt', name: 'Lightning', emoji: '⚡' },
  { id: 'film', name: 'Film', emoji: '🎞️', how: 'Finish 5 World 2 levels', earned: (p) => levelsFinished2(p) >= 5 },
  { id: 'pow', name: 'POW!', emoji: '💥', how: 'Finish Pop Art City', earned: finished('popart') },
  { id: 'rainbow', name: 'Rainbow', emoji: '🌈', how: 'Gold on all 10 World 1 levels', earned: (p) => golds(p) >= 10 },
  { id: 'cloud', name: 'Storm cloud', emoji: '🌩️', how: 'Beat Grumble Cloud', earned: beat('boss-grumble') },
  { id: 'gear', name: 'Gear', emoji: '⚙️', how: 'Beat Robo Crow', earned: beat('boss-crow') },
  { id: 'ink', name: 'Ink splat', emoji: '🖋️', how: 'Beat Ink Blob', earned: beat('boss-ink') },
  { id: 'balloon', name: 'Balloon', emoji: '🎈', how: 'Beat the Big Balloon Baron', earned: beat('boss-baron') },
  { id: 'medal', name: 'Boss medal', emoji: '🏅', how: 'Beat all 4 bosses with no bumps', earned: (p) => bossesClean(p) >= 4 },
];

export const hatsUnlocked = (p: Progress): string[] => HATS.filter((h) => !h.earned || h.earned(p)).map((h) => h.id);
export const stickersUnlocked = (p: Progress): string[] => STICKERS.filter((h) => !h.earned || h.earned(p)).map((h) => h.id);

/** Is a look made only of things this pupil has? An empty look is fine (it clears the flyer's look). */
export function lookAllowed(p: Progress, look: unknown): look is Look {
  if (!look || typeof look !== 'object' || Array.isArray(look)) return false;
  const l = look as Record<string, unknown>;
  if (Object.keys(l).some((k) => k !== 'colour' && k !== 'hat' && k !== 'sticker')) return false;
  if (l.colour !== undefined && !COLOURS.some((c) => c.id === l.colour)) return false;
  if (l.hat !== undefined && (typeof l.hat !== 'string' || !hatsUnlocked(p).includes(l.hat))) return false;
  if (l.sticker !== undefined && (typeof l.sticker !== 'string' || !stickersUnlocked(p).includes(l.sticker))) return false;
  return true;
}

/** Flyers with at least one thing on (Workshop Wizard counts these). */
export const flyersDressed = (looks: Record<string, Look> | undefined): number =>
  Object.values(looks ?? {}).filter((l) => !!(l.colour || l.hat || l.sticker)).length;
