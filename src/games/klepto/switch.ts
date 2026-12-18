/**
 * Is KleptoKitty in the hub at all? Off until it is checked live. `VITE_KLEPTO_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const KLEPTO_ON = false;

export const kleptoOn = (): boolean => KLEPTO_ON || import.meta.env.VITE_KLEPTO_ON === 'true';
