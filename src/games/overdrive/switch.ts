/**
 * Is Overdrive Riot in the hub at all? On for pupils since 22 Dec 2026 NZ. `VITE_OVERDRIVE_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const OVERDRIVE_ON = true;

export const overdriveOn = (): boolean => OVERDRIVE_ON || import.meta.env.VITE_OVERDRIVE_ON === 'true';
