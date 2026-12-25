/**
 * Literacy on the hub: pupils pick Maths or Literacy after they sign in (James, 26 Dec 2026). Off for pupils until James has
 * tried it: while the switch is off only teachers see it, and pupils go straight to the maths home page as before.
 */
const LITERACY_ON = false;

export const literacyOpenTo = (role: string | undefined) =>
  role === 'teacher' || LITERACY_ON || import.meta.env.VITE_LITERACY_ON === 'true';
