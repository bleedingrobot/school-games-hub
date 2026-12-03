/** Christmas Spirit paintings (docs/xmas-art/config.json). Only the addresses are bundled; a missing one is drawn instead. */
const FILES = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const find = (name: string) => FILES[`./art/${name}.webp`];

export const XMAS_BANNER = find('banner-800') ?? find('banner');
export const XMAS_BANNER_BIG = find('banner');
export const XMAS_TREE = find('tree');
export const XMAS_SLEIGH = find('sleigh');

/** A game's bauble, small (128 px) or full (320 px). */
export const baubleArt = (id: string, small = true): string | undefined => (small ? find(`bauble-${id}-small`) : undefined) ?? find(`bauble-${id}`);
