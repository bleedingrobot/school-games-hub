/**
 * The painted Crystal Night pictures (docs/prompts/gem-keep-art.md). Every picture is optional: when a
 * file isn't there yet, the game draws today's code shapes instead, so nothing breaks while pictures arrive.
 *
 * Files live in ./art/<group>/<name>.webp. Vite turns each one into its own URL, and the browser only
 * downloads a picture when the game asks for it.
 */
import type { Colour } from '../../../shared/gem-keep/gems';

const FILES = import.meta.glob('./art/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const file = (group: string, name: string): string | undefined => FILES[`./art/${group}/${name}.webp`];

/** Levels with a painted board: "level-1" … "level-10". */
export const BOARD_LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);
export const SPRITES = [
  'tower-1',
  'tower-2',
  'tower-3',
  'gem-red',
  'gem-blue',
  'gem-green',
  'gem-yellow',
  'walker',
  'runner',
  'brute',
  'swarm',
  'boss',
  'keep',
  'rock',
  // World 2 (docs/plans/gem-keep-world2/ART.md).
  'gem-purple',
  'bat',
  'slime',
  'slimeling',
  'beetle',
  'mole',
  'thief',
  'amp',
  'rubble',
  'lava',
] as const;
export type SpriteName = (typeof SPRITES)[number];

/** Every file name the game looks for, by folder (for the art test). */
export const ART_NAMES: Record<string, string[]> = {
  boards: BOARD_LEVELS.flatMap((n) => [`board-level-${n}`, `board-level-${n}-800`]),
  sprites: [...SPRITES],
  campaign: ['campaign', 'campaign-800', 'campaign-2', 'campaign-2-800'],
};

/** A level's board, the big one or the copy for small screens (either may be missing). */
export function boardUrl(id: string, small: boolean): string | undefined {
  // Endless Depths is played on level 12's cave.
  const levelId = id === 'endless' ? 'level-12' : id;
  const big = file('boards', `board-${levelId}`);
  return small ? (file('boards', `board-${levelId}-800`) ?? big) : big;
}
export const hasBoard = (levelId: string) => !!boardUrl(levelId, false) || !!boardUrl(levelId, true);
export const spriteUrl = (name: SpriteName) => file('sprites', name);
/** A gem colour's picture (purple has none yet: drawn in code until it's painted). */
export const gemSpriteUrl = (colour: Colour) => file('sprites', `gem-${colour}`);
/** A Keep look's picture (W.9 paints them: "keep-treehouse" …); the castle is the 'keep' sprite. */
export const keepLookUrl = (look: string) => (look === 'castle' ? spriteUrl('keep') : file('sprites', `keep-${look}`));
/** A world's map painting (World 2 is "campaign-2"). */
export function campaignUrl(small: boolean, world: 1 | 2 = 1): string | undefined {
  const name = world === 2 ? 'campaign-2' : 'campaign';
  return small ? (file('campaign', `${name}-800`) ?? file('campaign', name)) : file('campaign', name);
}

/** World 2's stops on its painting: round the left loop from the castle, then the right loop, ending at the Heart Chamber. */
export const CAMPAIGN_MARKERS_2: [number, number][] = [
  [0.46, 0.41],
  [0.36, 0.36],
  [0.21, 0.25],
  [0.22, 0.47],
  [0.38, 0.59],
  [0.55, 0.59],
  [0.62, 0.24],
  [0.83, 0.25],
  [0.85, 0.56],
  [0.67, 0.8],
];

/**
 * Where each level's marker sits on the campaign painting, as a share of its width and height (0–1).
 * Levels 1–9 follow the painted trail from the top of the map down and along to the right; level 10 is at the
 * crystal castle's gate.
 */
export const CAMPAIGN_MARKERS: [number, number][] = [
  [0.369, 0.194],
  [0.313, 0.322],
  [0.35, 0.406],
  [0.378, 0.522],
  [0.438, 0.622],
  [0.538, 0.656],
  [0.631, 0.683],
  [0.694, 0.767],
  [0.741, 0.856],
  [0.797, 0.467],
];

// ---------- Loading pictures for the canvas ----------

const images = new Map<string, HTMLImageElement>();
const listeners = new Set<() => void>();

/** Calls back whenever a picture finishes loading (the canvas then redraws what uses it). */
export function onPictureLoaded(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The picture at this URL if it has loaded; starts loading it if not. */
export function picture(url: string | undefined): HTMLImageElement | null {
  if (!url || typeof Image === 'undefined') return null;
  let img = images.get(url);
  if (!img) {
    img = new Image();
    img.decoding = 'async';
    img.onload = () => listeners.forEach((l) => l());
    img.src = url;
    images.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export const spritePicture = (name: SpriteName) => picture(spriteUrl(name));

/** Starts loading everything a level shows, so it's ready before the first wave. */
export function preloadLevel(levelId: string, small: boolean) {
  picture(boardUrl(levelId, small));
  for (const name of SPRITES) picture(spriteUrl(name));
}
