/**
 * Is Paper Plane in the hub at all? On for pupils from when it went live (20 Dec 2026 NZ). `VITE_PLANE_ON=true` in .env.local shows it on your own
 * computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const PLANE_ON = true;

export const planeOn = (): boolean => PLANE_ON || import.meta.env.VITE_PLANE_ON === 'true';
