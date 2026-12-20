/**
 * Is Little Lines in the hub at all? On for pupils from the day it went live (20 Dec 2026 NZ). `VITE_LINES_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class
 * (it starts on).
 */
const LINES_ON = true;

export const linesOn = (): boolean => LINES_ON || import.meta.env.VITE_LINES_ON === 'true';
