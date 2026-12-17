/**
 * Is Reel Bay in the hub at all? On for pupils since 18 Dec 2026 NZ.
 * `VITE_REEL_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until the teacher switches
 * the game on for the class.
 */
const REEL_ON = true;

export const reelOn = (): boolean => REEL_ON || import.meta.env.VITE_REEL_ON === 'true';
