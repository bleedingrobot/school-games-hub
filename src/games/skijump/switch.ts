/**
 * Is Extreme Ski Jumping in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_SKIJUMP_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SKIJUMP_ON = true;

export const skijumpOn = (): boolean => SKIJUMP_ON || import.meta.env.VITE_SKIJUMP_ON === 'true';
