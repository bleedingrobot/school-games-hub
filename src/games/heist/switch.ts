/**
 * Is Carrot Heist in the hub at all? On for pupils from the day it merged (23 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const HEIST_ON = true;

export const heistOn = (): boolean => HEIST_ON || import.meta.env.VITE_HEIST_ON === 'true';
