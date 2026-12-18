/**
 * Citty's painted pictures (docs/citty-art/config.json, painted on James's PC). Portraits for the story cards and fights
 * are found by name (art/portraits/<who>.webp); one not painted yet gives null and the screen shows an emoji instead.
 */
const FILES = import.meta.glob('./art/{portraits,scenes}/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const portrait = (who: string): string | null => FILES[`./art/portraits/${who}.webp`] ?? null;
export const scene = (name: string): string | null => FILES[`./art/scenes/${name}.webp`] ?? null;
