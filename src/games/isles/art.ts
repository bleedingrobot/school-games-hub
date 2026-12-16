/**
 * Sky Isles' painted pictures (docs/ISLES-ART-PLAN.md), the tries James chose (docs/isles-art/picks.json), made into
 * .webp files by `scripts/isles-art.py tidy`. Every picture is optional: when one isn't there or doesn't load, the
 * screens draw coloured shapes in the same places instead (Island.tsx), so nothing breaks.
 *
 * Vite turns each file into its own URL, and the browser only downloads a picture when a screen shows it.
 */
import { BASES, KEEPERS, type DecorationId, type PlotOrEmpty } from '../../../shared/isles/config';
import { THEME, type ThemeId } from '../../../shared/isles/themes';

const FILES = import.meta.glob('./art/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const file = (name: string): string | undefined => FILES[`./art/${name}.webp`];

/**
 * An island's own picture (art/<theme>/<name>.webp, docs/plans/isles-expansions/PLAN.md), or Sky Isle's until it's
 * painted (the island then wears its stand-in look, `themeLook`).
 */
const themed = (theme: ThemeId, name: string): string | undefined => (theme === 'sky' ? undefined : file(`${theme}/${name}`)) ?? file(name);

/** Has this island been painted yet? Until it is, Sky Isle's pictures are shown with the island's colour filter. */
export const isPainted = (theme: ThemeId) => theme === 'sky' || !!file(`${theme}/base-1`);

/** The stand-in look for an island not painted yet: a colour filter on Sky Isle's pictures and a background. */
export function themeLook(theme: ThemeId): { filter?: string; sky?: string } {
  return isPainted(theme) ? {} : { filter: THEME[theme].filter, sky: THEME[theme].sky };
}

/** The island base for this many building spots: Little, Growing, Big, Large or Grand (0 to 4). */
export function baseFor(spots: number): number {
  const i = BASES.findIndex((most) => spots <= most);
  return i === -1 ? BASES.length - 1 : i;
}
export const baseArt = (base: number, theme: ThemeId = 'sky') => themed(theme, `base-${base + 1}`);
/** Each base's width over its height, as cut out (so the spots line up before the picture has loaded). */
export const BASE_ASPECT = [1008 / 720, 1108 / 788, 1143 / 819, 1200 / 756, 1200 / 768];

/**
 * Where each building spot sits on each base, as percentages of the cut-out picture from its top-left, in the order
 * spots are claimed (docs/isles-art/picks.json, placed by hand on 2 Nov 2026). Spots past a base's painted clearings
 * sit on the grass between the paths (James's choice).
 */
export const SPOTS: [number, number][][] = [
  [[39, 48], [71, 43], [20, 31], [81, 24], [33, 12], [65, 11]],
  [[31, 47], [64, 50], [18, 31], [81, 33], [31, 17], [73, 18], [53, 12], [49, 33]],
  [[26, 41], [54, 47], [79, 38], [19, 21], [51, 26], [83, 25], [36, 11], [58, 9], [76, 15], [34, 29]],
  [[35, 48], [64, 48], [17, 35], [82, 35], [50, 26], [17, 20], [82, 20], [34, 11], [54, 7], [70, 12], [31, 27], [50, 40], [64, 31]],
  [[50, 54], [29, 48], [72, 48], [16, 36], [84, 35], [50, 28], [17, 22], [82, 21], [31, 12], [50, 8], [69, 12], [33, 31], [67, 29], [61, 43], [39, 19], [61, 18]],
];

/**
 * Where each decoration place sits on each base (same measure as SPOTS), around the edges and along the paths, clear of
 * the building clearings (placed on 3 Nov 2026, stage C.3). Place n keeps its number as the island grows.
 */
export const DECOR_PLACES: [number, number][][] = [
  [[55, 52], [10, 38], [89, 36], [50, 22]],
  [[47, 55], [17, 41], [75, 54], [88, 43], [42, 23], [8, 29]],
  [[44, 52], [68, 51], [13, 38], [89, 45], [44, 38], [66, 30], [24, 11], [92, 33]],
  [[50, 53], [26, 43], [74, 53], [92, 41], [8, 28], [40, 35], [73, 42], [60, 20], [92, 27], [22, 9]],
  [[40, 58], [62, 58], [20, 46], [82, 49], [49, 40], [92, 24], [6, 34], [94, 34], [50, 18], [21, 10], [78, 11], [59, 8]],
];

/**
 * The sky garden's places (it comes once the Lighthouse is lit), same measure as SPOTS: on its painted bare patches
 * first, then on the grass between the paths, front to back (placed by hand on 4 Nov 2026).
 */
export const GARDEN_SPOTS: [number, number][] = [
  [61, 47], [43, 49], [25, 27], [75, 31], [43, 18], [16, 35], [84, 23], [57, 12], [31, 11], [13, 20],
  [79, 17], [66, 8], [35, 38], [70, 41], [50, 30], [88, 35], [8, 28], [22, 45], [93, 28], [47, 6],
];
export const GARDEN_ASPECT = 1175 / 767;
export const gardenArt = (theme: ThemeId = 'sky') => themed(theme, 'base-garden');

export const decorArt = (id: DecorationId, theme: ThemeId = 'sky') => themed(theme, `dec-${id}`);
/** The Century Club's Ladder Lookout (a look only, kept on the device: lookout.tsx). */
export const lookoutArt = () => file('century-lookout');
/** The islanders who stroll the paths (six painted walkers, used in turn). */
export const WALKERS = 6;
export const walkerArt = (i: number, theme: ThemeId = 'sky') => themed(theme, `walker-${(i % WALKERS) + 1}`);
export const crystalArt = () => file('icon-crystal');
export const coinArt = () => file('icon-coin');
/** The three gifts a pupil can leave on a classmate's island (GIFTS). */
export const giftArt = (id: string) => file(`gift-${id}`);

export const buildingArt = (kind: PlotOrEmpty, level: number, theme: ThemeId = 'sky') => themed(theme, kind === 'empty' ? 'bld-empty' : `bld-${kind}-${Math.max(1, level)}`);

export type PipPose = 'wave' | 'point' | 'cheer' | 'think';
export const pipArt = (pose: PipPose) => file(`pip-${pose}`);

/** The sky-boats, and the Gull Riders' own boat. */
export type BoatColour = 'red' | 'blue' | 'yellow' | 'gulls';
export const boatArt = (colour: BoatColour) => file(`boat-${colour}`);

export type Background = 'island' | 'sky' | 'race';
const wideAndSmall = (name: string, theme: ThemeId = 'sky') => {
  const wide = theme === 'sky' ? file(name) : file(`${theme}/${name}`);
  return { wide, small: (theme === 'sky' ? file(`${name}-800`) : file(`${theme}/${name}-800`)) ?? wide };
};
/** A background: the full-size one and a smaller copy for phones (either may be missing: an island not painted yet
 * shows its stand-in sky colours instead). */
export const backgroundArt = (id: Background, theme: ThemeId = 'sky'): { wide?: string; small?: string } => wideAndSmall(`bg-${id}`, theme);

/** The weather card on the turn report (WEATHER), full-size and small. */
export const weatherArt = (id: string) => wideAndSmall(`weather-${id}`);
/** The resting island at night, the season's end, and the Hall of the Skies. */
export type Scene = 'night' | 'season' | 'hall' | 'landmark';
export const sceneArt = (id: Scene, theme: ThemeId = 'sky') => {
  const own = theme === 'sky' ? null : wideAndSmall(`scene-${id}`, theme);
  return own?.wide ? own : wideAndSmall(`scene-${id === 'landmark' ? 'season' : id}`);
};

/** The Sky Lighthouse at stage 1 to 4 (LIGHTHOUSE), on the Grand Isle. */
export const lighthouseArt = (stage: number, theme: ThemeId = 'sky') => {
  const n = Math.min(4, Math.max(1, stage));
  // Each island's own landmark (Aurora Beacon, Great Sandcastle ...); none until it's painted (the drawn one shows).
  return theme === 'sky' ? file(`lighthouse-${n}`) : file(`${theme}/landmark-${n}`);
};

/** A Sky Keeper portrait (320 px), or its 96 px copy for small places. */
export const keeperArt = (id: string, small = false) => (KEEPERS.includes(id) ? file(`keepers/${id}${small ? '-96' : ''}`) : undefined);

/** Every picture file the game has, for checking against the list. */
export function allArtFiles(): string[] {
  return Object.keys(FILES);
}
