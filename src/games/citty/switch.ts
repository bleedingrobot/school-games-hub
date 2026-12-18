/**
 * Is Citty in the hub at all? Off for pupils until it is checked live. `VITE_CITTY_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const CITTY_ON = false;

export const cittyOn = (): boolean => CITTY_ON || import.meta.env.VITE_CITTY_ON === 'true';
