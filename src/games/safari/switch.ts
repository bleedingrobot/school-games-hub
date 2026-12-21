/**
 * Is Snap Safari in the hub at all? On for pupils from 21 Dec 2026 (James: new games go live switched on). The card still hides until the teacher's switch is on for the class (it starts on).
 */
const SAFARI_ON = true;

export const safariOn = (): boolean => SAFARI_ON || import.meta.env.VITE_SAFARI_ON === 'true';
