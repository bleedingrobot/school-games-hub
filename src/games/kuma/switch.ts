/**
 * Is Kuma & Tora in the hub at all? On for pupils from the day it merged (22 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const KUMA_ON = true;

export const kumaOn = (): boolean => KUMA_ON || import.meta.env.VITE_KUMA_ON === 'true';
