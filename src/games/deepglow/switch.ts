/**
 * Is Deepglow in the hub at all? Off until the switch-on PR (docs/DEEPGLOW-PLAN.md stage 2). `VITE_DEEPGLOW_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const DEEPGLOW_ON = false;

export const deepglowOn = (): boolean => DEEPGLOW_ON || import.meta.env.VITE_DEEPGLOW_ON === 'true';
