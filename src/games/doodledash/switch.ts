/**
 * Is Doodle Dash in the hub at all? On for pupils from the day it merged (23 Dec 2026 NZ). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const DASH_ON = true;

export const doodledashOn = (): boolean => DASH_ON || import.meta.env.VITE_DOODLEDASH_ON === 'true';
