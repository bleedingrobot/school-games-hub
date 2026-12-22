/**
 * Is Block City Pizza Dash in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_PIZZA_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const PIZZA_ON = true;

export const pizzaOn = (): boolean => PIZZA_ON || import.meta.env.VITE_PIZZA_ON === 'true';
