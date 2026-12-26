import { createElement } from 'react';
import type { GameDefinition } from './types';
import { POWER_CLASH_ON } from './power-clash/switch';
import { DRAGON_MATHS_ON } from './lord/switch';
import { CLAN_QUEST_ON } from './clans/switch';
import { WORD_GAMES } from '../literacy/games';

export { POWER_CLASH_ON, DRAGON_MATHS_ON, CLAN_QUEST_ON };

/**
 * Every game on the hub, found by folder: each `src/games/<id>/index.tsx` default-exports its GameDefinition, with
 * `order` (its place on the home page, lower first) and `on` (its code switch). So a new game never edits this file.
 * The Foundational skills games come last, in the order young children learn the maths (James, 10 Nov 2026): count, see
 * small numbers (Quick looks, placed on the home page after Robin), parts of a number, bonds to 10, doubles, teen numbers,
 * making ten, equals, skip counting, tens and ones, the number line, then equal rows. A new early game picks an `order`
 * between the two games its maths sits between; any other new game takes 10 more than the highest.
 */
const FOUND = import.meta.glob<GameDefinition>('./*/index.tsx', { eager: true, import: 'default' });
const EVERY: GameDefinition[] = Object.values(FOUND)
  .filter((g): g is GameDefinition => !!g && typeof g === 'object' && typeof g.id === 'string')
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

/** The games with a home page card: those whose code switch is on. */
export const GAMES: GameDefinition[] = EVERY.filter((g) => g.on?.() ?? true);

/**
 * The word games (src/literacy/games.ts), for the lists of achievements, trophies and boards. They are not in GAMES, which is
 * the maths games: only somebody literacy is open to sees them (`useLiteracyOpen`; the database's hub_games.literacy).
 */
export const WORD_GAME_LIST: GameDefinition[] = WORD_GAMES.map(({ id, name, tagline, colours }, i) => ({
  id, name, tagline, colours, order: 9000 + i * 10, ranked: false, noBots: true, noHomeCard: true, Icon: () => createElement('span', { 'aria-hidden': true }, '📚'),
}));

/** Every game that can have saved games: the home page's, the ones whose code switch is off, and the word games (so they all have a name). */
export const ALL_GAMES: GameDefinition[] = [...GAMES, ...EVERY.filter((g) => !GAMES.includes(g)), ...WORD_GAME_LIST];

/** The hub's own achievement groups that are not games and have no card (migration 20261113000100: homework). */
export const HUB_ACHIEVEMENT_GROUPS: { id: string; name: string }[] = [
  { id: 'homework', name: 'Homework' },
  { id: 'quests', name: 'Class quests' },
  { id: 'avatar', name: 'My avatar' },
];

/** A game's name for lists of saved games, even for Power Clash while its card is off. Also names the hub's own groups. */
export const gameLabel = (id: string | undefined) =>
  ALL_GAMES.find((game) => game.id === id)?.name ?? HUB_ACHIEVEMENT_GROUPS.find((g) => g.id === id)?.name;

export function findGame(id: string | undefined): GameDefinition | undefined {
  return GAMES.find((game) => game.id === id);
}
