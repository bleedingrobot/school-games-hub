/**
 * Is Boost Ball in the hub at all? `VITE_BOOSTBALL_ON=true` in .env.local shows it on your own computer. Even when on, the card
 * hides until the teacher switches the game on for the class.
 */
const BOOSTBALL_ON = false;

export const boostballOn = (): boolean => BOOSTBALL_ON || import.meta.env.VITE_BOOSTBALL_ON === 'true';
