/** Year 2 card (Number): the right answer from the screen text alone, with plain arithmetic (not the generators). */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

const SMALL: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** "one hundred and sixteen" → 116, "forty" → 40. */
function fromWords(text: string): number {
  let total = 0;
  for (const w of text.split(' ')) {
    if (w === 'and') continue;
    if (w === 'hundred') total *= 100;
    else if (w in SMALL) total += SMALL[w];
    else if (w in TENS) total += TENS[w];
    else throw new Error(`cannot read the word "${w}"`);
  }
  return total;
}

/** Numbers in a story, each with whether it adds ("more") or takes away; the first is the start. */
function story(prompt: string): number {
  const sentences = prompt.split('.').map((s) => s.trim()).filter(Boolean);
  let total = read(sentences[0].match(/\d+/)![0]);
  for (const s of sentences.slice(1)) {
    const n = s.match(/\d+/);
    if (!n) continue;
    total += /\bmore\b/.test(s) ? Number(n[0]) : -Number(n[0]);
  }
  return total;
}

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'add32:pair10' || key === 'add32:small') {
    const ns = [parts[0], parts[2], parts[4]].map(read);
    if (key === 'add32:pair10' && !(ns[0] + ns[1] === 10 || ns[1] + ns[2] === 10 || ns[0] + ns[2] === 10)) throw new Error('no two make 10');
    if (key === 'add32:small' && ns[0] + ns[1] + ns[2] > 9) throw new Error('not under 10');
    return ns[0] + ns[1] + ns[2];
  }
  if (key === 'tens2:add-tens' || key === 'tens2:sub-tens' || key === 'tens2:ones') {
    const a = read(parts[0]);
    const b = read(parts[2]);
    if (key !== 'tens2:ones' && b % 10 !== 0) throw new Error('not tens');
    if (key === 'tens2:ones' && (b > 9 || (parts[1] === '+' ? (a % 10) + b > 9 : b >= a % 10))) throw new Error('crosses a ten');
    return parts[1] === '+' ? a + b : a - b;
  }
  if (key === 'num2:hundred-plus' || key === 'num2:parts') return [parts[0], parts[2], ...(parts.length === 7 ? [parts[4]] : [])].map(read).reduce((a, b) => a + b, 0);
  if (key === 'num2:next') return parts[0] === 'After' ? read(parts[1]) + 1 : read(parts[1]) - 1;
  if (key === 'say2:tap' || key === 'say2:hundred') return fromWords(parts[0]);
  if (key === 'miss2:add') return parts[0] === '?' ? read(parts[4]) - read(parts[2]) : read(parts[4]) - read(parts[0]);
  if (key === 'miss2:sub') {
    if (parts[0] === '?') return read(parts[4]) + read(parts[2]);
    return read(parts[0]) - read(parts[4]);
  }
  if (key === 'miss2:div') {
    const at = parts.indexOf('?');
    if (parts[0] === 'Half of') return read(parts[3]) * 2; // half of ? is q
    if (parts.includes('×')) {
      // 2 + 2 + 2 = ? × 2: how many 2s there are
      const added = parts.slice(0, parts.indexOf('=')).filter((p) => p !== '+').map(read);
      if (added.some((n) => n !== read(parts[parts.length - 1]))) throw new Error('not lots of the same number');
      return added.length;
    }
    if (at === 0) return read(parts[4]) * read(parts[2]); // ? ÷ d = q
    return read(parts[0]) / read(parts[4]); // n ÷ ? = q
  }
  if (key === 'story2:one-step' || key === 'story2:two-step') return story(prompt ?? '');
  return null; // cmp2:, odd2: and rep2: are checked against their choices in number.picks.ts
}
