/**
 * Is Paper Boat in the hub at all? Off until it is checked live. `VITE_BOAT_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BOAT_ON = false;

export const boatOn = (): boolean => BOAT_ON || import.meta.env.VITE_BOAT_ON === 'true';
