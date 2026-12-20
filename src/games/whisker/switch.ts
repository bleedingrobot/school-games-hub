/**
 * Is Whisker Trap in the hub at all? On for pupils since it went live (20 Dec 2026 NZ). `VITE_WHISKER_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const WHISKER_ON = true;

export const whiskerOn = (): boolean => WHISKER_ON || import.meta.env.VITE_WHISKER_ON === 'true';
