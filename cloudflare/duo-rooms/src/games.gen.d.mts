// What scripts/duo-games.mjs writes to games.gen.mjs (which isn't in git), so the typecheck needs no built file.
import type { DuoRules } from '../../../shared/duo/types';

export const GAMES: Record<string, DuoRules>;
