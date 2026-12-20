/**
 * Is Atelier Air Hockey in the hub at all? On for pupils since it went live (20 Dec 2026 NZ). `VITE_HOCKEY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const HOCKEY_ON = true;

export const hockeyOn = (): boolean => HOCKEY_ON || import.meta.env.VITE_HOCKEY_ON === 'true';
