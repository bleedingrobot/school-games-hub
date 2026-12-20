/**
 * Is Rail Builder in the hub at all? On for pupils from the day it went live (20 Dec 2026 NZ). `VITE_RAILS_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class
 * (it starts on).
 */
const RAILS_ON = true;

export const railsOn = (): boolean => RAILS_ON || import.meta.env.VITE_RAILS_ON === 'true';
