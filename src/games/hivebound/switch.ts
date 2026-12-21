/**
 * Is Hivebound in the hub at all? On for pupils from when it went live (21 Dec 2026 NZ). `VITE_HIVEBOUND_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it
 * starts on).
 */
const HIVEBOUND_ON = true;

export const hiveboundOn = (): boolean => HIVEBOUND_ON || import.meta.env.VITE_HIVEBOUND_ON === 'true';
