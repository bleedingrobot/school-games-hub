/**
 * Which of Pip's first-time tips a pupil has had (words.ts PIP). Nothing is saved for this: a tip counts as seen once the save
 * shows the pupil has done the thing (so an old save works as it is), and during a session the screens remember what they showed
 * (useSeenKinds). Keys: chest, door, stairs, skills, potion, health, boss (PlayScreen) and camp, loot, shop (Camp).
 */
import { bossesBeaten, floorsCleared, type Progress } from '../../../shared/deepglow/collection';

/** The tips already had, from what the pupil has done. */
export function hintsSeenFrom(p: Omit<Progress, 'ask'>): string[] {
  const out: string[] = [];
  if (p.chests > 0) out.push('chest');
  if (floorsCleared(p) > 0) out.push('door', 'stairs', 'camp');
  if (p.runs >= 2) out.push('skills');
  if (p.runs >= 3) out.push('potion', 'health');
  if (bossesBeaten(p) > 0) out.push('boss');
  if (p.upgrades > 0) out.push('shop');
  return out;
}
