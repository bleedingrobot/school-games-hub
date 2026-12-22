import type { HubGame } from './hubGame';

/**
 * Every game's hub file, found by folder (shared/<id>/hub.ts), oldest first: nobody edits a list to add a game.
 * For the website, the previews and the tests only. `import.meta.glob` is Vite's, so a server function must not import this
 * (scripts/build-functions.mjs refuses to build one that does).
 */
const FOUND = import.meta.glob<HubGame>('./*/hub.ts', { eager: true, import: 'default' });

export const HUB_GAMES: readonly HubGame[] = Object.values(FOUND).sort((a, b) => a.newFrom.localeCompare(b.newFrom) || a.id.localeCompare(b.id));

/** The class switch column of a game with a hub file: `<id>_enabled`, with - as _. */
export const switchColumnFor = (id: string): string => `${id.replaceAll('-', '_')}_enabled`;
