/**
 * Deepglow's paintings (docs/DEEPGLOW-PLAN.md stage 3; the list is also in docs/plans/deepglow/CONTRACT.md "Art files"). Every
 * picture is optional: the canvas draws a code stand-in (tiles.ts, sprites.ts, items.ts) until a picture has loaded, so a missing
 * or slow file never breaks a screen. Vite turns each file into its own URL; a picture downloads only when something first asks.
 *
 * Files under art/paint/ (all .webp; painted 18 Dec 2026, docs/deepglow-art):
 *   back/map.webp, back/map-800.webp          the cave map behind the floor path               (screenUrl)
 *   back/camp.webp, back/camp-800.webp        the camp: the Smith's forge by a glowing pool     (screenUrl)
 *   back/title.webp, back/title-800.webp      behind How to play, the hero pick and the results (screenUrl)
 *   tiles/<cave>-floor.webp                   one floor diamond, 2:1 (128 x 64), per cave:      (tilePicture)
 *   tiles/<cave>-wall.webp                    one wall block, 128 wide, top diamond + two faces  (tilePicture)
 *                                             <cave> is mossglow, crystal or ember
 *   heroes/knight.webp, heroes/mage.webp, heroes/guardian.webp
 *                                             the three heroes standing, facing down-right       (SpriteName)
 *   critters/slime.webp, critters/bat.webp, critters/hopper.webp, critters/crab.webp, critters/wisp.webp,
 *   critters/imp.webp, critters/bones.webp, critters/archer.webp
 *                                             the Gloomlings, facing down-right
 *   bosses/king.webp, bosses/wyrm.webp, bosses/golem.webp
 *                                             the Mushroom King, the Crystal Wyrm, the Ember Golem
 *   back/play-<cave>.webp                    the dim far-off cave behind a floor (cave mossglow, crystal or ember)
 *   props/chest.webp, props/chest-open.webp   a treasure chest shut and open
 *   props/smith.webp                          the Smith at camp: a weta blacksmith beside his anvil
 *   props/door.webp                           a rune door (shut; an open door is drawn as an empty arch)
 *   props/stairs.webp                         the glowing stairs down
 *   items/<slot>-<tier>.webp                  a loot icon, square: slot weapon, armour or charm; tier 1 to 4 (12 files)
 *   guide/pip.webp                            Pip the glow-worm's face (speech bubble)
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];

export const screenUrl = (name: 'map' | 'camp' | 'title', small = false): string | undefined =>
  (small && artUrl(`back/${name}-800`)) || artUrl(`back/${name}`);

export type CaveName = 'mossglow' | 'crystal' | 'ember';
export const CAVE_NAMES: readonly CaveName[] = ['mossglow', 'crystal', 'ember'];
export const caveName = (cave: number): CaveName => CAVE_NAMES[Math.max(0, Math.min(2, cave - 1))];

export type SpriteName =
  | `heroes/${string}` | `critters/${string}` | `bosses/${string}` | `items/${string}`
  | `back/play-${CaveName}`
  | 'props/smith' | 'props/chest' | 'props/chest-open' | 'props/door' | 'props/stairs' | 'guide/pip'
  | `tiles/${CaveName}-floor` | `tiles/${CaveName}-wall`;

const cache = new Map<string, HTMLImageElement | null>();

/** A loaded picture ready to draw, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
export function picture(path: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = cache.get(path);
  if (img === undefined) {
    const url = artUrl(path);
    if (!url) {
      cache.set(path, null);
      return null;
    }
    img = new Image();
    img.decoding = 'async';
    img.src = url;
    cache.set(path, img);
  }
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/** Starts downloading the pictures a floor needs, so they are ready when the hero gets there. */
export function preload(paths: readonly string[]): void {
  for (const p of paths) picture(p);
}
