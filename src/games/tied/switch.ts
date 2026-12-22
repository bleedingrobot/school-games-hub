/**
 * Is Tied Together in the hub at all? On for pupils from the day it merged (22 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const TIED_ON = true;

export const tiedOn = (): boolean => TIED_ON || import.meta.env.VITE_TIED_ON === 'true';
