/**
 * Is Rocket Cars in the hub at all? On for pupils since 22 Dec 2026 NZ. `VITE_ROCKETCARS_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const ROCKETCARS_ON = true;

export const rocketcarsOn = (): boolean => ROCKETCARS_ON || import.meta.env.VITE_ROCKETCARS_ON === 'true';
