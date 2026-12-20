/**
 * The hub's paintings for Spout Town (docs/SPOUT-ART-PLAN.md, docs/spout-art/config.json): a painted icon for each shop
 * card and a postcard for each map. Found by file name. To keep the published site small, Snack Hole's own paintings are
 * used where they show no hole (all 7 map postcards and the plain shop icons in SNACK_ICONS); only the rest are painted
 * for Spout Town. A picture not painted yet falls back to the original's emoji, so the game never waits for art.
 */
import { h } from './ui/dom';

const ICONS = import.meta.glob<string>('../art/icons/*.webp', { eager: true, query: '?url', import: 'default' });
const SNACK = import.meta.glob<string>('../../snack/art/icons/*.webp', { eager: true, query: '?url', import: 'default' });
const MAPS = import.meta.glob<string>('../../snack/art/maps/*-800.webp', { eager: true, query: '?url', import: 'default' });

/** Snack Hole icons that fit Spout Town as they are (coins, clock, chart, flame, golden cone, moon vault, bolt, gift, star burst). */
const SNACK_ICONS = new Set(['cashValue', 'roundTime', 'growth', 'combo', 'golden', 'offline', 'dash', 'headStart', 'hawking']);

const find = (all: Record<string, string>, file: string) => Object.entries(all).find(([path]) => path.endsWith(`/${file}.webp`))?.[1] ?? null;

/** The painted shop icon for an upgrade, ability or Stardust id, or the emoji when it isn't painted. */
export function shopIcon(id: string, emoji: string): string | HTMLElement {
  const url = find(ICONS, id) ?? (SNACK_ICONS.has(id) ? find(SNACK, id) : null);
  return url ? h('img', { class: 'spt-card-img', src: url, alt: '', draggable: 'false' }) : emoji;
}

/** The painted postcard for a map (Snack Hole's: they show the places, not the hole), or the emoji. */
export function mapIcon(id: string, emoji: string): string | HTMLElement {
  const url = find(MAPS, `${id}-800`);
  return url ? h('img', { class: 'spt-card-img spt-card-img--map', src: url, alt: '', draggable: 'false' }) : emoji;
}
