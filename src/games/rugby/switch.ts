/**
 * Is Rugby Goal Kick in the hub at all? Off until it has been checked live (then a switch-on PR). `VITE_RUGBY_ON=true` in
 * .env.local shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class
 * (it starts on).
 */
const RUGBY_ON = false;

export const rugbyOn = (): boolean => RUGBY_ON || import.meta.env.VITE_RUGBY_ON === 'true';
