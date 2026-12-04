import { show as showNumber } from './read';

/**
 * "Show me" (James, 4 Dec 2026: help may give the answer away for a pupil who is stuck): a card's working finished, ending
 * on the answer. Each helper works it out from the question's own numbers (HelpCard.show), because a game's server keeps
 * the answer secret until it marks it. help.test.ts checks every "Show me" answer against the real one.
 */

const NUM = String.raw`\d+(?:\.\d+)?`;

/** Works out "a op b op c" (for a helper finishing its own sum) with brackets, × ÷ before + −. Null for anything that isn't plain arithmetic. */
export function evaluate(expr: string): number | null {
  const t = expr.replace(/−/g, '-').replace(/½/g, '0.5').replace(/\s+/g, ' ').trim();
  const tokens = t.match(new RegExp(`${NUM}|[-+×÷()]|\\S+`, 'g'));
  if (!tokens) return null;
  let i = 0;
  const peek = () => tokens[i];
  function atom(): number | null {
    const tok = tokens![i++];
    if (tok === '(') {
      const v = add();
      if (tokens![i++] !== ')') return null;
      return v;
    }
    if (tok === '-') {
      const v = atom();
      return v === null ? null : -v;
    }
    return tok !== undefined && new RegExp(`^${NUM}$`).test(tok) ? Number(tok) : null;
  }
  function mul(): number | null {
    let v = atom();
    while (v !== null && (peek() === '×' || peek() === '÷')) {
      const op = tokens![i++];
      const r = atom();
      if (r === null) return null;
      v = op === '×' ? v * r : v / r;
    }
    return v;
  }
  function add(): number | null {
    let v = mul();
    while (v !== null && (peek() === '+' || peek() === '-')) {
      const op = tokens![i++];
      const r = mul();
      if (r === null) return null;
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  const v = add();
  return v !== null && i === tokens.length && Number.isFinite(v) ? Math.round(v * 1e9) / 1e9 : null;
}


/** The last line of every "Show me": the answer as the pupil types it (a number) or taps it (a choice's words). */
export function answerLine(answer: string | number): string {
  return `The answer is ${typeof answer === 'number' ? showNumber(answer) : answer}.`;
}

/**
 * A card's last step finished: its "= ?" (or ": ?") filled with `value`, then the answer line. For a step like
 * "70 − 14 = ?" when 70 − 14 is the answer: finish("70 − 14 = ?", 56) → ["70 − 14 = 56.", "The answer is 56."].
 */
export function finish(step: string, value: number | string, answer: number | string = value): string[] {
  const shown = typeof value === 'number' ? showNumber(value) : value;
  const done = step.replace(/(=|:)\s*\?\s*([^?]*)$/, (_, sign: string, rest: string) => `${sign} ${shown}${rest ? ` ${rest.trim()}` : ''}`);
  return [done === step ? `${step.replace(/\?\s*$/, '').trim()} ${shown}` : done.replace(/([^.?!])$/, '$1.'), answerLine(answer)];
}
