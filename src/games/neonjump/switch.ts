/**
 * Is Neon Jump in the hub at all? Off while it is being built. `VITE_NEONJUMP_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const NEONJUMP_ON = false;

export const neonjumpOn = (): boolean => NEONJUMP_ON || import.meta.env.VITE_NEONJUMP_ON === 'true';
