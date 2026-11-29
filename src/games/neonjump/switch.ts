/**
 * Is Neon Jump in the hub at all? On for pupils since 29 Nov 2026. `VITE_NEONJUMP_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const NEONJUMP_ON = true; // on for pupils 29 Nov 2026 NZ

export const neonjumpOn = (): boolean => NEONJUMP_ON || import.meta.env.VITE_NEONJUMP_ON === 'true';
