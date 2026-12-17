/**
 * Is Cozy Island in the hub at all? Off until it is checked live. `VITE_COZY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const COZY_ON = false;

export const cozyOn = (): boolean => COZY_ON || import.meta.env.VITE_COZY_ON === 'true';
