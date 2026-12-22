/**
 * Is Maze Duel in the hub at all? On for pupils since it merged. Even when on, the card hides until the teacher's switch is on
 * for the class (it starts on).
 */
const MAZE_DUEL_ON = true;

export const mazeDuelOn = (): boolean => MAZE_DUEL_ON || import.meta.env.VITE_MAZEDUEL_ON === 'true';
