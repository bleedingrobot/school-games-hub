/**
 * Is Tiny Town in the hub at all? `VITE_TINYTOWN_ON=true` in .env.local shows it on your own computer. Even when on, the card
 * hides until the teacher switches the game on for the class.
 */
const TINYTOWN_ON = true; // on for pupils 18 Dec 2026 NZ

export const tinytownOn = (): boolean => TINYTOWN_ON || import.meta.env.VITE_TINYTOWN_ON === 'true';
