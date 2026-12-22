/**
 * Is Magnet Mates in the hub at all? On for pupils from the day it merged (22 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const MATES_ON = true;

export const matesOn = (): boolean => MATES_ON || import.meta.env.VITE_MATES_ON === 'true';
