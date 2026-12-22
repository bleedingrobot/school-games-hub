/**
 * Is Spellbound Orbit in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_ORBIT_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const ORBIT_ON = true;

export const orbitOn = (): boolean => ORBIT_ON || import.meta.env.VITE_ORBIT_ON === 'true';
