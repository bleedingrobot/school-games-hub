/**
 * Is Snap Safari in the hub at all? Off until it is checked live (docs/SAFARI-PLAN.md). `VITE_SAFARI_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SAFARI_ON = false;

export const safariOn = (): boolean => SAFARI_ON || import.meta.env.VITE_SAFARI_ON === 'true';
