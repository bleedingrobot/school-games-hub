/**
 * Is Spout Town in the hub at all? On for pupils since 18 Dec 2026 NZ. `VITE_SPOUT_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SPOUT_ON = false;

export const spoutOn = (): boolean => SPOUT_ON || import.meta.env.VITE_SPOUT_ON === 'true';
