/**
 * Quest Frames (docs/QUEST-REWARDS-PLAN.md, stage 4): painted rings a pupil can win from a class quest and wear around their
 * avatar. The ids are mirrored in quest_frame_ids() in supabase/migrations/20261119000800_quest_frames.sql (a test checks
 * they match) and worn in the avatar's `frame` key, which only the server writes.
 *
 * Until a frame is painted (docs/quests-art/config.json, `frame-<id>`), AvatarImage draws it from `colours` and `bead`.
 */
export interface QuestFrame {
  id: string;
  name: string;
  emoji: string;
  /** Light, main and dark: the drawn ring's gradient. */
  colours: readonly [string, string, string];
  /** The little beads drawn around the ring. */
  bead: string;
  /** Only won in Century Club or Christmas Spirit (never offered as a quest reward). */
  ladderOnly?: true;
}

export const QUEST_FRAMES: readonly QuestFrame[] = [
  { id: 'vine', name: 'Vine', emoji: '🌿', colours: ['#b8f07a', '#4caf50', '#1f6b2a'], bead: '#ff8fb1' },
  { id: 'flame', name: 'Flame', emoji: '🔥', colours: ['#ffe066', '#ff8a1f', '#c2261b'], bead: '#fff3b0' },
  { id: 'starfield', name: 'Starfield', emoji: '🌌', colours: ['#8f8cff', '#3b2f9e', '#120d40'], bead: '#ffe680' },
  { id: 'crystal', name: 'Crystal', emoji: '💎', colours: ['#e3fbff', '#7fd8f0', '#3a7fb8'], bead: '#ffffff' },
  { id: 'ocean', name: 'Ocean Wave', emoji: '🌊', colours: ['#a8f0ff', '#2196c9', '#0b4a7a'], bead: '#e8fbff' },
  { id: 'autumn', name: 'Autumn Leaves', emoji: '🍁', colours: ['#ffd27a', '#e8742a', '#8a3a12'], bead: '#c2261b' },
  { id: 'laurel', name: 'Golden Laurel', emoji: '🏅', colours: ['#fff1a8', '#e6b422', '#8a6200'], bead: '#fff8d6' },
  { id: 'glow-worm', name: 'Glow-worm', emoji: '✨', colours: ['#c8fff0', '#27c4a8', '#0b3d4a'], bead: '#d8ffb0' },
];

/**
 * Century Club frames (docs/plans/ladder-100/PLAN.md): won for daily 100s (5, 20, 50 and 100 days), never from a quest.
 * Mirrored in century_frame_ids() in supabase/migrations/20261203062940_century_awards.sql (a test checks they match).
 */
export const CENTURY_FRAMES: readonly QuestFrame[] = [
  { id: 'century-bronze', name: 'Bronze Rungs', emoji: '🥉', colours: ['#ffd9b0', '#c27a3a', '#6b3a12'], bead: '#fff0dc', ladderOnly: true },
  { id: 'century-silver', name: 'Silver Rungs', emoji: '🥈', colours: ['#ffffff', '#b8c4d0', '#5a6878'], bead: '#e8f4ff', ladderOnly: true },
  { id: 'century-gold', name: 'Golden Ladder', emoji: '🥇', colours: ['#fff6b0', '#f2c21b', '#9a6a00'], bead: '#ffffff', ladderOnly: true },
  { id: 'century-diamond', name: 'Diamond Ladder', emoji: '💎', colours: ['#ffffff', '#9fe8ff', '#7a5cff'], bead: '#ff9ff3', ladderOnly: true },
];

/**
 * Christmas Spirit frames (docs/plans/xmas-spirit/PLAN.md): won for Christmas challenges in December 2026, never from a quest.
 * Mirrored in xmas_frame_ids() in supabase/migrations/20261204071553_xmas_spirit.sql (a test checks they match).
 */
export const XMAS_FRAMES: readonly QuestFrame[] = [
  { id: 'xmas-candy', name: 'Candy Cane', emoji: '🍭', colours: ['#ffffff', '#e8302f', '#8a1010'], bead: '#3fae49', ladderOnly: true },
  { id: 'xmas-lights', name: 'Christmas Lights', emoji: '🎄', colours: ['#7fe08a', '#1f8a3a', '#0b3d1a'], bead: '#ffd84a', ladderOnly: true },
  { id: 'xmas-star', name: 'Golden Star', emoji: '🌟', colours: ['#fff6b0', '#f2c21b', '#9a6a00'], bead: '#ff4a4a', ladderOnly: true },
];

/** Every frame a pupil can own and wear. */
export const ALL_FRAMES: readonly QuestFrame[] = [...QUEST_FRAMES, ...CENTURY_FRAMES, ...XMAS_FRAMES];

const BY_ID = new Map(ALL_FRAMES.map((f) => [f.id, f]));

export const questFrame = (id: unknown): QuestFrame | undefined => (typeof id === 'string' ? BY_ID.get(id) : undefined);

/** The frame a saved avatar is wearing, if any. */
export const frameOf = (avatar: unknown): QuestFrame | undefined =>
  avatar && typeof avatar === 'object' ? questFrame((avatar as Record<string, unknown>).frame) : undefined;
