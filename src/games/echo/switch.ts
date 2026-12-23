/**
 * Is Echo Cave in the hub at all? On for pupils since it went live (23 Dec 2026 NZ). `VITE_ECHO_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const ECHO_ON = true;

export const echoOn = (): boolean => ECHO_ON || import.meta.env.VITE_ECHO_ON === 'true';
