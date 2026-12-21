/**
 * Is Roadster Flip in the hub at all? On for pupils since it went live (21 Dec 2026 NZ). `VITE_ROADSTER_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const ROADSTER_ON = true;

export const roadsterOn = (): boolean => ROADSTER_ON || import.meta.env.VITE_ROADSTER_ON === 'true';
