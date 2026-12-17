/**
 * Is Bolt Brawlers in the hub at all? Off while it is being built (docs/BRAWL-PLAN.md). `VITE_BRAWL_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher switches the game on for the class.
 */
const BRAWL_ON = false;

export const brawlOn = (): boolean => BRAWL_ON || import.meta.env.VITE_BRAWL_ON === 'true';
