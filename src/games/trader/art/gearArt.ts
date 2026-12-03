/**
 * Painted pictures for the Gear-shop specials and the bounty board's wanted posters (docs/plans/trader-flight/PLAN.md,
 * F.5 and F.6). Like art/paint.ts: each is optional, and the screens show an emoji or a drawn poster until it's there.
 * Files: ./paint/specials/<id>.webp (128 px, cut out) and ./paint/wanted/<id>.webp (portrait poster).
 */
const FILES = import.meta.glob('./paint/{specials,wanted}/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** A Gear-shop special's icon by its id ('missile', 'emp', 'decoy', 'capacitor'). */
export const specialArt = (id: string): string | undefined => FILES[`./paint/specials/${id}.webp`];

/** A wanted pirate's poster portrait by their id (shared/trader/bounty.ts). */
export const wantedArt = (id: string): string | undefined => FILES[`./paint/wanted/${id}.webp`];
