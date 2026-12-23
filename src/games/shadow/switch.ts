/**
 * Is Shadow Shift in the hub at all? On for pupils since it went live (23 Dec 2026 NZ). `VITE_SHADOW_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SHADOW_ON = true;

export const shadowOn = (): boolean => SHADOW_ON || import.meta.env.VITE_SHADOW_ON === 'true';
