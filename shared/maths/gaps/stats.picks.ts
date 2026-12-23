/** gapStats card: each tap checked against the picture's own numbers. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void;
type Fig = { labels?: string[]; values?: number[] };

/** The choice that fits is the right one, and no other choice does. */
function only(right: string, wrong: string[], fits: (label: string) => boolean) {
  if (!fits(right)) throw new Error(`${right} is not right`);
  const also = wrong.filter(fits);
  if (also.length) throw new Error(`also right: ${also.join(', ')}`);
}

const at = (f: Fig, label: string) => {
  const i = f.labels?.indexOf(label) ?? -1;
  if (i < 0) throw new Error(`${label} is not on the graph`);
  return f.values![i];
};

/** The most (tallest, hottest) or the fewest (coldest), by what the question asks. */
const extreme: Check = (_parts, prompt, right, wrong, figure) => {
  const f = figure as Fig;
  const low = /\b(fewest|coldest)\b/.test(prompt);
  if (!low && !/\b(most|hottest)\b/.test(prompt)) throw new Error(`prompt says ${prompt}`);
  const best = low ? Math.min(...f.values!) : Math.max(...f.values!);
  only(right, wrong, (l) => at(f, l) === best);
};

export const PICK_CHECKS: Record<string, Check> = {
  'pgraph:most': extreme,
  'linegr:when': extreme,
  'barread:which': (_parts, prompt, right, wrong, figure) => {
    const n = Number(/\d+/.exec(prompt)?.[0]);
    only(right, wrong, (l) => at(figure as Fig, l) === n);
  },
  'grptab:row': (_parts, prompt, right, wrong) => {
    const x = Number(/\d+/.exec(prompt)?.[0]);
    only(right, wrong, (l) => {
      const [lo, hi] = l.split(' to ').map(Number);
      return x >= lo && x <= hi;
    });
  },
};
