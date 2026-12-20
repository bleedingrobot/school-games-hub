/**
 * Is Deep Salvage in the hub at all? Off until it is checked live. `VITE_SALVAGE_ON=true` in .env.local shows it on your
 * own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SALVAGE_ON = false;

export const salvageOn = (): boolean => SALVAGE_ON || import.meta.env.VITE_SALVAGE_ON === 'true';
