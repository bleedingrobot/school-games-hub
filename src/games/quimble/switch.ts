/**
 * Is Quimbleshaw in the hub at all? On for pupils since it went live (20 Dec 2026 NZ). `VITE_QUIMBLE_ON=true` in .env.local shows it on your own
 * computer while it's off.
 */
const QUIMBLE_ON = true;

export const quimbleOn = (): boolean => QUIMBLE_ON || import.meta.env.VITE_QUIMBLE_ON === 'true';
