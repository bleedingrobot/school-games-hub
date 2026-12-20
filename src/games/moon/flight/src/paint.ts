/**
 * School Games Hub: lander paint. The gold foil is free; each other colour needs one right maths answer the first time
 * it is worn (the hub asks, src/hub.ts). Which colours are owned and worn is kept in the game's own save, with the rest of
 * its progress; it decides nothing that counts.
 */
import type { KitStorage } from './kit/storage';

export const PAINT_KEY = 'moon-touchdown:paint';

export interface Paint {
  id: string;
  name: string;
  colour: string;
}

export const PAINTS: readonly Paint[] = [
  { id: 'gold', name: 'Gold foil', colour: '#e2a93c' },
  { id: 'silver', name: 'Silver', colour: '#c9d1dc' },
  { id: 'red', name: 'Rocket red', colour: '#e0483e' },
  { id: 'blue', name: 'Sky blue', colour: '#4aa3ff' },
  { id: 'green', name: 'Fern green', colour: '#3fbf6a' },
  { id: 'purple', name: 'Galaxy purple', colour: '#9a5cf0' },
  { id: 'pink', name: 'Bubblegum', colour: '#ff7fbf' },
];

export interface PaintSave {
  owned: string[];
  wear: string;
}

export function loadPaint(store: KitStorage): PaintSave {
  const raw = store.get<unknown>(PAINT_KEY, null) as Partial<PaintSave> | null;
  const owned = Array.isArray(raw?.owned) ? raw.owned.filter((id): id is string => typeof id === 'string' && PAINTS.some((p) => p.id === id)) : [];
  if (!owned.includes('gold')) owned.unshift('gold');
  const wear = typeof raw?.wear === 'string' && owned.includes(raw.wear) ? raw.wear : 'gold';
  return { owned, wear };
}

export function savePaint(store: KitStorage, p: PaintSave): void {
  store.set(PAINT_KEY, p);
}

export const paintColour = (id: string): string => (PAINTS.find((p) => p.id === id) ?? PAINTS[0]!).colour;
