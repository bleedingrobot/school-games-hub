/**
 * Is Kitchen Sync in the hub at all? On for pupils from the day it merged (23 Dec 2026). Even when on, the card hides until the
 * teacher's switch is on for the class (it starts on).
 */
const KITCHEN_ON = true;

export const kitchenOn = (): boolean => KITCHEN_ON || import.meta.env.VITE_KITCHEN_ON === 'true';
