/**
 * Is Wobble Rush in the hub at all? On from the start (James, 21 Dec 2026: every new game goes live switched on).
 * `VITE_WOBBLE_ON=true` in .env.local shows it on your own computer if this is ever turned off. Even when on, the card
 * hides until the teacher's switch is on for the class (it starts on).
 */
const WOBBLE_ON = true;

export const wobbleOn = (): boolean => WOBBLE_ON || import.meta.env.VITE_WOBBLE_ON === 'true';
