/**
 * Is Harvest Hollow in the hub at all? (docs/HOLLOW-PLAN.md) `VITE_HOLLOW_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher has the game on for the class (on for every class to start).
 */
const HOLLOW_ON = false;

export const hollowOn = (): boolean => HOLLOW_ON || import.meta.env.VITE_HOLLOW_ON === 'true';
