/**
 * Is Menagerie in the hub at all? Off until the go-live check is done. `VITE_MENAGERIE_ON=true` in .env.local shows it on
 * your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const MENAGERIE_ON = false;

export const menagerieOn = (): boolean => MENAGERIE_ON || import.meta.env.VITE_MENAGERIE_ON === 'true';
