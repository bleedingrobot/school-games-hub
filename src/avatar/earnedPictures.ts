/**
 * Earned profile pictures (docs/plans/profile/PLAN.md, card P3). A pupil who has won a picture trophy can wear it in place
 * of their built avatar. The saved avatar then carries two more short codes: `pic` (the trophy's id) and `picTier` (the
 * ring's metal). The server checks `pic` and writes `picTier` itself (save_my_avatar, award_trophy), so the browser only
 * draws what it is given.
 */
import { GARDEN_PICTURES } from './gardenPictures';
import { BACKDROP_GOLD, paintedPicture, paintedPictureByTier } from './paintedArt';

export const TIERS = ['bronze', 'silver', 'gold'] as const;
export type Tier = (typeof TIERS)[number];

/**
 * The metal for a number of wins (or, for a "steps" trophy, the step reached): 1 bronze, 2 silver, 3 or more gold.
 * Must match trophy_tier() in supabase/migrations/20261112000800_trophies.sql.
 */
export function tierOf(level: number): Tier | null {
  if (!(level >= 1)) return null;
  return level >= 3 ? 'gold' : level >= 2 ? 'silver' : 'bronze';
}

/** Ring colours: [light, main, dark] for each metal. */
export const TIER_COLOURS: Record<Tier, readonly [string, string, string]> = {
  bronze: ['#f0b98a', '#c47a3c', '#7a4318'],
  silver: ['#f4f6fa', '#b9c0cc', '#6f7785'],
  gold: ['#fff1a8', '#f2c230', '#a87900'],
};

export interface PictureArt {
  /** The game's emoji: the placeholder until the painting lands, and the fallback if it fails to load. */
  emoji: string;
  /** The painting's URL (an imported image), once there is one. */
  art?: string;
  /** The same painting at 160 px, for sizes of 80 px or less. */
  artSmall?: string;
  /** A glow painted behind a cut-out picture (the early-years friends). */
  backdrop?: string;
  /** A picture with its own painting for each metal (the Dragon Head). */
  byTier?: Record<Tier, { art: string; artSmall: string }>;
}

/** An emoji placeholder plus the painting named `name`, if it is there. */
const painted = (emoji: string, name: string): PictureArt => ({ emoji, ...paintedPicture(name) });

/**
 * One line per picture trophy, added by the card that adds the trophy (the first is P4's Dragon Head).
 * A picture that is not listed yet still draws: a trophy cup on its metal disc.
 */
export const EARNED_PICTURES: Record<string, PictureArt> = {
  // P9: the 62 early-years friends, each on the painted gold glow.
  ...Object.fromEntries(Object.entries(GARDEN_PICTURES).map(([id, pic]) => [id, { ...pic, backdrop: BACKDROP_GOLD?.art }])),
  // Dragon Maths (P4): one of the first five in the school to slay the dragon this season.
  'dm-first-five': { emoji: '🐉', byTier: paintedPictureByTier('dragon-head') },
  // Card P7: the painted pictures (card P2); the emoji draws if a painting is missing.
  'clan-banner': painted('🚩', 'clan-banner'),
  'isles-lighthouse': painted('🗼', 'lighthouse'),
  // Sky Isles' new islands (docs/isles-trophies-art/config.json): one picture for each island's landmark.
  'isles-frost-beacon': painted('🌌', 'aurora-beacon'),
  'isles-shore-castle': painted('🏰', 'great-sandcastle'),
  'isles-ember-phoenix': painted('🔥', 'phoenix-nest'),
  'isles-ngahere-tree': painted('🌳', 'singing-tree'),
  'isles-matariki-kite': painted('🪁', 'star-kite'),
  'isles-oasis-fountain': painted('⛲', 'sun-fountain'),
  'isles-coral-pearl': painted('🦪', 'glowing-pearl'),
  'isles-candy-cake': painted('🎂', 'birthday-cake'),
  'mm-book': painted('📖', 'book-master'),
  'mm-aliens': painted('🪐', 'alien-collector'),
  'gem-crown': painted('👑', 'gem-crown'),
  'trader-blackhole': painted('🕳️', 'black-hole'),
  'diamond-heart': painted('💎', 'heart-diamond'),
  'diamond-phoenix': painted('🌹', 'phoenix-gem'),
  'diamond-monster-full': painted('📗', 'monster-book'),
  'diamond-fossil-full': painted('🦖', 'fossil-museum'),
  'diamond-find-lily': painted('🤍', 'lily-white-bone'),
  'diamond-star-chart-full': painted('🌌', 'star-chart'),
  'toonflap-rainbow': painted('🌈', 'rainbow-toon'),
  'toonflap-directors-cut': painted('🎥', 'directors-cut'),
  'chess-crown': painted('♛', 'chess-crown'),
  'checkers-crown': painted('⛀', 'checkers-crown'),
  'archery-bow': painted('🏹', 'golden-bow'),
  'marble-golden': painted('🟡', 'golden-marble'),
  'bond-perfect': painted('💞', 'perfect-match'),
  'mine-pickaxe': painted('⛏️', 'golden-pickaxe'),
  'decree-crown': painted('👑', 'royal-crown'),
  // Card P10: the hub-wide and Two games pictures.
  'hub-allrounder': painted('🌟', 'all-rounder'),
  'pair-double-slayer': painted('⚔️', 'double-slayer'),
  'pair-board-master': painted('♞', 'board-master'),
  'pair-treasure-keeper': painted('🗝️', 'treasure-keeper'),
  // School quests (James 6 Dec 2026): one picture per whole-school quest, its ring following the quest trophy's step.
  'xmas-spirit-pic': painted('🦌', 'quest-xmas'),
  'holiday-new-year-pic': painted('🥝', 'quest-new-year'),
  'holiday-waitangi-pic': painted('🐦', 'quest-waitangi'),
  'holiday-easter-pic': painted('🐰', 'quest-easter'),
  'holiday-anzac-pic': painted('🌺', 'quest-anzac'),
  'holiday-kings-pic': painted('🐕', 'quest-kings'),
  'holiday-matariki-pic': painted('✨', 'quest-matariki'),
  'holiday-labour-pic': painted('🦜', 'quest-labour'),
  // Far-point rewards for the new games (20261218112603_new_games_far_rewards.sql; art docs/far-rewards-art/config.json).
  'cw-flame-warden': painted('🔥', 'flame-warden'),
  'reel-legend-pic': painted('🎣', 'legend-of-the-bay'),
  'tinytown-mayor-pic': painted('🏙️', 'mayor-five-towns'),
  'hollow-legend-pic': painted('🌾', 'harvest-legend'),
  'cozy-keeper-pic': painted('🏝️', 'island-keeper'),
  'deepglow-diver-pic': painted('🏮', 'lantern-of-the-deep'),
  'brawl-champ-pic': painted('🤖', 'bolt-champion'),
  'boostball-star-pic': painted('🚀', 'rocket-superstar'),
  'falcon-ace-pic': painted('🦅', 'sky-ace'),
};

export const UNKNOWN_PICTURE: PictureArt = { emoji: '🏆' };

export interface WornPicture extends PictureArt {
  id: string;
  tier: Tier;
}

/** The earned picture a saved avatar is wearing, or null for a built avatar. */
export function pictureOf(saved: unknown): WornPicture | null {
  if (!saved || typeof saved !== 'object') return null;
  const { pic, picTier } = saved as Record<string, unknown>;
  if (typeof pic !== 'string' || !/^[a-z0-9][a-z0-9-]{0,23}$/.test(pic)) return null;
  const tier = (TIERS as readonly unknown[]).includes(picTier) ? (picTier as Tier) : 'bronze';
  const { byTier, ...found } = EARNED_PICTURES[pic] ?? UNKNOWN_PICTURE;
  return { id: pic, tier, ...found, ...(byTier?.[tier] ?? {}) };
}
