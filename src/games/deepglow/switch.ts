/**
 * Is Deepglow in the hub at all? On for pupils since 18 Dec 2026 NZ. `VITE_DEEPGLOW_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const DEEPGLOW_ON = true;

export const deepglowOn = (): boolean => DEEPGLOW_ON || import.meta.env.VITE_DEEPGLOW_ON === 'true';
