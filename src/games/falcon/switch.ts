/**
 * Is Falcon Flight in the hub at all? On for pupils since 17 Dec 2026. `VITE_FALCON_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const FALCON_ON = true; // on for pupils 17 Dec 2026 NZ

export const falconOn = (): boolean => FALCON_ON || import.meta.env.VITE_FALCON_ON === 'true';
