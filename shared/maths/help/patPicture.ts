/** Help me for the PAT gap skills in skillPacks/patPicture.ts (docs/plans/ladder-pat/PLAN.md). Tried before every other helper. */
import type { Material } from '../pictures/materials';
import { ARROWS, COMPASS_WORDS, COIN_VALUES, DAY_NAMES, GROUP_PAIRS, MIRRORS, moneyLabel } from '../skillPacks/patPicture';
import { answerLine } from './showMe';
import { knownFactSteps, knownFactWork } from './basic';
import { bagColourOf } from '../figure';
import type { HelpCard, Helper } from './types';

const make = (kind: string, title: string, steps: string[], show: string[], material?: Material): HelpCard => ({ kind, title, steps, show, ...(material ? { material } : {}) });
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const mod = (n: number, m: number) => ((n % m) + m) % m;

// ---------------------------------------------------------------- fraction of a group

const single = (w: string) => (w === 'fish' ? 'fish' : w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.replace(/s$/, ''));

const groupHelp: Helper = (q) => {
  const [row, word, eq, blank] = q.parts;
  if (q.parts.length !== 4 || eq !== '=' || blank !== '?' || !row) return null;
  const not = word.startsWith('not ');
  const pair = GROUP_PAIRS.find(([, w1, , w2]) => [w1, w2].includes(word.replace(/^not /, '')));
  if (!pair) return null;
  const things = Array.from(row);
  const asked = pair[1] === word.replace(/^not /, '') ? pair[0] : pair[2];
  const n = things.length;
  const have = things.filter((t) => t === asked).length;
  const top = not ? n - have : have;
  const name = word.replace(/^not /, '');
  return make(
    'fraction-group',
    'Bottom: the whole group. Top: the ones you count',
    [
      `Count everything in the group: ${n}. That is the bottom number.`,
      not ? `Count the ones that are NOT ${name}: ${top}. That is the top number.` : `Count the ${name}: ${top}. That is the top number.`,
      'Write the top number over the bottom number. Which fraction is it? ?',
    ],
    [`${top} of the ${n} things ${top === 1 ? `is ${not ? 'not ' : ''}${/^[aeiou]/i.test(single(name)) ? 'an' : 'a'} ${single(name)}` : `are ${word}`}.`, `The fraction is ${top} over ${n}.`, answerLine(`${top}/${n}`)],
  );
};

// ---------------------------------------------------------------- coins

const CENTS: Record<string, number> = Object.fromEntries(COIN_VALUES.map((c) => [c >= 100 ? `$${c / 100}` : `${c}c`, c]));
const total = (label: string) => label.split(' + ').reduce((s, c) => s + (CENTS[c] ?? NaN), 0);
const cents = (t: string) => {
  const m = /^\$(\d+)(?:\.(\d\d))?$/.exec(t);
  if (m) return Number(m[1]) * 100 + Number(m[2] ?? 0);
  const c = /^(\d+)c$/.exec(t);
  return c ? Number(c[1]) : NaN;
};

const coinsHelp: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels ?? [];
  if (labels.length !== 4 || !labels.every((l) => !Number.isNaN(total(l)))) return null;
  let want: number;
  let first: string;
  let change = '';
  if (p[0] === 'Which coins make exactly' && p.length === 3) {
    want = cents(p[1]);
    first = `You need exactly ${p[1]}.`;
  } else if (p.length === 5 && p[2] === 'Change' && /^You pay /.test(p[1])) {
    const price = cents(p[0].replace(/^.* costs /, ''));
    const pay = cents(p[1].replace('You pay ', ''));
    if (Number.isNaN(price) || Number.isNaN(pay)) return null;
    want = pay - price;
    first = `Change is what you pay take away the price. What is ${moneyLabel(pay)} − ${moneyLabel(price)}?`;
    change = `Change = ${moneyLabel(pay)} − ${moneyLabel(price)} = ${moneyLabel(want)}.`;
  } else return null;
  if (Number.isNaN(want)) return null;
  const line = (l: string) => `${l} = ${moneyLabel(total(l))}`;
  const right = labels.find((l) => total(l) === want);
  if (!right) return null;
  return make(
    'coins-make',
    'Add up the coins in each choice',
    [first, 'Add up the coins in each choice. Count the big coins first, then the small ones.', `Which choice makes exactly ${change ? 'your change' : moneyLabel(want)}? ?`],
    [...(change ? [change] : []), `${labels.map(line).join('. ')}.`, `${right} makes exactly ${moneyLabel(want)}.`, answerLine(right)],
  );
};

// ---------------------------------------------------------------- cubes

const cubesHelp: Helper = (q) => {
  const stack = /(\d+) long, (\d+) wide, (\d+) high/.exec(q.prompt ?? '');
  if (stack && q.parts[0] === 'Cubes in the stack') {
    const [l, w, h] = [Number(stack[1]), Number(stack[2]), Number(stack[3])];
    const layer = l * w;
    return make(
      'cube-stack',
      'One layer first, then the layers',
      [`Look at one layer. It is ${plural(l, 'cube')} long and ${plural(w, 'cube')} wide.`, `One layer has ${l} × ${w} = ${layer} cubes.`, `The stack is ${plural(h, 'layer')} high. ${layer} × ${h} = ?`],
      [`${layer} cubes in each layer, ${plural(h, 'layer')}: ${layer} × ${h} = ${layer * h}.`, answerLine(layer * h)],
      l <= 5 && w <= 5 && h <= 5 ? { kind: 'layers', l, w, h } : undefined,
    );
  }
  const lay = /(\d+) layers\. Each layer has (\d+) cubes/.exec(q.prompt ?? '');
  if (lay && q.parts[0] === 'Cubes in all') {
    const [n, per] = [Number(lay[1]), Number(lay[2])];
    const material: Material = { kind: 'picture', picture: { kind: 'cube-layers', layers: n, per } };
    const counts = Array.from({ length: n }, (_, i) => per * (i + 1));
    const layersCard = make(
      'cube-stack',
      'Add the layers',
      [`Each layer has ${per} cubes.`, `There are ${n} layers, so ${n} lots of ${per}.`, `Count in ${per}s, one layer at a time: ${n} jumps. ${n} × ${per} = ?`],
      [`Count in ${per}s: ${counts.join(', ')}.`, `${n} × ${per} = ${n * per}.`, answerLine(n * per)],
    );
    // A fact you know first, as with the groups stories (James, 5 Dec 2026); the stack is drawn once, on the first card.
    const [lots, size] = knownFactSteps(n, per) ? [n, per] : [per, n];
    const fact = knownFactSteps(lots, size);
    if (!fact) return { ...layersCard, material };
    return {
      ...make('known-fact', 'Use a fact you know', [`${n} layers of ${per} cubes is ${n} × ${per}${lots === n ? '' : `, the same as ${lots} × ${size}`}.`, ...fact], [knownFactWork(lots, size)!, answerLine(n * per)], material),
      also: layersCard,
    };
  }
  return null;
};

// ---------------------------------------------------------------- calendar

const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

const calendarHelp: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels ?? [];
  const a = /^The (\d+)(?:st|nd|rd|th) is a (\w+)$/.exec(p[0] ?? '');
  const b = /^The (\d+)(?:st|nd|rd|th) is a$/.exec(p[1] ?? '');
  if (a && b && p.length === 3) {
    const [d0, date] = [Number(a[1]), Number(b[1])];
    const at = DAY_NAMES.indexOf(a[2] as (typeof DAY_NAMES)[number]);
    if (at < 0 || date <= d0) return null;
    const same: number[] = [];
    for (let d = d0; d <= date; d += 7) same.push(d);
    const last = same[same.length - 1];
    const diff = date - last;
    const right = DAY_NAMES[mod(at + date - d0, 7)];
    const where = diff === 0 ? `The ${ord(date)} is on that list.` : diff <= 3 ? `The ${ord(date)} is ${plural(diff, 'day')} after the ${ord(last)}.` : `The ${ord(date)} is ${plural(7 - diff, 'day')} before the ${ord(last + 7)}.`;
    // The help list stops before the asked date (it would be the answer); Show me keeps the whole list.
    const before = same.filter((d) => d !== date);
    const count = diff === 0 ? `Count on in 7s from the ${ord(d0)}: ${before.map(ord).join(', ')}, ... Does the list land on the ${ord(date)}?` : `Count on in 7s: ${same.map(ord).join(', ')}. Those days are all ${a[2]}s.`;
    const last3 = diff === 0 ? `If you land on it, it is the same day of the week. What day is the ${ord(date)}? ?` : `${where} What day is the ${ord(date)}? ?`;
    const start = mod(at - (d0 - 1), 7);
    return make(
      'calendar',
      'Jump in 7s: the same day every week',
      [`7 days later is the same day of the week. The ${ord(d0)} is a ${a[2]}.`, count, last3],
      [`${same.map(ord).join(', ')} are all ${a[2]}s.`, `${where}`, answerLine(right)],
      { kind: 'month', weeks: Math.ceil((start + date) / 7), start, given: d0, ask: date },
    );
  }
  const nextMonth = /^(\d+) (\w+) is a (\w+)$/.exec(p[1] ?? '');
  const after = /^1 (\w+) is a$/.exec(p[2] ?? '');
  if (nextMonth && after && p.length === 4) {
    const at = DAY_NAMES.indexOf(nextMonth[3] as (typeof DAY_NAMES)[number]);
    if (at < 0) return null;
    const right = DAY_NAMES[(at + 1) % 7];
    return make(
      'calendar',
      'The last day, then the next day',
      [`${nextMonth[1]} ${nextMonth[2]} is the last day of ${nextMonth[2]}.`, `The day after is 1 ${after[1]}, the first day of the next month.`, `What day comes after ${nextMonth[3]}? ?`],
      [`After ${nextMonth[3]} comes ${right}.`, `So 1 ${after[1]} is a ${right}.`, answerLine(right)],
      { kind: 'calendar', cells: [...DAY_NAMES], from: at, steps: 1 },
    );
  }
  const birthday = /^\w+'s birthday is (\d+) (\w+)$/.exec(p[0] ?? '');
  if (birthday && p[1] === 'One week before is' && labels.length === 4) {
    const d = Number(birthday[1]);
    const right = `${d - 7} ${birthday[2]}`;
    if (!labels.includes(right)) return null;
    return make(
      'calendar',
      'A week is 7 days',
      ['One week is 7 days. Going back one week takes 7 away from the date.', `${d} − 7 = ?`],
      [`${d} − 7 = ${d - 7}.`, `One week before ${d} ${birthday[2]} is ${right}.`, answerLine(right)],
      // The real dates, with the birthday lit and '?' one row up (not days 1 to 6 and a '?').
      d - 7 >= 1 ? { kind: 'month', weeks: Math.ceil(d / 7), start: 0, given: d, ask: d - 7 } : { kind: 'month', weeks: 1 },
    );
  }
  return null;
};

// ---------------------------------------------------------------- turns

const EMOJI = ARROWS.map((a) => a[0]);

const turnsHelp: Helper = (q) => {
  const p = q.parts;
  const labels = q.choiceLabels ?? [];
  const arrow = /^Arrow (\S+)$/.exec(p[0] ?? '');
  const turn = /^(quarter|half|three-quarter) turn (clockwise|anticlockwise)$/.exec(p[1] ?? '');
  if (arrow && turn && p.length === 3) {
    const start = EMOJI.indexOf(arrow[1]);
    if (start < 0) return null;
    const steps = { quarter: 1, half: 2, 'three-quarter': 3 }[turn[1] as 'quarter'];
    const cw = turn[2] === 'clockwise';
    const end = mod(start + (cw ? steps : -steps), 4);
    const right = labels.find((l) => l.endsWith(` ${ARROWS[end][1]}`));
    if (!right) return null;
    // The order starts where the arrow starts (James, 5 Dec 2026: the steps began at "up" for an arrow pointing down).
    const ring = ['up', 'right', 'down', 'left'];
    const order = Array.from({ length: 5 }, (_, j) => ring[mod(start + (cw ? j : -j), 4)]).join(' → ');
    const route = Array.from({ length: steps + 1 }, (_, j) => ring[mod(start + (cw ? j : -j), 4)]).join(' → ');
    return make(
      'turns',
      'Turn it on the clock',
      [`The blue hand points ${ARROWS[start][1]}, like the arrow.`, cw ? `Clockwise is the way clock hands go: ${order}.` : `Anticlockwise is the other way to clock hands: ${order}.`, steps === 1 ? 'A quarter turn is one step round the clock: follow the orange step. Which way does it point now? ?' : `A ${turn[1]} turn is ${plural(steps, 'quarter turn')}: follow the ${plural(steps, 'orange step')} round. Which way does it point now? ?`],
      [`${ARROWS[start][1]} → ${route.split(' → ').slice(1).join(' → ')}.`, answerLine(right)],
      { kind: 'turn', points: ring, start, steps: cw ? steps : -steps, hideEnd: true },
    );
  }
  const face = /^You face (north|east|south|west)$/.exec(p[0] ?? '');
  if (face && p[2] === 'Now you face' && p.length === 4) {
    const d = COMPASS_WORDS.indexOf(face[1] as (typeof COMPASS_WORDS)[number]);
    const net = p[1] === 'Turn right' ? 1 : p[1] === 'Turn left' ? -1 : p[1] === 'Turn right, then right again' ? 2 : p[1] === 'Turn left, then left again' ? -2 : NaN;
    if (Number.isNaN(net)) return null;
    const right = COMPASS_WORDS[mod(d + net, 4)];
    const cw = net > 0;
    const n = Math.abs(net);
    const route = Array.from({ length: n + 1 }, (_, j) => COMPASS_WORDS[mod(d + (cw ? j : -j), 4)]).join(' → ');
    return make(
      'turns',
      'Turn on the clock',
      [`The blue hand shows where you face: ${face[1]}.`, cw ? 'Turning right is clockwise, the way clock hands go.' : 'Turning left is anticlockwise, the other way to clock hands.', n === 1 ? `${p[1]} is one quarter turn: follow the orange step. Which way do you face? ?` : `${p[1]} is ${plural(n, 'quarter turn')}: follow the ${plural(n, 'orange step')} round. Which way do you face? ?`],
      [`${route}.`, answerLine(right)],
      { kind: 'turn', points: [...COMPASS_WORDS], start: d, steps: net, hideEnd: true },
    );
  }
  const place = /^You face the (\w+)$/.exec(p[0] ?? '');
  const t = /^Turn (right|left), then (?:turn )?(right|left)(?: again)?$/.exec(p[1] ?? '');
  if (place && t && p[2] === 'Now you face' && p.length === 4) {
    const away = t[1] === t[2];
    const right = away ? `away from the ${place[1]}` : `towards the ${place[1]}`;
    return make(
      'turns',
      'Two quarter turns',
      ['Each turn left or right is a quarter turn. Right is clockwise, left is anticlockwise.', away ? `Turn ${t[1]}, then ${t[1]} again: is that a half turn? Which way is the opposite of the ${place[1]}?` : `Turn ${t[1]}, then ${t[2]}: do the two turns cancel out? Are you back where you started?`, `You started facing the ${place[1]}. Which way do you face now? ?`],
      [away ? `Two quarter turns the same way make a half turn, so you face the opposite way to the ${place[1]}.` : `A turn ${t[1]} and then a turn ${t[2]} cancel out: you end where you began.`, answerLine(right)],
      { kind: 'turn', points: [`the ${place[1]}`, 'right', 'behind', 'left'], start: 0, steps: 0, moves: [t[1] === 'right' ? 1 : -1, t[2] === 'right' ? 1 : -1], hideEnd: true },
    );
  }
  return null;
};

// ---------------------------------------------------------------- symmetry

const FOLD = 'AHIMOTUVWXY';

const symmetryHelp: Helper = (q) => {
  const labels = q.choiceLabels ?? [];
  if (q.parts[0] === 'Folded down the middle' && labels.length === 4) {
    const right = labels.filter((l) => FOLD.includes(l));
    if (right.length !== 1) return null;
    return make(
      'symmetry',
      'Fold it down the middle',
      ['Picture the letter folded down the middle like a book closing.', `The left half must sit exactly on the right half. Try ${labels.join(', ')} one at a time.`, 'Which letter has two halves that match? ?'],
      [`${right[0]} has two halves that match when it is folded down the middle.`, answerLine(right[0])],
    );
  }
  const m = MIRRORS.find((x) => x[0] === q.parts[0]);
  if (m && q.parts[1] === 'in a mirror is' && labels.length === 4) {
    return make(
      'symmetry',
      'A mirror swaps left and right',
      ['The mirror stands up straight, like the dashed line. It swaps left and right. Up and down stay the same.', `Look at ${m[0]}. Which way does it point or lean?`, 'Flip it over the line: it points the other way. Which choice is it? ?'],
      [`${m[0]} becomes ${m[1]} in a mirror.`, answerLine(m[1])],
      { kind: 'picture', picture: { kind: 'mirror', shape: m[0], flip: true } },
    );
  }
  return null;
};

// ---------------------------------------------------------------- chance

const chanceHelp: Helper = (q) => {
  const p = q.parts;
  if (p[0] === 'A bag has' && p.length === 4 && /^(Least|Most) likely$/.test(p[2])) {
    const least = p[2] === 'Least likely';
    const found = [...p[1].matchAll(/(\d+) (\w+)/g)].map((m) => ({ n: Number(m[1]), colour: m[2] }));
    if (found.length < 2) return null;
    const best = found.reduce((a, b) => ((least ? b.n < a.n : b.n > a.n) ? b : a));
    return make(
      'likely',
      'More in the bag means more likely',
      ['The more there are of a colour, the more likely it is to be picked.', `Count each colour: ${p[1]}.`, `Which number is the ${least ? 'smallest' : 'biggest'}? Which colour is ${least ? 'least' : 'most'} likely? ?`],
      [`The ${least ? 'smallest' : 'biggest'} number is ${best.n}, for ${best.colour}.`, answerLine((q.choiceLabels ?? []).find((l) => bagColourOf(l) === best.colour) ?? best.colour)],
    );
  }
  const m = /^(?:All (\d+)|None of the (\d+)|(\d+) of (\d+)) /.exec(p[0] ?? '');
  if (m && p[2] === '?' && /^Picking a /.test(p[1] ?? '')) {
    const n = Number(m[1] ?? m[2] ?? m[4]);
    const k = m[1] ? n : m[2] ? 0 : Number(m[3]);
    const right = k === 0 ? 'impossible' : k === n ? 'certain' : 2 * k < n ? 'unlikely' : 'likely';
    const half = n % 2 ? `${(n - 1) / 2} and a half` : String(n / 2);
    return make(
      'likely',
      'Compare with half',
      [`${p[0]}. Half of ${n} is ${half}.`, 'None is impossible. All is certain. Fewer than half is unlikely. More than half is likely.', `Which word fits ${k} out of ${n}? ?`],
      [k === 0 || k === n ? `${k} out of ${n} is ${k === 0 ? 'none' : 'all'}.` : `${k} is ${2 * k < n ? 'fewer' : 'more'} than half of ${n}.`, answerLine(right)],
    );
  }
  return null;
};

export const PAT_PICTURE_HELPERS: Helper[] = [groupHelp, coinsHelp, cubesHelp, calendarHelp, turnsHelp, symmetryHelp, chanceHelp];
