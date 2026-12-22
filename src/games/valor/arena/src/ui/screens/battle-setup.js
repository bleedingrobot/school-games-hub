// Picks the difficulty and the boss definition a battle or result screen works with.
import { BOSS_BY_ID } from '../../data/bosses.js';
import { DIFFICULTY_NORMAL } from '../../data/hard.js';
import { isHard, resolveBossDef } from '../../game/difficulty.js';
import { battleDifficulty } from '../../game/progression.js';
import { rushBossDef } from '../../game/rush.js';

export function battleSetup(save, { bossId, difficulty: asked, rush }) {
  const base = BOSS_BY_ID[rush ? rush.bossId : bossId];
  if (rush) return { difficulty: DIFFICULTY_NORMAL, boss: rushBossDef(base, save.teamLevel, rush.n) };
  const difficulty = battleDifficulty(save, base.id, asked);
  return { difficulty, boss: resolveBossDef(base, { difficulty, teamLevel: save.teamLevel }) };
}

// The first Normal go at a boss: Hard and Boss Rush never show the one-time cards.
export const isFirstAttempt = (save, bossId, difficulty) => !isHard(difficulty) && save.bosses[bossId].attempts === 0;
