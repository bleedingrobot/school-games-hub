/**
 * Is Saucer Snatch in the hub at all? On for pupils since 22 Dec 2026 NZ. `VITE_SAUCER_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SAUCER_ON = true;

export const saucerOn = (): boolean => SAUCER_ON || import.meta.env.VITE_SAUCER_ON === 'true';
