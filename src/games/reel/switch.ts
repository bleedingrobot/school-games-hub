/**
 * Is Reel Bay in the hub at all? Off until the main thread turns it on after the merge (docs/game-guide/8-going-live.md).
 * `VITE_REEL_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until the teacher switches
 * the game on for the class.
 */
const REEL_ON = false;

export const reelOn = (): boolean => REEL_ON || import.meta.env.VITE_REEL_ON === 'true';
