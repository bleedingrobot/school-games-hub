/**
 * Is Mini Golf in the hub at all? On for pupils from when it went live (20 Dec 2026 NZ). `VITE_GOLF_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const GOLF_ON = true;

export const golfOn = (): boolean => GOLF_ON || import.meta.env.VITE_GOLF_ON === 'true';
