/** PAT data card: "Which day had the least rain?" checked against the bar graph's own numbers. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void;

const most: Check = (_parts, prompt, right, wrong, figure) => {
  const f = figure as { kind?: string; type?: string; labels?: string[]; values?: number[] } | undefined;
  if (f?.kind !== 'graph' || f.type !== 'bar' || !f.labels || !f.values) throw new Error('no bar graph');
  const least = /\b(least|fewest)\b/.test(prompt);
  if (!least && !/\bmost\b/.test(prompt)) throw new Error(`prompt says ${prompt}`);
  const best = least ? Math.min(...f.values) : Math.max(...f.values);
  const at = (l: string) => f.values![f.labels!.indexOf(l)];
  if (at(right) !== best) throw new Error(`${right} is not the ${least ? 'least' : 'most'}`);
  if (wrong.some((w) => !f.labels!.includes(w) || at(w) === best)) throw new Error(`a wrong choice is right or not on the graph: ${wrong.join(', ')}`);
};

export const PICK_CHECKS: Record<string, Check> = { 'graph:most': most };
