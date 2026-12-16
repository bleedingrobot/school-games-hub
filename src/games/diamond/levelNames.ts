/** What a level is called on screen: "Level 3", "Cavern 4" (levels 11 to 20), "Bed 5" (21 to 30) or "Asteroid 2" (31 to 40). */
import { LAST_BED, LAST_CAVERN, LAST_LEVEL, isAsteroid, isBed, isCavern } from '../../../shared/diamond/config';

export const levelName = (n: number) => (isAsteroid(n) ? `Asteroid ${n - LAST_BED}` : isBed(n) ? `Bed ${n - LAST_CAVERN}` : isCavern(n) ? `Cavern ${n - LAST_LEVEL}` : `Level ${n}`);
/** The number shown on a level's stone: its own count within its dig. */
export const levelNumber = (n: number) => (isAsteroid(n) ? n - LAST_BED : isBed(n) ? n - LAST_CAVERN : isCavern(n) ? n - LAST_LEVEL : n);
