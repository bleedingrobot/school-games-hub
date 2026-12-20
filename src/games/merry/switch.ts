/**
 * Is Merry’s Big Escape in the hub at all? Off until it is checked live. `VITE_MERRY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const MERRY_ON = false;

export const merryOn = (): boolean => MERRY_ON || import.meta.env.VITE_MERRY_ON === 'true';
