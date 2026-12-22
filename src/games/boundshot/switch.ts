/**
 * Is Boundshot in the hub at all? On for pupils since it merged (docs/BOUNDSHOT-PLAN.md). `VITE_BOUNDSHOT_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BOUNDSHOT_ON = true;

export const boundshotOn = (): boolean => BOUNDSHOT_ON || import.meta.env.VITE_BOUNDSHOT_ON === 'true';
