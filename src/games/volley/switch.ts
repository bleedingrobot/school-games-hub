/**
 * Is Blobby Beach Volley in the hub at all? On for pupils since it merged (23 Dec 2026 NZ). `VITE_VOLLEY_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const VOLLEY_ON = true;

export const volleyOn = (): boolean => VOLLEY_ON || import.meta.env.VITE_VOLLEY_ON === 'true';
