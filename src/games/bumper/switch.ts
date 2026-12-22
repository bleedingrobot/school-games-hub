/**
 * Is Bumper Car Battle in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_BUMPER_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BUMPER_ON = true;

export const bumperOn = (): boolean => BUMPER_ON || import.meta.env.VITE_BUMPER_ON === 'true';
