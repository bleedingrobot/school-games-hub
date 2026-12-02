/**
 * Century Club paintings (docs/century-art/config.json, `src/century/art/`). Only the addresses are bundled; until a
 * picture is painted it is undefined and the page keeps its drawn gradients.
 */
const FILES = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const centuryArt = (name: string): string | undefined => FILES[`./art/${name}.webp`];

/** A backdrop behind the page, darkened so white words stay easy to read. */
export function backdrop(name: string, shade = 'rgba(12, 8, 40, 0.55)'): { backgroundImage: string; backgroundSize: string; backgroundPosition: string } | undefined {
  const art = centuryArt(`${name}-800`) && typeof window !== 'undefined' && window.innerWidth <= 800 ? centuryArt(`${name}-800`) : centuryArt(name);
  return art ? { backgroundImage: `linear-gradient(${shade}, ${shade}), url(${art})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined;
}
