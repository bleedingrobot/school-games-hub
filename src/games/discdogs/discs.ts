/**
 * Disc Dogs' disc designs (docs/DISCDOGS-PLAN.md). public/discdogs/game.js DISCS draws the same list in the game. The
 * Classic disc is free; each other one needs one right answer. Which discs a pupil owns and which one is picked live in
 * the game's own save (localStorage `zoomies-discs` and `zoomies-disc`), so the server saves them with the rest.
 */
export interface Disc {
  id: string;
  name: string;
  /** The main colour and the shine (CSS colours for the picker's little disc). */
  main: string;
  light: string;
  look?: 'stripe' | 'rainbow' | 'glow';
}

export const DISCS: readonly Disc[] = [
  { id: 'classic', name: 'Classic Red', main: '#ff5a4a', light: '#ffa090' },
  { id: 'ocean', name: 'Ocean Blue', main: '#2f8cff', light: '#9cd0ff' },
  { id: 'lime', name: 'Lime Zinger', main: '#6fd23a', light: '#c8f59a' },
  { id: 'sunny', name: 'Sunny Yellow', main: '#ffc928', light: '#fff0a0' },
  { id: 'grape', name: 'Grape Fizz', main: '#9a5cff', light: '#d6b8ff' },
  { id: 'candy', name: 'Candy Stripe', main: '#ff6fb5', light: '#ffffff', look: 'stripe' },
  { id: 'rainbow', name: 'Rainbow', main: '#ff5a4a', light: '#ffffff', look: 'rainbow' },
  { id: 'gold', name: 'Golden Glow', main: '#e8b54f', light: '#fff3b0', look: 'glow' },
];

/** Discs that need a right answer (all but the Classic). */
export const DISCS_TO_UNLOCK = DISCS.length - 1;

const OWNED_KEY = 'zoomies-discs';
const PICKED_KEY = 'zoomies-disc';

/** The discs this pupil owns (the Classic always). */
export function ownedDiscs(storage: Storage): string[] {
  let list: unknown = [];
  try {
    list = JSON.parse(storage.getItem(OWNED_KEY) ?? '[]');
  } catch {
    list = [];
  }
  const ids = new Set(DISCS.map((d) => d.id));
  return ['classic', ...(Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string' && ids.has(v) && v !== 'classic') : [])];
}

export function pickedDisc(storage: Storage): string {
  const id = storage.getItem(PICKED_KEY) ?? 'classic';
  return ownedDiscs(storage).includes(id) ? id : 'classic';
}

export function ownDisc(storage: Storage, id: string): void {
  const owned = new Set(ownedDiscs(storage));
  owned.add(id);
  owned.delete('classic');
  storage.setItem(OWNED_KEY, JSON.stringify([...owned]));
}

export function pickDisc(storage: Storage, id: string): void {
  storage.setItem(PICKED_KEY, id);
}
