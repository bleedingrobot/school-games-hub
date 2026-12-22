/**
 * Is Ember Rescue in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_EMBER_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const EMBER_ON = true;

export const emberOn = (): boolean => EMBER_ON || import.meta.env.VITE_EMBER_ON === 'true';
