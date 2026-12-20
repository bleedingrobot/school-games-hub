/**
 * Is Thrill Park in the hub at all? `VITE_THRILL_ON=true` in .env.local shows it on your own computer. Even when on, the card
 * hides until the teacher switches the game on for the class.
 */
const THRILL_ON = true; // on for pupils since it went live (20 Dec 2026 NZ)

export const thrillOn = (): boolean => THRILL_ON || import.meta.env.VITE_THRILL_ON === 'true';
