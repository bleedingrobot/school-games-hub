/**
 * Is Disc Dogs in the hub at all? On for pupils from the day it went live (21 Dec 2026 NZ; James: new games go live
 * switched on). `VITE_DISCDOGS_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until
 * the teacher's switch is on for the class (it starts on).
 */
const DISCDOGS_ON = true;

export const discdogsOn = (): boolean => DISCDOGS_ON || import.meta.env.VITE_DISCDOGS_ON === 'true';
