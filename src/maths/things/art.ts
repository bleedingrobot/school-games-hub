/**
 * Paintings of the everyday things in "A ball is shaped like a ?" (Year 1, shp1:solid; James, 4 Dec 2026), painted with
 * ComfyUI on James's gaming PC. One file per thing, named by the thing only (never the solid), with no words in it.
 */
import type { Thing } from '../../../shared/maths/pictures/types';

const FILES = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const thingArt = (thing: Thing): string | undefined => FILES[`./art/${thing}.webp`];
