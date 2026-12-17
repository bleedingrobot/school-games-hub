/**
 * Reel Bay's paintings (James paints them on the gaming PC, docs/REEL-ART-PLAN.md). Every picture is optional: the canvas
 * and the small drawn pictures (drawKit.ts, renderer.ts) are the stand-ins until a painting has loaded, so a missing or slow
 * file never breaks a screen. Vite turns each file into its own URL; a picture downloads only when something first asks.
 *
 * Expected files under art/paint/ (all .webp, none exist yet; names listed in docs/reel-art/config.json):
 *   spot-wharf, spot-beach, spot-rocks, spot-harbour, spot-deep   the fishing backdrops, edge to edge (sky, shore and sea)
 *   dock-bay                                                       the whole bay on the Dock screen
 *   stand, shed                                                    Aunty Moana's fish stand and Tama's tackle shed
 *   fish-<id>                                                      one portrait per fish (22), for the catch card and fish log
 *   gus, moana, tama                                               the gull guide, the fish buyer and the shopkeeper
 *   float, rod, gull-fly                                           the float, the rod (upright, tip at the top) and the flying gulls
 */
const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (name: string): string | undefined => FILES[`./art/paint/${name}.webp`];

const cache = new Map<string, HTMLImageElement | null>();

/** A loaded picture ready to draw on a canvas, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
export function picture(name: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = cache.get(name);
  if (img === undefined) {
    const url = artUrl(name);
    if (!url) {
      cache.set(name, null);
      return null;
    }
    img = new Image();
    img.decoding = 'async';
    img.src = url;
    cache.set(name, img);
  }
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/** Starts downloading pictures so they are ready when drawn. */
export function preload(names: readonly string[]): void {
  for (const n of names) picture(n);
}

/** The fishing backdrop for a spot, as a picture name. */
export const spotArt = (spot: string): string => `spot-${spot}`;
export const fishArt = (id: string): string => `fish-${id}`;
