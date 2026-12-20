/**
 * Is Doodle Drive in the hub at all? On for pupils from when it went live (20 Dec 2026 NZ). `VITE_DOODLE_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const DOODLE_ON = true;

export const doodleOn = (): boolean => DOODLE_ON || import.meta.env.VITE_DOODLE_ON === 'true';
