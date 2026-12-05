/**
 * PAT data card (rulers, jugs, graphs, tables): the right answer from what the screen shows. The reading is in the picture,
 * so this reads the figure's numbers (the marks, the bars, the rows) and does the plain arithmetic a pupil would.
 */
type Fig = { kind?: string; tool?: string; from?: number; to?: number; level?: number; type?: string; labels?: string[]; values?: number[] };

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
/** "Monday" as the graph labels it ("Mon"); names and fruit are the same on the graph. */
const onGraph = (word: string, labels: string[]) => labels.find((l) => l === word || DAYS.some((d) => d === word && d.startsWith(l)));

export function oracle(key: string, parts: string[], _prompt: string | undefined, figure?: unknown): number | null {
  if (!key.startsWith('scale:') && !key.startsWith('graph:')) return null;
  const f = (figure ?? {}) as Fig;
  if (key.startsWith('scale:')) {
    if (f.kind !== 'scale') return NaN;
    if (f.tool === 'ruler') return parts[2] === 'cm long' ? (f.to ?? NaN) - (f.from ?? NaN) : NaN;
    return parts[2] === 'mL of water' ? (f.level ?? NaN) : NaN;
  }
  if (f.kind !== 'graph' || !f.labels || !f.values) return NaN;
  const labels = f.labels;
  const valueOf = (word: string) => {
    const l = onGraph(word, labels);
    return l === undefined ? NaN : f.values![labels.indexOf(l)];
  };
  if (key === 'graph:more') {
    const a = /^(\w+) \w+$/.exec(parts[0]);
    const b = / than (\w+)$/.exec(parts[2]);
    return a && b ? valueOf(a[1]) - valueOf(b[1]) : NaN;
  }
  if (key === 'graph:key2') {
    // The figure's values are the amounts; the pictures are those over the key (2 each), counted back up in 2s.
    const a = /^(\w+) \w+$/.exec(parts[0]);
    return a ? (valueOf(a[1]) / 2) * 2 : NaN;
  }
  if (key === 'graph:table') {
    const m = /(fewer|more) than (\d+)/.exec(parts[1]);
    if (!m) return NaN;
    const t = Number(m[2]);
    return f.values.filter((v) => (m[1] === 'fewer' ? v < t : v > t)).length;
  }
  return null; // graph:most taps a label: data.picks.ts
}
