/** PAT picture card: every tap question checked against its choices with plain arithmetic, written out again here. */
type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;
const fail = (msg: string): never => {
  throw new Error(msg);
};

// ---- fractions of a group
const group = (not: boolean): Check => (parts, _prompt, right, wrong) => {
  const row = Array.from(parts[0]);
  const kinds = [...new Set(row)];
  if (kinds.length !== 2) fail(`group needs two kinds: ${parts[0]}`);
  const WORD: Record<string, string> = { apples: '🍎', bananas: '🍌', cats: '🐱', dogs: '🐶', fish: '🐟', turtles: '🐢', balls: '⚽', teddies: '🧸', stars: '⭐', moons: '🌙', cars: '🚗', bikes: '🚲' };
  const asked = WORD[parts[1].replace(/^not /, '')];
  if (!asked || (parts[1].startsWith('not ') !== not)) fail(`cannot read ${parts[1]}`);
  const have = row.filter((c) => c === asked).length;
  const top = not ? row.length - have : have;
  if (right !== `${top}/${row.length}`) fail(`${right} should be ${top}/${row.length}`);
  for (const w of wrong) {
    const [a, b] = w.split('/').map(Number);
    if (a * row.length === top * b) fail(`${w} is the same as the right answer`);
  }
};

// ---- coins
const CENTS: Record<string, number> = { '10c': 10, '20c': 20, '50c': 50, $1: 100, $2: 200 };
const total = (label: string) => label.split(' + ').reduce((s, c) => s + (CENTS[c] ?? fail(`not an NZ coin: ${c}`)), 0);
const money = (t: string) => {
  const m = /^\$(\d+)(?:\.(\d\d))?$/.exec(t);
  if (m) return Number(m[1]) * 100 + Number(m[2] ?? 0);
  const c = /^(\d+)c$/.exec(t);
  return c ? Number(c[1]) : fail(`cannot read money ${t}`);
};
const coinsMake: Check = (parts, _p, right, wrong) => {
  const want = money(parts[1]);
  if (total(right) !== want) fail(`${right} is ${total(right)}c, not ${want}c`);
  for (const w of wrong) if (![10, 20, 50].includes(Math.abs(total(w) - want))) fail(`${w} is ${total(w)}c: not 10c, 20c or 50c off ${want}c`);
};
const coinsChange: Check = (parts, _p, right, wrong) => {
  const price = money(parts[0].replace(/^.* costs /, ''));
  const pay = money(parts[1].replace('You pay ', ''));
  if (total(right) !== pay - price) fail(`${right} is not the change from ${pay}c less ${price}c`);
  for (const w of wrong) if (total(w) === pay - price) fail(`${w} is also the change`);
};

// ---- calendar
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const calWeek: Check = (parts, _p, right, wrong) => {
  const a = /^The (\d+)(?:st|nd|rd|th) is a (\w+)$/.exec(parts[0]);
  const b = /^The (\d+)(?:st|nd|rd|th) is a$/.exec(parts[1]);
  if (!a || !b) return fail('cannot read the dates');
  const day = (DAYS.indexOf(a![2]) + Number(b![1]) - Number(a![1]) + 700) % 7;
  if (right !== DAYS[day]) fail(`${right} should be ${DAYS[day]}`);
  if (wrong.includes(right)) fail('right answer repeated');
};
const calNext: Check = (parts, _p, right, wrong) => {
  const a = /^(\w+) has (\d+) days$/.exec(parts[0]);
  const b = /^(\d+) (\w+) is a (\w+)$/.exec(parts[1]);
  const c = /^1 (\w+) is a$/.exec(parts[2]);
  if (!a || !b || !c) return fail('cannot read the month');
  if (Number(a![2]) !== Number(b![1]) || MONTHS[(MONTHS.indexOf(a![1]) + 1) % 12] !== c![1]) fail('the last day or next month is wrong');
  if (right !== DAYS[(DAYS.indexOf(b![3]) + 1) % 7] || wrong.includes(right)) fail(`${right} should come after ${b![3]}`);
};
const calBefore: Check = (parts, _p, right, wrong) => {
  const m = /^\w+'s birthday is (\d+) (\w+)$/.exec(parts[0]);
  if (!m) return fail('cannot read the birthday');
  if (right !== `${Number(m![1]) - 7} ${m![2]}` || wrong.includes(right)) fail(`${right} is not a week before ${m![1]} ${m![2]}`);
};

// ---- turns
const ARROW = ['up', 'right', 'down', 'left'];
const EMOJI: Record<string, number> = { '⬆️': 0, '➡️': 1, '⬇️': 2, '⬅️': 3 };
const turnArrow: Check = (parts, _p, right, wrong) => {
  const start = EMOJI[parts[0].replace('Arrow ', '')];
  const m = /^(quarter|half|three-quarter) turn (clockwise|anticlockwise)$/.exec(parts[1]);
  if (start === undefined || !m) return fail('cannot read the arrow turn');
  const q = { quarter: 1, half: 2, 'three-quarter': 3 }[m![1] as 'quarter'];
  const end = (start + (m![2] === 'clockwise' ? q : -q) + 8) % 4;
  if (!right.endsWith(` ${ARROW[end]}`) || wrong.some((w) => w === right)) fail(`${right} should point ${ARROW[end]}`);
  if (new Set(wrong.map((w) => w.split(' ')[1])).size !== 3) fail('the choices should be the four arrows');
};
const NSEW = ['north', 'east', 'south', 'west'];
const turnFace: Check = (parts, _p, right) => {
  const m = /^You face (\w+)$/.exec(parts[0]);
  const t = parts[1];
  const net = t === 'Turn right' ? 1 : t === 'Turn left' ? -1 : t === 'Turn right, then right again' ? 2 : t === 'Turn left, then left again' ? -2 : NaN;
  if (!m || Number.isNaN(net)) return fail(`cannot read ${parts.join(' | ')}`);
  if (right !== NSEW[(NSEW.indexOf(m![1]) + net + 8) % 4]) fail(`${right} is wrong for ${parts[0]}, ${t}`);
};
const turnTwice: Check = (parts, _p, right) => {
  const m = /^You face the (\w+)$/.exec(parts[0]);
  if (!m) return fail('cannot read the place');
  const t = /^Turn (right|left), then (?:turn )?(right|left)/.exec(parts[1]);
  if (!t) return fail(`cannot read ${parts[1]}`);
  const away = t![1] === t![2];
  if (right !== (away ? `away from the ${m![1]}` : `towards the ${m![1]}`)) fail(`${right} is wrong for ${parts[1]}`);
};

// ---- symmetry
const FOLD = 'AHIMOTUVWXY';
const letter: Check = (_parts, _p, right, wrong) => {
  if (!FOLD.includes(right) || wrong.some((w) => FOLD.includes(w))) fail(`${right} should be the only letter with a line down the middle`);
};
const MIRROR: Record<string, string> = { '▶': '◀', '◀': '▶', '👉': '👈', '👈': '👉', '↗': '↖', '↖': '↗', '↘': '↙', '↙': '↘' };
const mirror: Check = (parts, _p, right, wrong) => {
  if (right !== MIRROR[parts[0]]) fail(`${right} is not ${parts[0]} in a mirror`);
  if (wrong.includes(MIRROR[parts[0]])) fail('the mirror picture is also a wrong choice');
};

// ---- chance
const bag = (least: boolean): Check => (parts, _p, shownRight, shownWrong) => {
  const colourOf = (l: string) => l.split(' ').pop() ?? l; // "🟥 red" is red
  const [right, wrong] = [colourOf(shownRight), shownWrong.map(colourOf)];
  const found = [...parts[1].matchAll(/(\d+) (\w+)/g)].map((m) => [m[2], Number(m[1])] as const);
  if (found.length !== 4) fail(`cannot read the bag ${parts[1]}`);
  const counts = found.map((f) => f[1]);
  const want = least ? Math.min(...counts) : Math.max(...counts);
  if (found.find((f) => f[0] === right)?.[1] !== want || counts.filter((c) => c === want).length !== 1) fail(`${right} is not the ${least ? 'least' : 'most'} likely`);
  if (wrong.some((w) => !found.some((f) => f[0] === w))) fail('a wrong choice is not in the bag');
};
const word: Check = (parts, _p, right, wrong) => {
  const all = /^All (\d+) /.exec(parts[0]);
  const none = /^None of the (\d+) /.exec(parts[0]);
  const some = /^(\d+) of (\d+) /.exec(parts[0]);
  let k: number, n: number;
  if (all) k = n = Number(all[1]);
  else if (none) [k, n] = [0, Number(none[1])];
  else if (some) [k, n] = [Number(some[1]), Number(some[2])];
  else return fail(`cannot read ${parts[0]}`);
  if (2 * k! === n!) fail('exactly half is never asked');
  const want = k! === 0 ? 'impossible' : k! === n! ? 'certain' : 2 * k! < n! ? 'unlikely' : 'likely';
  if (right !== want || wrong.includes(want)) fail(`${right} should be ${want}`);
};

export const PICK_CHECKS: Record<string, Check> = {
  'fgrp:part': group(false),
  'fgrp:not': group(true),
  'coinm:make': coinsMake,
  'coinm:change': coinsChange,
  'cal3:week': calWeek,
  'cal3:next': calNext,
  'cal3:before': calBefore,
  'turn3:arrow': turnArrow,
  'turn3:face': turnFace,
  'turn3:twice': turnTwice,
  'symm:letter': letter,
  'symm:mirror': mirror,
  'lik4:least': bag(true),
  'lik4:most': bag(false),
  'lik4:word': word,
};
