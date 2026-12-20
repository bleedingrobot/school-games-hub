/**
 * Is Blocky Survivors in the hub at all? Off until it is checked live. `VITE_BLOCKY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BLOCKY_ON = false;

export const blockyOn = (): boolean => BLOCKY_ON || import.meta.env.VITE_BLOCKY_ON === 'true';
