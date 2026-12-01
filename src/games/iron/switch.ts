/**
 * Is Iron Thunder in the hub at all? OFF until Stage 5 (docs/IRON-PLAN.md, section 14); the preview at preview/iron
 * plays it meanwhile. `VITE_IRON_ON=true` in .env.local shows it on your own computer once Stage 3 registers the game.
 */
const IRON_ON = false;

export const ironOn = (): boolean => IRON_ON || import.meta.env.VITE_IRON_ON === 'true';
