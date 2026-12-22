/**
 * Is Snowball Siege in the hub at all? On for pupils since it merged (23 Dec 2026 NZ). `VITE_SIEGE_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SIEGE_ON = true;

export const siegeOn = (): boolean => SIEGE_ON || import.meta.env.VITE_SIEGE_ON === 'true';
