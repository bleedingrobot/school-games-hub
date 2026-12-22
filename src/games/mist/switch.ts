/**
 * Is Marble Mist in the hub at all? On for pupils from when it went live (22 Dec 2026 NZ). `VITE_MIST_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const MIST_ON = true;

export const mistOn = (): boolean => MIST_ON || import.meta.env.VITE_MIST_ON === 'true';
