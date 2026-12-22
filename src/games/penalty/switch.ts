/**
 * Is Penalty Shootout in the hub at all? On for pupils since it merged (22 Dec 2026 NZ). `VITE_PENALTY_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const PENALTY_ON = true;

export const penaltyOn = (): boolean => PENALTY_ON || import.meta.env.VITE_PENALTY_ON === 'true';
