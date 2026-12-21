/**
 * Is Hot Air in the hub at all? Off until it is checked live (docs/HOTAIR-PLAN.md stage 3). `VITE_HOTAIR_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class
 * (it starts on).
 */
const HOTAIR_ON = false;

export const hotairOn = (): boolean => HOTAIR_ON || import.meta.env.VITE_HOTAIR_ON === 'true';
