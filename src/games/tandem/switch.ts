/**
 * Is Tandem Drift in the hub at all? On for pupils from the day it merged (23 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const TANDEM_ON = true;

export const tandemOn = (): boolean => TANDEM_ON || import.meta.env.VITE_TANDEM_ON === 'true';
