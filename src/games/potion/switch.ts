/**
 * Is Potion Shop in the hub at all? (docs/POTION-PLAN.md) `VITE_POTION_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher has the game on for the class (on for every class to start).
 */
const POTION_ON = true; // on for pupils 29 Nov 2026 NZ

export const potionOn = (): boolean => POTION_ON || import.meta.env.VITE_POTION_ON === 'true';
