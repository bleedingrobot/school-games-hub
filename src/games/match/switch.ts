/**
 * Is Musical Match Saga in the hub at all? On for pupils since it went live (20 Dec 2026 NZ). `VITE_MATCH_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const MATCH_ON = true;

export const matchOn = (): boolean => MATCH_ON || import.meta.env.VITE_MATCH_ON === 'true';
