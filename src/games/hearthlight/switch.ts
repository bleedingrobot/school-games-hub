/**
 * Is Hearthlight solo in the hub at all? On for pupils since 18 Dec 2026 NZ.
 * `VITE_HEARTHLIGHT_ON=true` in .env.local shows it on your own computer. Even when on, the card hides until the teacher's
 * switch is on for the class (it starts on).
 */
const HEARTHLIGHT_ON = true;

export const hearthlightOn = (): boolean => HEARTHLIGHT_ON || import.meta.env.VITE_HEARTHLIGHT_ON === 'true';
