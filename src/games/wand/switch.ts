/**
 * Is Wand Duel in the hub at all? On for pupils from the start (James, 21 Dec 2026: new games on by default). `VITE_WAND_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const WAND_ON = true;

export const wandOn = (): boolean => WAND_ON || import.meta.env.VITE_WAND_ON === 'true';
