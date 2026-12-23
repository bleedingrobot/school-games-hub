/**
 * Is Fold in the hub at all? On for pupils since it went live (23 Dec 2026 NZ). `VITE_FOLD_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const FOLD_ON = true;

export const foldOn = (): boolean => FOLD_ON || import.meta.env.VITE_FOLD_ON === 'true';
