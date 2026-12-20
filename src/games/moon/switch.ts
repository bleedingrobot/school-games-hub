/**
 * Is Moon Touchdown in the hub at all? Off until it has been checked live. `VITE_MOON_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const MOON_ON = false;

export const moonOn = (): boolean => MOON_ON || import.meta.env.VITE_MOON_ON === 'true';
