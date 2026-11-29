/**
 * Neon Jump's paintings (made on James's gaming PC, docs/neonjump-art/config.json; tidied into art/paint/). Every picture
 * is optional: the canvas draws a code stand-in until a picture has loaded, so a missing or slow file never breaks a
 * screen. Vite turns each file into its own URL; a picture downloads only when something first asks for it.
 */
import { LEVELS } from '../../../shared/neonjump/levels';

const FILES = import.meta.glob('./art/paint/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artUrl = (path: string): string | undefined => FILES[`./art/paint/${path}.webp`];

/** Each level's backdrop file name (the world's name in lower case). */
export const BACKDROPS: Record<string, string> = {
  '1': 'boot-up', '2': 'data-stream', '3': 'byte-bridges', '4': 'laser-lanes', '5': 'glitch-factory',
  '6': 'firewall-falls', '7': 'magnet-mines', '8': 'cloud-server', '9': 'virus-maze', '10': 'the-core',
};

/** A level's backdrop: the 800 px copy for small screens, the full one otherwise. */
export function backdropUrl(level: string, small = false): string | undefined {
  const name = BACKDROPS[level] ?? BACKDROPS[LEVELS[0].id];
  return (small && artUrl(`back/${name}-800`)) || artUrl(`back/${name}`);
}

export const screenUrl = (name: 'map' | 'workshop', small = false): string | undefined =>
  (small && artUrl(`back/${name}-800`)) || artUrl(`back/${name}`);

export type SpriteName =
  | 'hero/bitbot' | 'hero/bitbot-jump' | 'enemies/drone' | 'enemies/crawler' | 'enemies/glitch-king' | 'enemies/mega-core'
  | 'items/bit' | 'items/chip' | 'items/gear' | 'items/core' | 'things/station' | 'things/portal';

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

/** Starts downloading the pictures a level needs, so they are ready when the robot gets there. */
export function preload(paths: readonly string[]): void {
  for (const p of paths) picture(p);
}
