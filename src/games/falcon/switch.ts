/**
 * Is Falcon Flight in the hub at all? Off until the main thread turns it on after the merge (docs/game-guide/8-going-live.md).
 * `VITE_FALCON_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until the teacher switches
 * the game on for the class.
 */
const FALCON_ON = false;

export const falconOn = (): boolean => FALCON_ON || import.meta.env.VITE_FALCON_ON === 'true';
