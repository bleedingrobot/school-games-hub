/**
 * Is Snack Hole in the hub at all? Off until it is checked live. `VITE_SNACK_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SNACK_ON = false;

export const snackOn = (): boolean => SNACK_ON || import.meta.env.VITE_SNACK_ON === 'true';
