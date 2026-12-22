/**
 * Is Capy Duel in the hub at all? On for pupils from the day it merged (23 Dec 2026 NZ). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const CAPY_ON = true;

export const capyOn = (): boolean => CAPY_ON || import.meta.env.VITE_CAPY_ON === 'true';
