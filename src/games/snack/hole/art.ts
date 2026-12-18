/**
 * The hub's paintings for Snack Hole (docs/SNACK-ART-PLAN.md, docs/snack-art/config.json): a painted icon for each shop
 * card and a postcard for each map. Found by file name; a picture not painted yet falls back to the original's emoji, so
 * the game never waits for art.
 */
import { h } from './ui/dom';

const ICONS = import.meta.glob<string>('../art/icons/*.webp', { eager: true, query: '?url', import: 'default' });
const MAPS = import.meta.glob<string>('../art/maps/*-800.webp', { eager: true, query: '?url', import: 'default' });

const find = (all: Record<string, string>, file: string) => Object.entries(all).find(([path]) => path.endsWith(`/${file}.webp`))?.[1] ?? null;

/** The painted shop icon for an upgrade, ability or Dark Matter id, or the emoji when it isn't painted. */
export function shopIcon(id: string, emoji: string): string | HTMLElement {
  const url = find(ICONS, id);
  return url ? h('img', { class: 'sn-card-img', src: url, alt: '', draggable: 'false' }) : emoji;
}

/** The painted postcard for a map, or the emoji when it isn't painted. */
export function mapIcon(id: string, emoji: string): string | HTMLElement {
  const url = find(MAPS, `${id}-800`);
  return url ? h('img', { class: 'sn-card-img sn-card-img--map', src: url, alt: '', draggable: 'false' }) : emoji;
}
