/**
 * Is the Claw Machine in the hub at all? Off until the go-live check is done. `VITE_CLAW_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const CLAW_ON = true;

export const clawOn = (): boolean => CLAW_ON || import.meta.env.VITE_CLAW_ON === 'true';
