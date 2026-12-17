/**
 * Toon Flap's painted pictures (made in ComfyUI on James's gaming PC by `scripts/toonflap-art.py`, see
 * docs/TOON-FLAP-ART-PLAN.md). Every picture is optional: each function gives undefined when there's no painting, and the
 * game then draws its stand-in, so nothing ever breaks. Vite turns each file into its own URL, downloaded only when drawn.
 *
 * Layout (agreed with the game build, 11 Nov 2026):
 *   worlds/<1-21>/back.webp   2048 x 768, opaque, repeats left to right
 *   worlds/<1-21>/mid.webp    2048 wide, see-through above, repeats left to right, sits on the ground line
 *   worlds/<1-21>/wall-top|wall-bottom.webp   256 wide, see-through: the wall's end (bottom wall: end points up; top wall: down)
 *   worlds/<1-21>/wall-middle.webp            256 x 512, repeats top to bottom, fills the wall between its end and the edge
 *   flyers/<flyerId>-<pose>.webp   256 x 256, see-through, body centred in the square (one hit box for every flyer)
 *   trails/<trailId>.webp 64, potion.webp 128, extras/<name>.webp 256, ui/<name>.webp 256, map/hangar/card(.webp)
 */
const FILES = import.meta.glob('./**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** 11 is Christmas Coast (seasonal); 12 to 21 are World 2, Toon Studios; 22 Matariki Sky and 23 Easter Egg Sky (seasonal); 24 to 27 the boss skies. */
export const WORLD_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27] as const;
export const WORLD_PARTS = ['back', 'mid', 'wall-top', 'wall-bottom', 'wall-middle'] as const;
export type WorldPart = (typeof WORLD_PARTS)[number];
export type WorldLayer = WorldPart;

export const FLYER_IDS = ['fantail', 'puppy-plane', 'rocket-carrot', 'bathtub-boat', 'mousetrap-glider', 'donut-cruiser', 'mini-van',
  'toilet-rocket', 'lava-lizard', 'jet-bot', 'saucer-kid', 'rainbow', 'surf-sleigh', 'santa-fantail', 'elf-globe', 'grumpy-santa',
  // World 2, Toon Studios
  'tin-copter', 'paper-kite', 'gummy-balloon', 'lantern-owl', 'hero-pigeon', 'unicycle-bird', 'leaf-glider', 'pixel-dragon', 'brick-biplane',
  'super-toaster', 'silver-screen',
  // Expansion 2: seasonal skies and the boss flyers
  'night-ruru', 'star-kite', 'bunny-copter', 'egg-pod', 'little-grumble', 'robo-crow', 'inky', 'baron-balloon'] as const;
/** Every flyer has glide, up (zooming upward, shown after a flap) and dizzy (after a bump); the fantail also perches and cheers. */
export const FLYER_POSES = ['glide', 'up', 'perched', 'cheer', 'dizzy'] as const;
export type FlyerPose = (typeof FLYER_POSES)[number];
export const POSES_PAINTED: Record<string, readonly FlyerPose[]> = {
  ...Object.fromEntries(FLYER_IDS.map((f) => [f, ['glide', 'up', 'dizzy']])),
  fantail: ['glide', 'up', 'perched', 'cheer', 'dizzy'],
  rainbow: ['glide', 'up', 'dizzy'],
  'santa-fantail': ['glide', 'up', 'dizzy'],
  // Pupils' own drawings (one picture each; the game tilts it for up and dizzy).
  'elf-globe': ['glide'],
  'grumpy-santa': ['glide'],
};

export const TRAIL_IDS = ['flowers', 'cookies', 'donut-crumbs', 'pineapples', 'cheese', 'mouse-tail', 'rainbow-stars', 'candy-canes', 'baubles',
  'film-strip', 'ink-splats', 'pow-stars', 'pixel-blocks', 'sprinkles', 'star-dust', 'jelly-beans', 'thunder-bolts'] as const;
/** gust: the icy wind zone; bubble: the low-gravity zone (draw it see-through); bump-stars: the ring after a bump; present: Christmas Coast's pickup. */
export const EXTRA_IDS = ['jellyfish', 'ghost', 'steam', 'comet', 'gust', 'bubble', 'bump-stars', 'present',
  // World 2: springs, portal frames, keys, fog fireflies, the chasing storm cloud, the smashing bricks
  'spring', 'portal', 'key', 'firefly', 'storm-cloud', 'brick',
  // Expansion 2: Matariki's star and Easter's egg (the pickups), and each boss's throws
  'star-pickup', 'egg-pickup', 'throw-grumble', 'throw-crow', 'throw-ink', 'throw-baron'] as const;
/** The four bosses (their level ids) and the three poses each is painted in: boss-<id>-idle, -hurt, -defeated (256 wide, see-through). */
export const BOSS_IDS = ['boss-grumble', 'boss-crow', 'boss-ink', 'boss-baron'] as const;
export const BOSS_POSES = ['idle', 'hurt', 'defeated'] as const;
export type BossPose = (typeof BOSS_POSES)[number];
/** Workshop hats and stickers (hats/hat-<id>.webp, stickers/sticker-<id>.webp, 128 px, see-through). */
export const HAT_IDS = ['party', 'cap', 'bow', 'top-hat', 'crown', 'helmet', 'wizard', 'santa', 'bunny-ears', 'beanie'] as const;
export const STICKER_IDS = ['heart', 'star', 'bolt', 'film', 'pow', 'rainbow', 'cloud', 'gear', 'ink', 'balloon', 'medal'] as const;
/** badge: the blank round coin behind each answer gap's number (the game writes the number). */
export const UI_IDS = ['perch', 'nest', 'sign', 'badge'] as const;
export const SCREENS = ['map', 'hangar', 'card', 'card-small', 'potion'] as const;

const file = (path: string): string | undefined => FILES[`./${path}.webp`];

/** A world's layer, or undefined (draw the stand-in). */
export const worldArt = (world: number, part: WorldPart = 'back'): string | undefined => file(`worlds/${world}/${part}`);

/**
 * A flyer's picture. A pose with no painting falls back to glide (the game tilts it for up), and
 * a flyer with no painting gives undefined.
 */
export const flyerArt = (id: string, pose: FlyerPose = 'glide'): string | undefined =>
  file(`flyers/${id}-${pose}`) ?? file(`flyers/${id}-glide`);

/** A boss's painting in a pose (id is the boss level's id, e.g. boss-grumble), or undefined (draw the stand-in). */
export const bossArt = (id: string, pose: BossPose = 'idle'): string | undefined => file(`bosses/${id}-${pose}`) ?? file(`bosses/${id}-idle`);
export const hatArt = (id: string): string | undefined => file(`hats/hat-${id}`);
export const stickerArt = (id: string): string | undefined => file(`stickers/sticker-${id}`);

export const trailArt = (id: string): string | undefined => file(`trails/${id}`);
export const extraArt = (id: string): string | undefined => file(`extras/${id}`);
export const uiArt = (id: string): string | undefined => file(`ui/${id}`);
/**
 * Pupils' own drawings for Christmas Coast (26 Nov 2026), scanned and cut out (kids/<name>.webp): tree-bottom/tree-top
 * (a tree pointing up / hanging down, the wall's end) with trunk (repeats), gift-bottom/gift-top with gift-middle
 * (repeats), present (the pickup) and santa (the grumpy Santa who pushes you, like the Spooky Manor ghosts).
 */
export const KIDS_IDS = ['tree-bottom', 'tree-top', 'trunk', 'gift-bottom', 'gift-top', 'gift-middle', 'present', 'santa'] as const;
export const kidsArt = (id: (typeof KIDS_IDS)[number]): string | undefined => file(`kids/${id}`);
export const screenArt = (id: (typeof SCREENS)[number]): string | undefined => file(id);

/** Every file, for the art test. */
export const allArtFiles = (): string[] => Object.keys(FILES);
