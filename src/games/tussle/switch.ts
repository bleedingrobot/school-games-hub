/**
 * Is Tower Tussle in the hub at all? On for pupils from the day it merged (23 Dec 2026 NZ). `VITE_TUSSLE_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const TUSSLE_ON = true;

export const tussleOn = (): boolean => TUSSLE_ON || import.meta.env.VITE_TUSSLE_ON === 'true';
