/**
 * Is Valor Party in the hub at all? On for pupils since 23 Dec 2026 NZ. `VITE_VALOR_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const VALOR_ON = true;

export const valorOn = (): boolean => VALOR_ON || import.meta.env.VITE_VALOR_ON === 'true';
