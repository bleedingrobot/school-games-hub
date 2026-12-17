/**
 * Falcon Flight's paintings (James paints them on the gaming PC in the evening, docs/FALCON-ART-PLAN.md). Every picture is
 * optional: the canvas draws a code stand-in (renderer.ts, sprites.ts) until a picture has loaded, so a missing or slow file
 * never breaks a screen. Vite turns each file into its own URL; a picture downloads only when something first asks for it.
 *
 * Expected files under art/paint/ (all .webp; none exist yet):
 *   back/map.webp, back/map-800.webp            the map's painted sea chart       (screenUrl)
 *   back/map-far.webp, back/map-far-800.webp    the Far Islands map's painted chart (screenUrl; falls back to the map's)
 *   back/hangar.webp, back/hangar-800.webp      the Hangar                         (screenUrl)
 *   back/results.webp, back/results-800.webp    behind the results                 (screenUrl)
 *   ground/sunny-bay.webp, ground/bush-ranges.webp, ground/fire-mountain.webp
 *                                               a tall seamless strip of painted ground, one per sector (groundUrl)
 *   ground/kelp-coast.webp, ground/thunder-plains.webp, ground/frozen-south.webp, ground/red-canyon.webp,
 *   ground/scrap-city.webp, ground/moonlight-bay.webp, ground/swarm-fortress.webp
 *                                               the Far Islands' strips, sectors 4 to 10 (groundUrl)
 *   hero/falcon.webp, hero/falcon-bank.webp     the plane (top view, nose up)      (SpriteName)
 *   hero/wingmate.webp
 *   hero/paint-ocean.webp, paint-storm, paint-snow, paint-sand, paint-rust, paint-night, paint-gold  (.webp, same size as falcon.webp:
 *                                               the plane's paint jobs, A.3; the plane in that paint)
 *   enemies/drone.webp, enemies/zig.webp, enemies/diver.webp, enemies/shooter.webp, enemies/mine.webp, enemies/carrier.webp
 *   enemies/tank.webp, enemies/boat.webp, enemies/turret.webp
 *   enemies/crab.webp, enemies/moa.webp, enemies/king.webp
 *   enemies/sub.webp, enemies/kite.webp, enemies/skater.webp, enemies/burrower.webp, enemies/fixer.webp, enemies/lantern.webp,
 *   enemies/shieldbot.webp                      the Far Islands robots (sub, skater and burrower are drawn as ground things)
 *   enemies/octopus.webp, enemies/stormkite.webp, enemies/walrus.webp, enemies/drill.webp, enemies/crane.webp, enemies/owl.webp,
 *   enemies/queen.webp                          the Far Islands bosses (whole body; their parts are drawn on top)
 *   items/rocket.webp                            a rocket from the Rocket pods
 *   items/crate.webp, items/star.webp
 *   map/<ground name>.webp                       each area's painted island on the map (islandUrl), 10
 *   guide/kea.webp                               Kea the kea parrot mechanic (shown in the speech bubble)
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];

export const screenUrl = (name: 'map' | 'map-far' | 'hangar' | 'results', small = false): string | undefined =>
  (small && artUrl(`back/${name}-800`)) || artUrl(`back/${name}`);

const GROUND_NAMES = [
  'sunny-bay', 'bush-ranges', 'fire-mountain', 'kelp-coast', 'thunder-plains', 'frozen-south', 'red-canyon', 'scrap-city', 'moonlight-bay', 'swarm-fortress',
] as const;
/** A sector's painted ground strip (1 to 10). */
/** A sector's painted map island (1 to 10), shown on its map panel instead of the drawn blob. */
export const islandUrl = (sector: number): string | undefined => artUrl(`map/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);
export const groundUrl = (sector: number): string | undefined => artUrl(`ground/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);


export type SpriteName =
  | 'hero/falcon' | 'hero/falcon-bank' | 'hero/wingmate'
  | 'enemies/drone' | 'enemies/zig' | 'enemies/diver' | 'enemies/shooter' | 'enemies/mine' | 'enemies/carrier'
  | 'enemies/tank' | 'enemies/boat' | 'enemies/turret' | 'enemies/crab' | 'enemies/moa' | 'enemies/king'
  | 'enemies/sub' | 'enemies/kite' | 'enemies/skater' | 'enemies/burrower' | 'enemies/fixer' | 'enemies/lantern' | 'enemies/shieldbot'
  | 'enemies/octopus' | 'enemies/stormkite' | 'enemies/walrus' | 'enemies/drill' | 'enemies/crane' | 'enemies/owl' | 'enemies/queen'
  | 'items/crate' | 'items/star' | 'items/rocket' | 'guide/kea' | `hero/paint-${string}`;

const cache = new Map<string, HTMLImageElement | null>();

/** A loaded picture ready to draw, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
/** A sector's painted ground strip as a loaded picture (1 to 10), or null. */
export const groundPicture = (sector: number): HTMLImageElement | null =>
  picture(`ground/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);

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

/** Starts downloading the pictures a wave needs, so they are ready when the plane gets there. */
export function preload(paths: readonly string[]): void {
  for (const p of paths) picture(p);
}
