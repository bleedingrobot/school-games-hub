/**
 * Painted pictures of the island's fish, birds, dishes and plants (docs/cozy-collect-art/config.json, painted on James's
 * PC). Filed by folder and a slug of the name ("Rainbow Trout" -> fish/rainbow-trout.webp). A picture not painted yet
 * gives null, and the journal keeps its old colour swatch.
 */
const FILES = import.meta.glob('../art/{fish,birds,dishes,plants,scenes}/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export type ArtFolder = 'fish' | 'birds' | 'dishes' | 'plants' | 'scenes';

export const artSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function islandPicture(folder: ArtFolder, name: string): string | null {
  return FILES[`../art/${folder}/${artSlug(name)}.webp`] ?? null;
}

/** A small round picture for a journal row or toast; `unknown` shows it as a dark shape (not found yet). */
export function pictureEl(folder: ArtFolder, name: string, unknown = false): HTMLImageElement | null {
  const url = islandPicture(folder, name);
  if (!url) return null;
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  img.decoding = 'async';
  img.loading = 'lazy';
  img.className = 'ci-pic' + (unknown ? ' ci-pic--unknown' : '');
  return img;
}
