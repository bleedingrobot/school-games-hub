/**
 * Is Demolition Derby in the hub at all? On for pupils since it went live (21 Dec 2026 NZ). `VITE_DERBY_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const DERBY_ON = true;

export const derbyOn = (): boolean => DERBY_ON || import.meta.env.VITE_DERBY_ON === 'true';
