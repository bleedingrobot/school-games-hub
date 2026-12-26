/** What Word Wizards remembers: houses lit, mornings brought, and mornings with every word right the first time. */
import type { SaveKind } from '../wordSaves';

export interface Wizard {
  words: number;
  mornings: number;
  perfect: number;
}
const key = (me: string) => `sgh-word-wizards-${me}`;
function read(me: string): Wizard | null {
  try {
    return JSON.parse(localStorage.getItem(key(me)) ?? 'null') as Wizard | null;
  } catch {
    return null;
  }
}
function write(me: string, save: Wizard) {
  try {
    localStorage.setItem(key(me), JSON.stringify(save));
  } catch {
    // Storage is full or blocked: the game still plays.
  }
}
export function addMorning(me: string, words: number, perfect: boolean) {
  const had = read(me) ?? { words: 0, mornings: 0, perfect: 0 };
  write(me, { words: had.words + words, mornings: had.mornings + 1, perfect: had.perfect + (perfect ? 1 : 0) });
}
export const wizardSave: SaveKind<Wizard> = {
  read,
  write,
  merge: (a, b) => ({ words: Math.max(a.words, b.words), mornings: Math.max(a.mornings, b.mornings), perfect: Math.max(a.perfect, b.perfect) }),
};
