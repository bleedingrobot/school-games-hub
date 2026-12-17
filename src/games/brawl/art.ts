/**
 * Bolt Brawlers' paintings (James paints them on the gaming PC in the evening, docs/BRAWL-ART-PLAN.md). Every picture is
 * optional: the canvas draws a code stand-in (renderer.ts, sprites.ts) until a picture has loaded, so a missing or slow file
 * never breaks a screen. Vite turns each file into its own URL; a picture downloads only when something first asks for it.
 *
 * Expected files under art/paint/ (all .webp):
 *   back/ladder.webp, back/ladder-800.webp      the Neon Tower ladder's backdrop   (screenUrl)
 *   back/garage.webp, back/garage-800.webp      the Garage                         (screenUrl)
 *   back/results.webp, back/results-800.webp    behind the results                 (screenUrl)
 *   arena/rookie-yard.webp, arena/neon-city.webp, arena/sky-tower.webp (+ -800)  the fight's backdrop per league (arenaUrl)
 *   rivals/1.webp ... rivals/12.webp            each rival's portrait (ladder card, versus screen) (rivalUrl)
 *   hero/robot.webp                             the pupil's robot portrait (versus screen, garage)
 *   guide/sue.webp                              Sprocket Sue the garage mechanic (speech bubble)
 *   parts/<hero|1..12>/{head,body,glove,boot}.webp  each fighter's painted parts, drawn on the moving skeleton (sprites.ts);
 *                                               the hero's are white and tinted to the paint colour (docs/brawl-parts-art)
 *   (the two trophies are in src/avatar/art/trophies, from docs/brawl-trophies-art)
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];

export const screenUrl = (name: 'ladder' | 'garage' | 'results', small = false): string | undefined =>
  (small && artUrl(`back/${name}-800`)) || artUrl(`back/${name}`);

const ARENAS = ['rookie-yard', 'neon-city', 'sky-tower'] as const;
/** A league's painted arena (1 to 3). */
export const arenaUrl = (league: number, small = false): string | undefined => {
  const name = ARENAS[Math.max(0, Math.min(2, league - 1))];
  return (small && artUrl(`arena/${name}-800`)) || artUrl(`arena/${name}`);
};
/** A rival's painted portrait (1 to 12). */
export const rivalUrl = (n: number): string | undefined => artUrl(`rivals/${n}`);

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

/** The painted arena of a league as a loaded picture, or null. */
export const arenaPicture = (league: number): HTMLImageElement | null => picture(`arena/${ARENAS[Math.max(0, Math.min(2, league - 1))]}`);

/** Starts downloading pictures, so they are ready when the fight needs them. */
export function preload(paths: readonly string[]): void {
  for (const p of paths) picture(p);
}
