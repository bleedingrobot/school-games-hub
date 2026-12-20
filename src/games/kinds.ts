import type { DashboardGroup, GameDefinition, GameKind } from './types';

/**
 * The home page's side menu (James, 20 Dec 2026, option D in docs/plans/home-side-menu/PLAN.md): the games sorted by how they play,
 * one type at a time. My games, Training and All games are added around these by the page itself.
 */
export const GAME_KINDS: { kind: GameKind; title: string; emoji: string }[] = [
  { kind: 'class', title: 'Play with your class', emoji: '📺' },
  { kind: 'early', title: 'Early years', emoji: '🐣' },
  { kind: 'build', title: 'Build & grow', emoji: '🏗️' },
  { kind: 'race', title: 'Race & fly', emoji: '🏎️' },
  { kind: 'action', title: 'Action & adventure', emoji: '⚔️' },
  { kind: 'puzzle', title: 'Puzzles & chill', emoji: '🧩' },
  { kind: 'board', title: 'Board & card games', emoji: '♟️' },
];

/** A game's type when it doesn't say (a new game still gets listed somewhere sensible). */
const FROM_GROUP: Record<DashboardGroup, GameKind> = {
  foundational: 'early',
  'no-maths': 'board',
  'easy-maths': 'action',
  'complex-maths': 'build',
};

export function kindOf(game: Pick<GameDefinition, 'kind' | 'group'>): GameKind | undefined {
  return game.kind ?? (game.group ? FROM_GROUP[game.group] : undefined);
}
