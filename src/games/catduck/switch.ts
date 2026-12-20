/**
 * Is CatDuck Pinball in the hub at all? On for pupils since it went live (20 Dec 2026 NZ). `VITE_CATDUCK_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const CATDUCK_ON = true;

export const catduckOn = (): boolean => CATDUCK_ON || import.meta.env.VITE_CATDUCK_ON === 'true';
