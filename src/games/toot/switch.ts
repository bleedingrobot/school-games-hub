/**
 * Is Toot Together in the hub at all? On for pupils from the day it merged (22 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const TOOT_ON = true;

export const tootOn = (): boolean => TOOT_ON || import.meta.env.VITE_TOOT_ON === 'true';
