/**
 * Is Cinderwatch in the hub at all? `VITE_CINDERWATCH_ON=true` in .env.local shows it on your own computer. Even when on, the
 * card hides until the teacher switches the game on for the class.
 */
const CINDERWATCH_ON = false;

export const cinderwatchOn = (): boolean => CINDERWATCH_ON || import.meta.env.VITE_CINDERWATCH_ON === 'true';
