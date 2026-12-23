/**
 * Is Five Lands in the hub at all? On for pupils from the day it merged (24 Dec 2026 NZ). `VITE_LANDS_ON=true` in .env.local shows
 * it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const LANDS_ON = true;

export const landsOn = (): boolean => LANDS_ON || import.meta.env.VITE_LANDS_ON === 'true';
