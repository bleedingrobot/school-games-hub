/** The painted sky behind each world (docs/bashers-art/config.json). One not painted yet is simply missing: the arena then shows its own sky colours. */
import type { WorldId } from '../engine/arenas';

const files = import.meta.glob<string>('./worlds/*.webp', { eager: true, query: '?url', import: 'default' });
export const SKIES = Object.fromEntries(Object.entries(files).filter(([f]) => !f.endsWith('-800.webp')).map(([f, url]) => [f.slice(9, -5), url])) as Partial<Record<WorldId, string>>;
export const SMALL_SKIES = Object.fromEntries(Object.entries(files).filter(([f]) => f.endsWith('-800.webp')).map(([f, url]) => [f.slice(9, -9), url])) as Partial<Record<WorldId, string>>;
