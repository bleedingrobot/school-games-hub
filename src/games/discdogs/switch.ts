/**
 * Is Disc Dogs in the hub at all? Off until it goes live. `VITE_DISCDOGS_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const DISCDOGS_ON = false;

export const discdogsOn = (): boolean => DISCDOGS_ON || import.meta.env.VITE_DISCDOGS_ON === 'true';
