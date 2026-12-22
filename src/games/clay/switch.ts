/**
 * Is Clay Brigade in the hub at all? On for pupils since it went live (21 Dec 2026 NZ). `VITE_CLAY_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const CLAY_ON = true;

export const clayOn = (): boolean => CLAY_ON || import.meta.env.VITE_CLAY_ON === 'true';
