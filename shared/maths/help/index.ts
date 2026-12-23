/**
 * Help me for any ladder question (docs/plans/help-me/PLAN.md): the first helper that recognises the question makes its
 * card. Helpers are grouped by topic, one file each.
 */
import { ALGEBRA_HELPERS } from './algebra';
import { BESIDE_HELPERS } from './beside';
import { BASIC_HELPERS, countingCard } from './basic';
import { FRACTIONS_HELPERS } from './fractions';
import { MEASURE_HELPERS } from './measure';
import { NUMBER_HELPERS } from './number';
import { Y2_HELPERS, Y2_LATE_HELPERS } from './y2';
import { YEAR1_HELPERS } from './year1';
import { YEAR3_FIRST_HELPERS, YEAR3_HELPERS } from './year3';
import { PAT_NUMBER_HELPERS } from './patNumber';
import { PAT_FACTS_HELPERS } from './patFacts';
import { PAT_PICTURE_HELPERS } from './patPicture';
import { PAT_DATA_HELPERS } from './patData';
import { GAP_NUMBER_HELPERS } from './gapNumber';
import { GAP_MEASURE_HELPERS } from './gapMeasure';
import { GAP_STATS_HELPERS } from './gapStats';
import { GAP_SHAPE_HELPERS } from './gapShape';
import { MORE_Y8_HELPERS } from './moreY8';
import { pictureFor } from '../pictures';
import { sum } from './read';
import { answerLine } from './showMe';
import { balanceBelowZero, pictureCard, SAME_AS_PICTURE } from './picture';
import { materialFor } from './materials';
import type { HelpCard, HelpContext, HelpQuestion, Helper } from './types';

export type { HelpCard, HelpContext, HelpQuestion } from './types';

/** Most specific first: the topic files' own question types before the plain sums and patterns of the basic facts. */
const HELPERS: Helper[] = [...BESIDE_HELPERS, ...MORE_Y8_HELPERS, ...GAP_NUMBER_HELPERS, ...GAP_MEASURE_HELPERS, ...GAP_STATS_HELPERS, ...GAP_SHAPE_HELPERS, ...PAT_NUMBER_HELPERS, ...PAT_FACTS_HELPERS, ...PAT_PICTURE_HELPERS, ...PAT_DATA_HELPERS, ...YEAR1_HELPERS, ...YEAR3_FIRST_HELPERS, ...Y2_HELPERS, ...MEASURE_HELPERS, ...ALGEBRA_HELPERS, ...FRACTIONS_HELPERS, ...NUMBER_HELPERS, ...BASIC_HELPERS, ...YEAR3_HELPERS, ...Y2_LATE_HELPERS];

/** A last step that is already a question ("Which name fits 130°?") needs no second "?" after it. */
/** "1 tenths" is "1 tenth", "1 hundreds" is "1 hundred" (Years 4-6 review, 5 Dec 2026): one of a place is said singular. */
const ONE_OF = /(^|[\s(:])1 (ones|tens|hundreds|thousands|ten thousands|hundred thousands|millions|tenths|hundredths|thousandths)\b/g;
const one = (text: string) => text.replace(ONE_OF, (_m, pre: string, w: string) => `${pre}1 ${w === 'ones' ? 'one' : w.slice(0, -1)}`);

function tidy(card: HelpCard): HelpCard {
  const steps = card.steps.map(one);
  steps[steps.length - 1] = steps[steps.length - 1].replace(/\?\s*\?$/, '?');
  return { ...card, title: one(card.title), steps, ...(card.show ? { show: card.show.map(one) } : {}) };
}

/** A card, then its second way in if it has one (each shown as a card of its own). */
const withAlso = (card: HelpCard): HelpCard[] => {
  const { also, ...own } = card;
  return also && also.steps.length ? [tidy(own), tidy(also)] : [tidy(own)];
};

export function helpCardFor(q: HelpQuestion, ctx: HelpContext = {}): HelpCard | null {
  for (const helper of HELPERS) {
    try {
      const made = helper(q, ctx);
      if (made && made.steps.length) return tidy(made);
    } catch {
      // A helper that can't read this question just isn't the one for it.
    }
  }
  return null;
}

/**
 * All the help for a question, in order (James, 26 Nov 2026):
 * 1. the card that matches the question's picture ("the help that matches the image most closely first"),
 * 2. the topic card: a fact they know, doubling or halving, a trick ("followed by other strategies"),
 * 3. counting in lots, always last ("skip counting should be the last type of help"). An array picture is counting in
 *    lots, so its card goes last too.
 * Any can be missing. A topic card that says the same as the picture card is left out.
 */
export function helpCardsFor(q: HelpQuestion, ctx: HelpContext = {}): HelpCard[] {
  const topic = helpCardFor(q, ctx);
  let fromPicture: HelpCard | null = null;
  let counting: HelpCard | null = null;
  try {
    fromPicture = q.figure ? null : pictureCard(q, pictureFor(q));
    counting = countingCard(q);
  } catch {
    // A card that can't read this question is left out.
  }
  if (fromPicture && !fromPicture.steps.length) fromPicture = null;
  // An array of dots is counting in lots, so its card goes last, unless the question is a share or a group (÷): then the
  // rows are the groups and it matches the picture first.
  const dividing = sum(q)?.op === '÷';
  if (fromPicture?.kind === 'array' && !dividing) {
    counting = fromPicture;
    fromPicture = null;
  }
  const cards: HelpCard[] = [];
  if (fromPicture) cards.push(...withAlso(fromPicture));
  // The same idea twice is left out: the thermometer card and the number-line card, the ladder and the units card.
  const repeats = (fromPicture?.kind === 'thermometer' && topic?.kind === 'negatives') || (fromPicture?.kind === 'ladder' && topic?.kind === 'units');
  if (topic && !repeats && !(fromPicture && (SAME_AS_PICTURE.has(topic.title) || topic.title === fromPicture.title))) cards.push(...withAlso(topic));
  // Adding past a hundred: also make the hundred first (James, 5 Dec 2026: "skipping a number to make 100 then adding the
  // rest"), after the topic card.
  // A balance cannot show a pan going below zero ("take 4 squares off" a pan that holds 2), so for a negative answer only the
  // number-line / undo card is offered.
  if (fromPicture?.kind === 'balance' && cards.length > 1 && balanceBelowZero(pictureFor(q))) {
    const others = cards.filter((c) => c.kind !== 'balance');
    if (others.length) cards.splice(0, cards.length, ...others);
  }
  const bridge = makeHundredCard(q);
  if (bridge && !cards.some((c) => c.kind === 'make-100')) cards.splice(Math.min(cards.length, fromPicture ? 2 : 1), 0, bridge);
  // "? + 5 = 17" and "7 − 0": taking 5 away / taking nothing away from 17 is the quicker way in, so it goes before the frames (the frames are the drawn picture).
  const takeAt = cards.findIndex((c) => c.kind === 'take-away' || c.title === 'Taking away 0');
  if (fromPicture?.kind === 'frames' && takeAt > 0) cards.unshift(...cards.splice(takeAt, 1));
  if (counting && counting.steps.length) cards.push(tidy(counting));
  return withMaterial(q, cards);
}

/**
 * "40 + 80 = ?", "275 + 38 = ?": jump from the bigger number to the next hundred, then add what is left, with the two jumps
 * on a number line. Never the answer: the last jump lands on "?".
 */
export function makeHundredCard(q: HelpQuestion): HelpCard | null {
  const s = sum(q);
  if (!s || s.op !== '+' || s.c !== null || s.a === null || s.b === null || !q.parts.includes('?')) return null;
  const [big, small] = s.a >= s.b ? [s.a, s.b] : [s.b, s.a];
  if (![big, small].every((v) => Number.isInteger(v) && v > 0) || big % 100 === 0 || small % 100 === 0 || 100 - small <= 2 || big + small > 1000) return null;
  const hundred = Math.ceil(big / 100) * 100;
  const need = hundred - big;
  const rest = small - need;
  if (rest <= 0) return null;
  const total = big + small;
  return {
    kind: 'make-100',
    title: `Make ${hundred} first`,
    steps: [
      `Start at ${big}. ${big} + ${need} = ${hundred}.`,
      `Take the ${need} out of ${small}: ${small} − ${need} = ${rest} left to add.`,
      `${hundred} + ${rest} = ?`,
    ],
    show: [`${big} + ${need} = ${hundred}, then ${hundred} + ${rest} = ${total}.`, answerLine(total)],
    material: { kind: 'jumps', points: [{ at: big, label: String(big) }, { at: hundred, label: String(hundred) }, { at: total, label: '?' }], jumps: [{ from: big, to: hundred, label: `+${need}` }, { from: hundred, to: total, label: `+${rest}` }] },
  };
}

/**
 * The classroom material for Years 1-3 (help/materials.ts, James 5 Dec 2026). With its own card it goes first, or second
 * after the card for the picture above the question; a card that says the same is left out. Without one, it joins the
 * first card, whose steps already fit it.
 */
function withMaterial(q: HelpQuestion, cards: HelpCard[]): HelpCard[] {
  let made = null;
  try {
    made = materialFor(q);
  } catch {
    made = null;
  }
  if (!made) return cards;
  const above = Boolean(q.figure || pictureFor(q));
  if (!made.card) {
    // It joins the first card, or the second when the first is about the picture above the question (frames, a track).
    const at = above && cards.length > 1 ? 1 : 0;
    return cards.map((c, i) => (i === at ? { ...c, material: made.material } : c));
  }
  const own = tidy({ ...made.card, material: made.material });
  // Counting the rods in tens says what "Count in 10s" says.
  const rest = cards.filter((c) => c.title !== own.title && !(own.kind === 'base-ten' && /^Count in /.test(c.title)) && !(own.kind === 'layers' && c.kind === 'volume'));
  // Two numbers with no common factor: multiplying them is quicker than counting along both lines.
  const timesFirst = own.kind === 'multiples' && /^Nothing in common/.test(rest[0]?.title ?? '');
  // Making the towers fair is the picture of the mean: it comes before the rule "add up, then share".
  // Facts like 300 + 400: think in tens or hundreds first, the board or blocks after.
  const thinkFirst = rest[0]?.kind === 'tens-hundreds' && (own.kind === 'board' || own.kind === 'base-ten');
  const at = (above || timesFirst || thinkFirst) && own.kind !== 'level' ? Math.min(1, rest.length) : 0;
  return [...rest.slice(0, at), own, ...rest.slice(at)];
}
