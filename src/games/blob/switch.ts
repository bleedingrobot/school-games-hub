/**
 * Is Blob Knight in the hub at all? On for pupils since it went live (22 Dec 2026 NZ). `VITE_BLOB_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BLOB_ON = true;

export const blobOn = (): boolean => BLOB_ON || import.meta.env.VITE_BLOB_ON === 'true';
