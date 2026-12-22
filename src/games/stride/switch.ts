/**
 * Is Iron Stride in the hub at all? On for pupils since 22 Dec 2026 NZ. `VITE_STRIDE_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const STRIDE_ON = true;

export const strideOn = (): boolean => STRIDE_ON || import.meta.env.VITE_STRIDE_ON === 'true';
