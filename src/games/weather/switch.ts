/**
 * Is Tiny Weather in the hub at all? On for pupils since it went live (23 Dec 2026 NZ). `VITE_WEATHER_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const WEATHER_ON = true;

export const weatherOn = (): boolean => WEATHER_ON || import.meta.env.VITE_WEATHER_ON === 'true';
