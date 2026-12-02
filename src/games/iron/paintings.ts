/**
 * Iron Thunder's paintings on its screens (docs/IRON-ART-PLAN.md): the landing and podium paintings behind the menus,
 * each car's portrait, the 4 cups and the Iron Crown, the 10 weapon icons and Chief. Only the address of each file is
 * bundled; a picture is fetched when a screen shows it. The skies and loading screens belong to each track (looks.ts).
 */
import landing from './art/paint/landing/landing.webp';
import landingSmall from './art/paint/landing/landing-800.webp';
import podium from './art/paint/podium/podium.webp';
import podiumSmall from './art/paint/podium/podium-800.webp';
import chief from './art/paint/chief/chief.webp';

const CARS = import.meta.glob<string>('./art/paint/cars/*.webp', { eager: true, query: '?url', import: 'default' });
const CUPS = import.meta.glob<string>('./art/paint/cups/*.webp', { eager: true, query: '?url', import: 'default' });
const WEAPONS = import.meta.glob<string>('./art/paint/weapons/*.webp', { eager: true, query: '?url', import: 'default' });

/** A full-window painting: the 1600 px file, and the 800 px copy for phones. */
export interface Wide {
  big: string;
  small: string;
}
export const LANDING: Wide = { big: landing, small: landingSmall };
export const PODIUM: Wide = { big: podium, small: podiumSmall };
export const CHIEF = chief;

/** A car's portrait (`small` for the car buttons); undefined for a car with no painting. */
export const carArt = (id: string, small = false): string | undefined => CARS[`./art/paint/cars/${id}${small ? '-small' : ''}.webp`];
/** A cup's painting by cup id, or 'crown' for the Iron Crown. */
export const cupArt = (id: string, small = false): string | undefined => CUPS[`./art/paint/cups/${id}${small ? '-small' : ''}.webp`];
export const weaponArt = (id: string): string | undefined => WEAPONS[`./art/paint/weapons/${id}.webp`];

/** The `srcSet` for a full-window painting. */
export const wideSet = (w: Wide) => `${w.small} 800w, ${w.big} 1600w`;

/** The Ladder Stripe paint's picture (Century Club), once painted: art/paint/cars/century-stripe.webp. */
export const stripeArt = (): string | undefined => CARS['./art/paint/cars/century-stripe.webp'];
