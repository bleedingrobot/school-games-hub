/**
 * Is Hot Air in the hub at all? On for pupils since it went live (21 Dec 2026 NZ). `VITE_HOTAIR_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const HOTAIR_ON = true;

export const hotairOn = (): boolean => HOTAIR_ON || import.meta.env.VITE_HOTAIR_ON === 'true';
