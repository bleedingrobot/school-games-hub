/**
 * Which words count, and which can be made from the tiles. words.txt has two lines: everyday words (used for hints and to
 * check there is always a word to find), then the rest that also count. From SCOWL's British and Australian lists up to
 * size 60, 3 to 10 letters, with rude words taken out by hand and some kupu Māori and Kiwi words added.
 * The letter-count search is adapted from Lexicell (MIT, LICENSE-lexicell.txt).
 */
export interface Dictionary {
  has: (word: string) => boolean;
  /** Everyday words that can be made from these tile texts ("b", "igh"…), each tile used once. */
  find: (tiles: readonly string[]) => string[];
}

const A = 97;
const maskOf = (word: string) => {
  let mask = 0;
  for (let i = 0; i < word.length; i++) mask |= 1 << (word.charCodeAt(i) - A);
  return mask;
};

export function makeDictionary(text: string): Dictionary {
  const [everyday, more] = text.trim().split('\n').map((line) => line.split(' '));
  const all = new Set([...everyday, ...(more ?? [])]);
  const masks = everyday.map(maskOf);

  const fits = (word: string, counts: Uint8Array) => {
    const left = counts.slice();
    for (let i = 0; i < word.length; i++) {
      const c = word.charCodeAt(i) - A;
      if (left[c] === 0) return false;
      left[c]--;
    }
    return true;
  };

  return {
    has: (word) => all.has(word),
    find(tiles) {
      const letters = tiles.filter((t) => t.length === 1);
      const teams = tiles.filter((t) => t.length > 1);
      const counts = new Uint8Array(26);
      for (const l of letters) counts[l.charCodeAt(0) - A]++;
      const letterMask = maskOf(letters.join(''));
      const whole = letterMask | maskOf(teams.join(''));
      return everyday.filter((word, i) => {
        if (masks[i] & ~whole) return false;
        if (!(masks[i] & ~letterMask) && fits(word, counts)) return true;
        return teams.some((team) => word.includes(team) && fits(word.replace(team, ''), counts));
      });
    },
  };
}

let loading: Promise<Dictionary> | null = null;
/** Loaded once, when a battle is opened. A failed load can be tried again. */
export function loadDictionary(): Promise<Dictionary> {
  loading ??= import('./words.txt?raw').then((m) => makeDictionary(m.default)).catch((e: unknown) => {
    loading = null;
    throw e;
  });
  return loading;
}
