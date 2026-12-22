/**
 * Is Toybox Crew in the hub at all? On for pupils since it merged (22 Dec 2026 NZ). `VITE_TOYBOX_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const TOYBOX_ON = true;

export const toyboxOn = (): boolean => TOYBOX_ON || import.meta.env.VITE_TOYBOX_ON === 'true';
