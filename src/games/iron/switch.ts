/**
 * Is Iron Thunder in the hub at all? ON since Stage 5 (docs/IRON-PLAN.md, section 14). Set it back to false to take the
 * card away again (the teacher's switch on the Games tab is the gentler way, per class).
 */
const IRON_ON = true;

export const ironOn = (): boolean => IRON_ON || import.meta.env.VITE_IRON_ON === 'true';
