/**
 * Is Dungeon Scoundrel in the hub at all? On for pupils since it went live (24 Dec 2026 NZ). `VITE_SCOUNDREL_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const SCOUNDREL_ON = true;

export const scoundrelOn = (): boolean => SCOUNDREL_ON || import.meta.env.VITE_SCOUNDREL_ON === 'true';
