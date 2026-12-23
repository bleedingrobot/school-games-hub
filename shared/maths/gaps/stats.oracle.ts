/** gapStats card: the right answer from the picture's numbers and the words on screen, by plain arithmetic. */
type Fig = { kind?: string; type?: string; n?: number; labels?: string[]; values?: number[]; a?: number[]; b?: number[] };

const KEYS = /^(tally|pgraph|pmore|barread|dotplot|twobar|grptab|linegr):/;

/** The words a child would link to each label on a graph. */
const WORDS: Record<string, string> = {
  Dogs: 'dogs', Cats: 'cats', Fish: 'fish', Birds: 'birds', Apples: 'apples', Pears: 'pears', Kiwis: 'kiwis', Plums: 'plums',
  Red: 'red', Blue: 'blue', Green: 'green', Pink: 'pink', Tag: 'tag', Swim: 'swimming', Golf: 'golf', Rugby: 'rugby', Car: 'car', Bus: 'bus',
  Walk: 'walk', Bike: 'bike', Apple: 'apples', Banana: 'bananas', Kiwi: 'kiwis', Grape: 'grapes', Dog: 'dog', Cat: 'cat', Bird: 'bird',
  Ball: 'ball', Rope: 'skipping', Netball: 'netball', Hockey: 'hockey', Touch: 'touch',
};
/** Two-group graphs use these words for their labels. */
const TWO: Record<string, string> = { ...WORDS, Dog: 'dogs', Cat: 'cats' };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

/** Where in `labels` the label named in `text` is. */
const named = (text: string, labels: string[], words = WORDS) => {
  const hits = labels.map((l, i) => (new RegExp(`\\b${words[l]}\\b`).test(text) ? i : -1)).filter((i) => i >= 0);
  return hits.length === 1 ? hits[0] : -1;
};

export function oracle(key: string, parts: string[], prompt: string | undefined, figure?: unknown): number | null {
  if (!KEYS.test(key)) return null;
  const f = (figure ?? {}) as Fig;
  const values = f.values ?? [];
  const labels = f.labels ?? [];
  const sum = values.reduce((a, v) => a + v, 0);
  const at = (i: number) => (i >= 0 ? values[i] : NaN);
  switch (key) {
    case 'tally:read':
      return f.n ?? NaN;
    case 'tally:group':
      return Math.floor((f.n ?? NaN) / 5);
    case 'pgraph:count':
      return at(named(parts[1], labels));
    case 'barread:value':
      // A pet question says "have a dog": the labels are singular.
      return at(named(parts[1], labels));
    case 'pmore:more': {
      const [a, b] = parts[1].split(' than ');
      return at(named(a, labels)) - at(named(b, labels));
    }
    case 'pmore:total':
      return sum;
    case 'dotplot:count': {
      const x = /\d+/.exec(parts[1])?.[0];
      return at(labels.indexOf(x ?? ''));
    }
    case 'dotplot:most': {
      const top = Math.max(...values);
      return values.filter((v) => v === top).length === 1 ? Number(labels[values.indexOf(top)]) : NaN;
    }
    case 'dotplot:total':
      return sum;
    case 'twobar:read':
    case 'twobar:more': {
      const year = /Year (5|6) pupils/.exec(parts[1])?.[1];
      const i = named(parts[1], labels, TWO);
      if (!year || i < 0) return NaN;
      const [mine, other] = year === '5' ? [f.a![i], f.b![i]] : [f.b![i], f.a![i]];
      return key === 'twobar:read' ? mine : mine - other;
    }
    case 'grptab:count':
      return at(labels.indexOf(/\d+ to \d+/.exec(parts[1])?.[0] ?? ''));
    case 'linegr:read':
    case 'linegr:change': {
      const found = (prompt ?? '').match(/\d+ (?:[ap]m|noon)|\w+day\b/g) ?? [];
      const spots = found.map((w) => at(labels.indexOf(DAYS.includes(w) ? w.slice(0, 3) : w)));
      if (key === 'linegr:read') return spots.length === 1 ? spots[0] : NaN;
      return spots.length === 2 ? spots[1] - spots[0] : NaN;
    }
    default:
      return null; // the picks: stats.picks.ts
  }
}
