/**
 * Is Booster Draft in the hub at all? On for pupils from the day it merged (23 Dec 2026 NZ). `VITE_BOOSTER_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BOOSTER_ON = true;

export const boosterOn = (): boolean => BOOSTER_ON || import.meta.env.VITE_BOOSTER_ON === 'true';
