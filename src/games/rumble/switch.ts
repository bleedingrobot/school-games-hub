/**
 * Is Rumblewild in the hub at all? On for pupils from the day it merged (24 Dec 2026 NZ). `VITE_RUMBLE_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const RUMBLE_ON = true;

export const rumbleOn = (): boolean => RUMBLE_ON || import.meta.env.VITE_RUMBLE_ON === 'true';
