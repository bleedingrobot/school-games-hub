/**
 * Is Egg Attack in the hub at all? On for pupils from the day it merged (23 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const EGG_ON = true;

export const eggOn = (): boolean => EGG_ON || import.meta.env.VITE_EGG_ON === 'true';
