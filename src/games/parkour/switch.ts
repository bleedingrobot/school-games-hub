/**
 * Is Parkour Universe in the hub at all? On from the start (James, 21 Dec 2026 NZ: new games go live switched on).
 * Even when on, the card hides if the teacher turns the game off for the class (it starts on).
 */
const PARKOUR_ON = true;

export const parkourOn = (): boolean => PARKOUR_ON || import.meta.env.VITE_PARKOUR_ON === 'true';
