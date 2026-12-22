// The few numbers the drawing code reads, from the game's own rules (shared/capy/config.ts).
import { FIGHT, KINDS } from '../../../../shared/capy/config';

const kit = (k) => ({ swing: { reach: k.reach, arcDegrees: (k.arc * 180) / Math.PI } });
export const CONFIG = { kits: { noodle: kit(KINDS.noodle), pillow: kit(KINDS.pillow) }, fighter: { moveSpeed: FIGHT.speed } };
