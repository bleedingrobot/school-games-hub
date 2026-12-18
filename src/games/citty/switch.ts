/**
 * Is Citty in the hub at all? On for pupils since 18 Dec 2026 NZ. `VITE_CITTY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const CITTY_ON = true;

export const cittyOn = (): boolean => CITTY_ON || import.meta.env.VITE_CITTY_ON === 'true';
