/**
 * Is Hearthlight solo in the hub at all? Off until the game is built and checked (docs/HEARTHLIGHT-PLAN.md stage 3).
 * `VITE_HEARTHLIGHT_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until the teacher's
 * switch is on for the class (it starts on).
 */
const HEARTHLIGHT_ON = false;

export const hearthlightOn = (): boolean => HEARTHLIGHT_ON || import.meta.env.VITE_HEARTHLIGHT_ON === 'true';
