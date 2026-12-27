/**
 * One maths question in a box over the game. The fact is shown big and clear; the student
 * types the answer (number pad or keyboard) or, in multiple-choice mode, taps one of four (or presses 1 to 4).
 * The keyboard works as soon as the box opens, wherever the focus is (questionKeys.ts).
 *
 * Right: a sparkle and "Correct!", then it closes. Wrong: no buzzer, nothing taken away,
 * just the whole fact ("7 × 8 = 56") for 2 seconds, then it closes. The game decides what a
 * right answer earns. Reusable by any hub game: it only knows about a `Question`.
 *
 * Parts like '3/4' are drawn as fractions ('?/8' has the blank on top), parts with words are
 * drawn smaller, and decimal questions get a point key.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { show, spokenLabel } from '../../shared/maths/banded';
import { fractionSteps, helpKind, hintFor, unitSteps } from '../../shared/maths/hint';
import { helpCardsFor, type HelpCard } from '../../shared/maths/help';
import { lessonFor } from '../../shared/maths/watch/lessons';
import { pictureFor } from '../../shared/maths/pictures';
import { QuestionPicture } from './QuestionPicture';
import { MaterialPicture } from './MaterialPicture';
import { WatchIt } from './watch/WatchIt';
import type { AnswerResult, Question } from '../../shared/maths/skillPack';
import { fillGap, GAP, LETTER_PICTURES, literacyFact, markedRuns, pictureFile, type LiteracyEnd } from '../../shared/literacy/show';
import { helpWords, letterNames } from '../../shared/literacy/voice';
import { AngleNames, Figure } from './Figure';
import { isFigure } from '../../shared/maths/figure';
import { NumberPad } from './NumberPad';
import { choiceForKey, typeChoice, typedForm, useQuestionKeys } from './questionKeys';
import { ladderQuestionShown, noteLadderAnswer } from './ladderWatch';
import { countAnswer, helpCancelled, helpKnownFacts, helpOpened, helpShown, helpWatched, noteQuestion, questionOpened, spendSkip, spotFromTitle, STREAK_FROM, useSkipRule } from './questionLog';
import { ScribblePad } from './ScribblePad';
import { FeedbackPanel } from './FeedbackPanel';
import { TimingClock, type Timing } from './TimingClock';
import { useFeedbackSink } from './questionFeedback';
import { choiceLines, helpChunks, questionLine, readsHelpAloud } from './readAloud';
import { LITERACY_CLIPS } from '../literacy/words';
import { canSpeak, loadClips, speak, stopSpeaking } from '../speech';
import { isKnownSkill } from '../../shared/maths/untimed';
import { lessonSkillOf } from '../../shared/maths/lessons';
import { LessonButton } from './LessonButton';
import { reloadFresh } from '../freshLoad';
import './maths.css';

/** How long the feedback shows, in milliseconds. */
export const FEEDBACK_MS = { right: 800, wrong: 2000 };
/** A finished sentence takes longer to read than a sum (literacy questions). */
const LITERACY_WRONG_MS = 4000;
/** How long a literacy answer is said to have taken, at most. */
const LITERACY_MS = 1000;
/** With a reason to read as well, it waits for "Got it", or this long. */
const LITERACY_WHY_MS = 20000;
const MAX_DIGITS = 3;

const PAD_KEY = 'sgh-scribble-open';

/**
 * Timed or not (James, 2 Dec 2026): every ladder question shows a clock badge, a clock for timed and a crossed-out clock for
 * untimed, and the first question after a change between the two says so. Untimed skills also say "take your time" under the
 * question (1 Dec 2026). The defaults are in shared/maths/untimed.ts and a school admin switches skills on Admin -> Ladder
 * timing; the list is loaded on first use (so the ladder isn't pulled into every game's bundle), the switches at most once a minute.
 */
let timingModule: typeof import('../../shared/maths/untimed') | null = null;
let timingLoad: Promise<void> | null = null;
const loadTimingModule = () =>
  (timingLoad ??= import('../../shared/maths/untimed')
    .then((m) => {
      timingModule = m;
    })
    .catch(() => undefined));
const refreshSwitches = () =>
  import('../lib/supabase')
    .then(({ supabase }) => timingModule?.refreshTiming(() => supabase.rpc('ladder_timing_list')))
    .catch(() => undefined);
const timingOf = (key: string | undefined, skill: string | undefined): Timing | null => {
  if (!timingModule) return null;
  // A server-marked game sends the ladder skill instead of the key (the key could give the answer away).
  if (skill) return timingModule.isSkillUntimed(skill) ? 'untimed' : 'timed';
  return !key || !timingModule.isLadderKey(key) ? null : timingModule.isUntimed(key) ? 'untimed' : 'timed';
};
const useTiming = (key: string | undefined, skill: string | undefined): Timing | null => {
  const [, loaded] = useState(0);
  useEffect(() => {
    if (!key && !skill) return;
    let live = true;
    void loadTimingModule()
      .then(() => {
        if (live) loaded((n) => n + 1);
        return refreshSwitches();
      })
      .then(() => live && loaded((n) => n + 1));
    return () => {
      live = false;
    };
  }, [key, skill]);
  return timingOf(key, skill);
};

/** The timing of the last ladder question shown, so the first one after a change can say so. */
let lastTiming: Timing | null = null;
const CUE_MS = 4000;

const FEEDBACK_KEY = 'sgh-feedback-open';
const readOpen = (key: string) => {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};
const readPadOpen = () => readOpen(PAD_KEY);

const FRACTION = /^(?:(\d+|\?) )?(\d+|\?)\/(\d+|\?)$/;

/** Small letters, numbers and signs, with no word of two letters and no unit after a number (6.1 L, 4 h): 3x + 2, a², t. */
const ALGEBRA = /^(?=.*[a-z])(?!.*[a-z]{2})(?!.*\d\s+[a-z])[a-z\d\s+−×÷=.²³()]+$/;

/** Numbers each followed by a short unit: 9.1 km, 1/3 h, 4 h 15 min, 2 cm², 6.1 L. */
const QUANTITY = /^[\d.,/½]+ (?:[a-z]{4,12}|[a-zA-Z]{1,3})[²³]?( [\d.,/½]+ (?:[a-z]{4,12}|[a-zA-Z]{1,3})[²³]?)*$/;

/** Units written as words (one, many). Squared and cubed units (cm², m³) keep their short form. */
const UNIT_WORDS: Record<string, [string, string]> = {
  h: ['hour', 'hours'],
  min: ['minute', 'minutes'],
  s: ['second', 'seconds'],
  km: ['kilometre', 'kilometres'],
  m: ['metre', 'metres'],
  cm: ['centimetre', 'centimetres'],
  mm: ['millimetre', 'millimetres'],
  kg: ['kilogram', 'kilograms'],
  g: ['gram', 'grams'],
  L: ['litre', 'litres'],
  mL: ['millilitre', 'millilitres'],
};

/**
 * Units as words (James, 26 Nov 2026: "3 h = ? min" should read "3 hours = ? minutes", "8 km = ? m" "8 kilometres = ?
 * metres"; "2 min = ? s" is "2 minutes = ? seconds"): a unit after a number becomes its word, and a lone unit right after the blank becomes the plural.
 */
export function unitWords(text: string, unit?: boolean): string {
  if (unit && UNIT_WORDS[text]) return UNIT_WORDS[text][1];
  return text.replace(/(^|\s)([\d.,/½]+) (h|min|s|km|m|cm|mm|kg|g|L|mL)(?=\s|$)/g, (_m, pre: string, n: string, u: string) => {
    const one = n === '1' || n === '½' || /^\d+\/\d+$/.test(n);
    return `${pre}${n} ${UNIT_WORDS[u][one ? 0 : 1]}`;
  });
}

/** "Biggest = ?" says what it means in words for young readers: "The biggest is ?" (Years 1-3 review, 4 Dec 2026). */
const IS_WORDS: Record<string, string> = {
  Biggest: 'The biggest is',
  Smallest: 'The smallest is',
  Odd: 'The odd one is',
  Even: 'The even one is',
  True: 'The true one is',
  Shaded: 'The shaded part is',
  'Fraction shaded': 'The shaded part is',
  'Not shaded': 'The part not shaded is',
  'Fraction not shaded': 'The part not shaded is',
  // Years 4-6 review (5 Dec 2026): "Range = ?", "Area = ? cm²", "Opposite angle = ?°" as sentences too.
  Range: 'The range is',
  Mean: 'The mean is',
  Area: 'The area is',
  Volume: 'The volume is',
  Perimeter: 'The perimeter is',
  'Opposite angle': 'The opposite angle is',
  'Next angle': 'The next angle is',
  // Years 7-8 review (5 Dec 2026).
  Mode: 'The mode is',
  Median: 'The median is',
  Side: 'Each side is',
  Diameter: 'The diameter is',
  Radius: 'The radius is',
  'Exterior angle': 'Each outside angle is',
  'Angle sum': 'The inside angles add up to',
  'Prime number': 'The prime number is',
  'Not prime': 'The one that is not prime is',
  'Bigger part': 'The bigger part is',
  'Sale price': 'The sale price is',
  'New price': 'The new price is',
  // PAT skills (5 Dec 2026).
  Change: 'Your change is',
};

/** A label that reads best with a colon before the answer: "Smallest to largest: ?", "Cubes in all: ?" (PAT, 5 Dec 2026). */
const COLON_LABEL = /^(Smallest to largest|In between|Cubes in .+|(Least|Most) likely|[A-Z][a-z]+ (left|altogether))$/;

/**
 * PAT kid-friendly pass (James, 5 Dec 2026: "not kid friendly at all"): sentences split over parts get their full stops
 * ("The 5th is a Wednesday. The 12th is a ?"), a label gets a colon, and a few PAT shapes read as plain sentences.
 */
function patSentences(parts: readonly string[]): string[] | null {
  const n = parts.length;
  if (n < 2 || parts[n - 1] !== '?') return null;
  // "100 beads, 5 by 7 showing = ?" is "5 by 7 showing. Covered: ?" (the picture shows the 100 beads).
  const frame = n === 3 && parts[1] === '=' ? /^100 beads, (.+) showing$/.exec(parts[0]) : null;
  if (frame) return [`${frame[1]} showing.`, 'Covered:', '?'];
  // "🐶🐱🐱🐱 dogs = ?" is "🐶🐱🐱🐱 Dogs: ?".
  if (n === 4 && parts[2] === '=' && /\p{Extended_Pictographic}/u.test(parts[0]) && !/[A-Za-z]/.test(parts[0]) && /^[a-z]+( [a-z]+)?$/.test(parts[1])) return [parts[0], `${parts[1][0].toUpperCase()}${parts[1].slice(1)}:`, '?'];
  // "Arrow ⬅️ quarter turn anticlockwise ?" is "Arrow ⬅️ turns a quarter turn anticlockwise. Now it points ?".
  const turn = n === 3 && /^Arrow /.test(parts[0]) ? /^(three-quarter|quarter|half) turn ((?:anti)?clockwise)$/.exec(parts[1]) : null;
  if (turn) return [`${parts[0]} turns ${turn[1] === 'three-quarter' ? 'three quarters of a turn' : `a ${turn[1]} turn`} ${turn[2]}.`, 'Now it points', '?'];
  if (parts.some((t, i) => i < n - 2 && /^[+−×÷=<>≤≥]$/.test(t))) return null;
  const words = (t: string) => /^[A-Z0-9$][^=?]* [^=?]*[A-Za-z0-9c]$/.test(t);
  const startsSentence = (t: string | undefined) => t !== undefined && (/^[A-Z]/.test(t) || /^\d+ [A-Z]/.test(t));
  let changed = false;
  const out = parts.map((t, i) => {
    if (i < n - 2 && words(t) && startsSentence(parts[i + 1]) && (parts[i + 1].includes(' ') || parts[i + 1] === 'Change')) {
      changed = true;
      return `${t}.`;
    }
    if (i === n - 2 && COLON_LABEL.test(t)) {
      changed = true;
      return `${t}:`;
    }
    return t;
  });
  // "… Change = ?" at the end of a sentence run: "Your change is ?".
  if (n >= 3 && out[n - 2] === '=' && IS_WORDS[out[n - 3]]) return [...out.slice(0, n - 3), IS_WORDS[out[n - 3]], '?'];
  return changed ? out : null;
}

/**
 * Equal rows typed in any game (Swamp Hen's Reed Rows skills): "Plant 4 rows of 6" is "Plant 4 rows of 6. How many
 * shoots? ?", "Share 24 into 4 rows" is "Share 24 shoots into 4 equal rows. How many in each row? ?".
 */
function rowSentences(p: readonly string[]): string[] | null {
  const at = p[0] === 'Which' && p[1] === 'is' ? 2 : 1;
  const num = (t: string | undefined) => t !== undefined && /^\d+$/.test(t);
  if (p[0] === 'Share' && p.length === 5 && num(p[1]) && p[2] === 'into' && num(p[3]) && p[4] === 'rows') return [`Share ${p[1]} shoots into ${p[3]} equal rows.`, 'How many in each row?', '?'];
  if (!['Plant', 'Turn', 'Which', 'Cut'].includes(p[0]) || p.length !== at + 4 || !num(p[at]) || p[at + 1] !== 'rows' || p[at + 2] !== 'of' || !num(p[at + 3])) return null;
  const rows = `${p[at]} rows of ${p[at + 3]}`;
  const line = p[0] === 'Plant' ? `Plant ${rows}.` : p[0] === 'Turn' ? `Turn ${rows} round.` : p[0] === 'Cut' ? `Cut ${rows} into parts you know.` : `${rows[0].toUpperCase()}${rows.slice(1)}.`;
  return [line, 'How many shoots?', '?'];
}

/** A real word in the question line ("Double", "Half of", "less than"), not algebra (3a) or a unit (cm). */
const SENTENCE_WORD = /^[A-Za-z][a-z]{2,}( [a-z]+)*$/;

const SHAPE_CLUES: Record<string, string> = {
  'Round, with no corners': 'A round shape with no corners',
  '3 straight sides': 'A shape with 3 straight sides',
  '4 sides, all the same': 'A shape with 4 sides, all the same,',
  '4 sides, 2 long and 2 short': 'A shape with 4 sides, 2 long and 2 short,',
};

/**
 * Questions that are a game's picture when played there (counting berries, a number line), asked typed by a teacher's or a
 * pupil's own focus: the picture above shows the number (pictures/rules.ts), so the line must not print the answer.
 */
function typedPictureLine(p: readonly string[]): string[] | null {
  const tail = p.slice(-3).join(' ');
  if (p[0] === 'Plate' && p[1] === 'of' && tail === 'more: how many?') return [`${p[2]} berries on a plate and 1 more.`, 'How many berries?', '?'];
  if (p[0] === 'Count' && tail === 'berries: how many?') return ['Count the berries.', 'How many are there?', '?'];
  const line = (p.length === 6 && (p[0] === 'Place' || p[0] === 'Read') && p[2] === 'on' && p[5] === 'line') || (p.length === 4 && p[0] === 'Zoom' && p[2] === 'at');
  return line ? ['What number is at the arrow?', '?'] : null;
}

/**
 * The question line as shown: a word label "= ?" reads as a sentence ("Odd = ?" is "The odd one is ?", "eighteen = ?" is
 * "eighteen is ?", "Ducks now = ?" is "Ducks now: ?", "Share 12 between 2 = ?" is "Share 12 between 2. Each gets ?"). Only
 * what is drawn changes: marking, Help me and Hear it still use the question's own parts.
 */
export function friendlyParts(parts: readonly string[]): string[] {
  const typed = typedPictureLine(parts);
  if (typed) return typed;
  // A real minus sign, like everywhere else (the parts keep the hyphen they are saved and marked with).
  if (parts.includes('see-saw:')) return parts.map((p) => (p === '-' ? '−' : p));
  // Flat shapes: "3 straight sides is a ?" is "A shape with 3 straight sides is a ?".
  if (parts.length === 3 && parts[1] === 'is a' && SHAPE_CLUES[parts[0]]) return [SHAPE_CLUES[parts[0]], parts[1], parts[2]];
  if (parts.length === 4 && parts[0] === 'Simplify' && parts[2] === '=' && parts[3] === '?') return ['Simplest form of', parts[1], 'is', '?'];
  // A table question: the answer can be 1, so never "? children".
  if (parts.length === 2 && parts[0] === '?' && /^children /.test(parts[1])) {
    // The prompt above has already asked it in full, so a line too long for a phone only names what to count.
    const full = `Number of children who ${parts[1].slice('children '.length)}:`;
    return [full.length > 31 ? 'Number of children:' : full, '?'];
  }
  if (parts.length === 2 && parts[0] === '?' && /^plants are /.test(parts[1])) return ['Number of plants:', '?'];
  if (parts.length === 2 && parts[0] === '?' && /^more children /.test(parts[1])) return ['How many more:', '?'];
  const rows = rowSentences(parts);
  if (rows) return rows;
  const pat = patSentences(parts);
  if (pat) return pat;
  const n = parts.length;
  // A label with a unit or degrees after the blank: "Area = ? cm²" is "The area is ? cm²", "Opposite angle = ?°".
  if (n === 4 && parts[1] === '=' && parts[2] === '?' && IS_WORDS[parts[0]]) return [IS_WORDS[parts[0]], '?', parts[3]];
  if (n === 3 && parts[1] === '=' && parts[2] === '?°' && IS_WORDS[parts[0]]) return [IS_WORDS[parts[0]], '?°'];
  // Money after the label: "Sale price = $ ?" is "The sale price is $ ?". A compass turn: "SE to S = ?°" is "From SE to S is ?°".
  if (n === 4 && parts[1] === '=' && parts[2] === '$' && parts[3] === '?' && IS_WORDS[parts[0]]) return [IS_WORDS[parts[0]], '$', '?'];
  if (n === 5 && parts[1] === 'to' && parts[3] === '=' && parts[4] === '?°' && /^[NESW]{1,2}$/.test(parts[0])) return ['From', parts[0], 'to', parts[2], 'is', '?°'];
  if (n < 3 || parts[n - 1] !== '?' || parts[n - 2] !== '=') return [...parts];
  const before = parts.slice(0, n - 2);
  const last = before[before.length - 1];
  if (before.length === 1 && (COLON_LABEL.test(last) || /^Cubes in /.test(last))) return [`${last}:`, '?'];
  if (before.length === 1 && / gets$/.test(last)) return [last, '?'];
  // "Chance of blue = ?" is "The chance of blue is ?"; "Round 848 383 to the nearest ten thousand = ?" is "848 383 rounded
  // to the nearest ten thousand is ?" (Years 4-6 review, 5 Dec 2026).
  if (before.length === 1 && /^Chance of /.test(last)) return [`The ${last[0].toLowerCase()}${last.slice(1)} is`, '?'];
  if (before.length === 3 && before[0] === 'Round' && /^to the nearest /.test(before[2])) return [before[1], `rounded ${before[2]} is`, '?'];
  if (before.length === 1 && IS_WORDS[last]) return [IS_WORDS[last], '?'];
  // "HCF of 20 and 32 = ?", "10th term = ?", "Divisible by 6 = ?" (Years 7-8 review).
  if (before.length === 1 && /^(HCF|LCM) of \d+ and \d+$|^\d+(st|nd|rd|th) term$/.test(last)) return [`The ${last} is`, '?'];
  if (before.length === 1 && /^Divisible by \d+$/.test(last)) return [`The one ${last[0].toLowerCase()}${last.slice(1)} is`, '?'];
  if (before.length === 1 && /^[A-Za-zāēīōū ]+$/.test(last)) return [`${last} is`, '?'];
  if (before.length === 1 && /^Share \d+ between \d+$/.test(last)) return [`${last}. Each gets`, '?'];
  if (before.length === 1 && /^How many \d+s in \d+$/.test(last)) return [`${last}?`, '?'];
  if (/^(now|altogether|left)$/.test(last) && before.every((t) => /^[A-Za-z]+$/.test(t))) return [`${before.join(' ')}:`, '?'];
  // A sentence with a number in it and no sum: "Double 150 = ?", "10 less than 5532 = ?" read "… is ?".
  if (before.length > 1 && before.some((t) => SENTENCE_WORD.test(t)) && !before.some((t) => /^[+−×÷=<>≤≥]$/.test(t))) return [...before, 'is', '?'];
  return [...parts];
}

/** "3 019 600" never breaks over two lines in a help card. */
const wholeNumbers = (text: string) => text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');

/** A lone letter between two words ("Untie a bundle") is the word "a", not algebra: shown small like the words round it. */
export const inSentence = (parts: readonly string[], i: number): boolean => {
  const isWord = (t: string | undefined) => t !== undefined && /^[A-Za-z]{2,}[,.:?]?$/.test(t);
  return /^[a-zA-Z]$/.test(parts[i]) && isWord(parts[i - 1]) && isWord(parts[i + 1]);
};

/** One part of the question: a fraction, a word, algebra, or a plain number or sign. `blank` stands in for '?'. */
function Part({ text: raw, blank, unit, word }: { text: string; blank: ReactNode; unit?: boolean; word?: boolean }) {
  const text = unitWords(raw, unit);
  const fill = (piece: string) => (piece === '?' ? blank : piece);
  const f = FRACTION.exec(text);
  if (f) {
    return (
      <span className="qfrac">
        {f[1] !== undefined && <span className="qfrac__whole">{fill(f[1])}</span>}
        <span className="qfrac__stack">
          <span className="qfrac__top">{fill(f[2])}</span>
          <span className="qfrac__bottom">{fill(f[3])}</span>
        </span>
      </span>
    );
  }
  // A gap in a list ('?,' in 6, 8, ?, 12) keeps its comma after the blank, and an angle ('?°') its degree sign.
  // A letter after it is algebra: '?a' in 3a + a + a = ?a.
  const gap = /^\?([,;]|°C?|[a-z])?$/.exec(text);
  if (gap) return <span className="question__gap question__algebra">{blank}{gap[1] && /[a-z]/.test(gap[1]) ? <i>{gap[1]}</i> : (gap[1] ?? '')}</span>;
  // Algebra (7y + 3, s², 4x + 3x, t) is maths, shown as big as the numbers with its letters in italics. A lone letter right
  // after the blank is a unit (? m, ? a), shown small like a word.
  if (ALGEBRA.test(text) && !unit && !word) return <span className="question__algebra">{[...text].map((c, k) => (/[a-z]/i.test(c) ? <i key={k}>{c}</i> : c))}</span>;
  // A measure (9.1 km, 4 h 15 min, 3 m²): numbers as big as the sum, units small like words.
  if (QUANTITY.test(text))
    return (
      <span className="question__quantity">
        {text.split(' ').map((t, k) => (/\d/.test(t) ? <span key={k}>{t}</span> : <span key={k} className="question__unit">{t}</span>))}
      </span>
    );
  // A blank inside words, like a coordinate "Now at (7, ?)": the answer box goes where the ? is (James, 27 Nov 2026: on
  // phones there was no box to see the answer go into).
  const inWords = /^(.*[(,]\s?)\?(\s?[,)].*)$/.exec(text);
  if (inWords && /[a-z]/i.test(text))
    return (
      <span className="question__word">
        {inWords[1]}
        {blank}
        {inWords[2]}
      </span>
    );
  if (/[a-z]/i.test(text)) return <span className="question__word">{text}</span>;
  return <span>{text}</span>;
}

/**
 * What the "r" in a division means, with a worked example and dots in groups. The example is never the question itself.
 */
export function RemainderHelp({ parts }: { parts: string[] }) {
  // A big dividend draws a tall picture, so keep this box to its first line.
  if (Number(parts[0]) > 60) {
    return (
      <div className="remainder-help">
        <p>
          <strong>r</strong> means <strong>remainder</strong>: what is left over when you share into equal groups.
        </p>
      </div>
    );
  }
  const [n, d] = parts[0] === '14' && parts[2] === '4' ? [9, 4] : [14, 4];
  const q = Math.floor(n / d);
  const r = n % d;
  const groups = [...Array.from({ length: q }, () => d), r];
  return (
    <div className="remainder-help">
      <p>
        <strong>r</strong> means <strong>remainder</strong>: what is left over when you share into equal groups.
      </p>
      <p className="remainder-help__sum">
        {n} ÷ {d} = {q} r {r}
      </p>
      <p className="remainder-help__dots" aria-hidden="true">
        {groups.map((size, i) => (
          <span key={i} className={i === q ? 'remainder-help__left' : 'remainder-help__group'}>
            {'●'.repeat(size)}
          </span>
        ))}
      </p>
      <p>
        {d} goes into {n} {q} times ({q} × {d} = {q * d}), and {r} is left over.
      </p>
    </div>
  );
}

/** A small grid for "which point is on the x-axis" questions: the first number goes across, the second goes up. */
export function AxisHelp() {
  const step = 18;
  const o = { x: 26, y: 112 };
  const at = (x: number, y: number) => ({ cx: o.x + x * step, cy: o.y - y * step });
  return (
    <div className="remainder-help axis-help">
      <svg viewBox="0 0 150 132" className="axis-help__pic" aria-hidden="true" focusable="false">
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} className="axis-help__grid">
            <line x1={o.x + i * step} y1={o.y} x2={o.x + i * step} y2={o.y - 5 * step} />
            {i < 6 && <line x1={o.x} y1={o.y - i * step} x2={o.x + 6 * step} y2={o.y - i * step} />}
          </g>
        ))}
        <line x1={o.x} y1={o.y} x2={o.x + 6 * step + 8} y2={o.y} className="axis-help__axis axis-help__axis--x" />
        <line x1={o.x} y1={o.y} x2={o.x} y2={o.y - 5 * step - 8} className="axis-help__axis axis-help__axis--y" />
        <text x={o.x + 6 * step + 4} y={o.y + 14} className="axis-help__name">x</text>
        <text x={o.x - 14} y={o.y - 5 * step - 2} className="axis-help__name">y</text>
        <circle {...at(4, 0)} r={5} className="axis-help__dot axis-help__dot--x" />
        <text x={at(4, 0).cx - 12} y={o.y + 16} className="axis-help__label">(4, 0)</text>
        <circle {...at(0, 3)} r={5} className="axis-help__dot axis-help__dot--y" />
        <text x={o.x + 8} y={at(0, 3).cy + 4} className="axis-help__label">(0, 3)</text>
      </svg>
      <p>
        A point is (<strong>across</strong>, <strong>up</strong>).
      </p>
      <p>
        On the <strong className="axis-help__x">x-axis</strong> (the line going across) the <strong>second</strong> number is 0, like (4, 0).
      </p>
      <p>
        On the <strong className="axis-help__y">y-axis</strong> (the line going up) the <strong>first</strong> number is 0, like (0, 3).
      </p>
    </div>
  );
}

/**
 * Adding or taking away fractions with different bottoms: which fraction to change into an equivalent one and how, worked
 * from this question's own numbers. It stops before the final answer ("1/8 + 6/8 = ?/8").
 */
const PARTS_NAMES: Record<number, string> = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths', 15: 'fifteenths', 16: 'sixteenths', 20: 'twentieths', 24: 'twenty-fourths', 100: 'hundredths' };

export function FractionHelp({ parts }: { parts: string[] }) {
  const steps = fractionSteps(parts);
  if (!steps) return null;
  const { a, b, sign, bottom, changes } = steps;
  const after = ([n, d]: [number, number]) => (d === bottom ? [n, d] : [n * (bottom / d), bottom]);
  const [a2, b2] = [after(a), after(b)];
  const f = (n: number, d: number) => <Part text={`${n}/${d}`} blank={null} />;
  const one = changes.length === 1;
  const word = sign === '+' ? 'add' : 'take away';
  const named = PARTS_NAMES[bottom] ?? `${bottom}ths`;
  return (
    <div className="remainder-help fraction-help">
      <p>
        <strong>Make the bottoms the same</strong> before you {word}.
      </p>
      <p>
        {one
          ? `${bottom} is a multiple of ${changes[0].d}, so change ${changes[0].n}/${changes[0].d} into ${named}.`
          : `${a[1]} and ${b[1]} both go into ${bottom}, so change both fractions into ${named}.`}
      </p>
      {changes.map((c) => (
        <p key={`${c.n}/${c.d}`} className="fraction-help__step">
          {f(c.n, c.d)} <span>× {c.by} top and bottom</span> = {f(c.n * c.by, bottom)}
        </p>
      ))}
      <p className="fraction-help__step">
        {f(a2[0], a2[1])} {sign} {f(b2[0], b2[1])} = <Part text={`?/${bottom}`} blank="?" />
      </p>
      <p>Now {word} the tops. The bottom stays {bottom}.</p>
    </div>
  );
}

/**
 * Hours into minutes (or minutes into seconds): 1 hour is 60 minutes, so use the 6 times table. The worked example is never
 * the question itself, and the box never states the fact the question asks for (no "1 hour = 60 minutes" on a 1 h question).
 */
export function HoursHelp({ parts }: { parts: string[] }) {
  // Hours and minutes when the first part is hours, else minutes and seconds.
  const hours = /^\d+ h(\s|$)/.test(parts[0] ?? '') ? parts[0] : undefined;
  const mins = parts.includes('s') && /^\d+ min$/.test(parts[0] ?? '') ? parts[0] : undefined;
  const shown = hours ?? mins;
  const asked = shown ? /^(\d+) (h|min)(?:\s|$)/.exec(shown) : null;
  if (!asked || shown === '1 h' || shown === '1 min') return null;
  const [big, small] = asked[2] === 'min' ? ['minute', 'seconds'] : ['hour', 'minutes'];
  const ex = Number(asked[1]) === 4 ? 5 : 4;
  return (
    <div className="remainder-help">
      <p>
        <strong>1 {big} = 60 {small}.</strong> Use your <strong>6 times table</strong>, then put a 0 on the end.
      </p>
      <p className="remainder-help__sum">
        {ex} × 6 = {ex * 6}, so {ex} × 60 = {ex * 60}
      </p>
      <p>
        {ex} {big}s = {ex * 60} {small}.
      </p>
    </div>
  );
}

/** Changing a metric unit: the fact, multiply or divide, and a worked example that is never the question itself. */
export function UnitHelp({ parts }: { parts: string[] }) {
  const steps = unitSteps(parts);
  if (!steps) return null;
  const { from, to, big, small, factor, times, n } = steps;
  const word = (u: string, many = true) => unitWords(`${many ? 2 : 1} ${u}`).split(' ')[1];
  const sign = times ? '×' : '÷';
  // A tidy example: whole numbers of the big unit going down, whole lots of the big unit going up.
  const exBig = n === 3 || n === 3 * factor ? 5 : 3;
  const [exFrom, exTo] = times ? [exBig, exBig * factor] : [exBig * factor, exBig];
  return (
    <div className="remainder-help">
      {/* "1000 mL = ? L": the fact is the answer, so leave it out. */}
      {(times || n !== factor) && (
        <p>
          <strong>
            1 {word(big, false)} = {factor} {word(small)}.
          </strong>
        </p>
      )}
      <p>
        {word(from).replace(/^./, (c) => c.toUpperCase())} to {word(to)}: there are {times ? 'more' : 'fewer'} of them, so <strong>{times ? 'multiply' : 'divide'} by {factor}</strong>.
      </p>
      <p className="remainder-help__sum">
        {unitWords(`${exFrom} ${from}`)} = {exFrom} {sign} {factor} = {unitWords(`${exTo} ${to}`)}
      </p>
    </div>
  );
}

const DIRECTIONS = ['north', 'east', 'south', 'west'];

/** A little clock with a curved arrow round its top: the way its hands go (clockwise) or back the other way (James, 27 Nov 2026). */
function TurnClock({ way }: { way: 'clockwise' | 'anticlockwise' }) {
  const cw = way === 'clockwise';
  // A point on a circle round the middle, measured clockwise from 12 o'clock.
  const at = (r: number, deg: number) => [50 + r * Math.sin((deg * Math.PI) / 180), 50 - r * Math.cos((deg * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
  const [from, to] = cw ? [-55, 55] : [55, -55];
  const id = `turn-arrow-${way}`;
  return (
    <figure className="turn-help__clock" data-way={way}>
      <svg viewBox="0 0 100 100" width="110" height="110" role="img" aria-label={`A clock with an arrow going ${way}`}>
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>
        <circle cx="50" cy="50" r="30" className="turn-help__face" />
        {[12, 3, 6, 9].map((h) => {
          const [x, y] = at(21, h * 30).split(' ');
          return (
            <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fill="currentColor">
              {h}
            </text>
          );
        })}
        <line x1="50" y1="50" x2="50" y2="34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="50" y1="50" x2="60" y2="50" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M ${at(42, from)} A 42 42 0 0 ${cw ? 1 : 0} ${at(42, to)}`} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" markerEnd={`url(#${id})`} className="turn-help__arrow" />
      </svg>
      <figcaption>{cw ? 'Clockwise' : 'Anticlockwise'}</figcaption>
    </figure>
  );
}

/** Turning on a compass: clockwise order, how many steps each turn is, and a worked example that is never the question. */
export function TurnHelp({ parts }: { parts: string[] }) {
  const m = /^(?:You )?face (north|east|south|west)/i.exec(parts[0] ?? '');
  const start = m ? DIRECTIONS.indexOf(m[1].toLowerCase()) : 0;
  // Where this question ends up, so the example never shows it (James: the box must not give the answer).
  const text = parts.join(' ');
  const steps = /half turn/i.test(text) ? 2 : /(\d+) quarter/i.exec(text) ? Number(/(\d+) quarter/i.exec(text)![1]) : 1;
  const answer = (((start + (/anticlockwise/i.test(text) ? -steps : steps)) % 4) + 4) % 4;
  const ex = [0, 1, 2, 3].find((e) => e !== start && e !== answer && (e + 1) % 4 !== answer) ?? 0;
  return (
    <div className="remainder-help">
      <div className="turn-help__clocks">
        <TurnClock way="clockwise" />
        <TurnClock way="anticlockwise" />
      </div>
      <p>
        <strong>Clockwise</strong> goes north → east → south → west, the way a clock&rsquo;s hands go. <strong>Anticlockwise</strong> goes back the other way.
      </p>
      <p>A quarter turn moves 1 step, a half turn 2 steps, a three-quarter turn 3 steps.</p>
      <p className="remainder-help__sum">
        Face {DIRECTIONS[ex]}, make a quarter turn clockwise → {DIRECTIONS[(ex + 1) % 4]}
      </p>
    </div>
  );
}

/** What a screen reader says for the digits typed so far: "4.15" is "4 point 1 5", "4." is "4 point". */
function spokenTyped(typed: string): string {
  const [whole, fraction] = typed.split('.');
  return typed.includes('.') ? `${whole} point ${fraction.split('').join(' ')}`.trim() : whole;
}

/** A choice button's text: fractions drawn as fractions. */
const choiceText = (label: string) => (FRACTION.test(label) ? <Part text={label} blank={null} /> : label);

/**
 * A choice with no label of its own, written the way the question writes numbers (Years 4-6 review, 5 Dec 2026): 12 500 not
 * 12500, and money with its cents ("$ ?" with choices 2.10, not 2.1).
 */
export function choiceShown(parts: readonly string[], choice: number): string {
  if (parts.includes('$') && !Number.isInteger(choice)) return choice.toFixed(2);
  return show(choice);
}


/** Under the skip button when the class has 3 skips per game. */
export function SkipsLeft({ left }: { left: number }) {
  return <p className="question__skips">{left > 0 ? `Skips left: ${left}` : 'No skips left in this game'}</p>;
}

/** What the box needs of a question. `answer` is missing when the game's server keeps it secret until marked. */
/**
 * Smaller text for long choice labels ("parallelogram", "5:50 pm", "even chance"), so a word fits its button beside the key
 * number instead of running under it or out of the box.
 */
function choicesSize(labels: readonly string[] | undefined): string {
  // A word that can't break ("parallelogram") or a long list of numbers ("27, 97, 367, 441") gets the whole row: two side
  // by side ran out of their buttons on a 360px phone (ladder phone check, 5 Dec 2026).
  const longestWord = Math.max(0, ...(labels ?? []).flatMap((l) => l.split(' ').map((w) => w.length)));
  // Numbers never break over two lines ("637 / 630" on phones, Years 4-6 review): a size for their length instead.
  if (labels?.length && labels.every((l) => /^[−\d .,:$/]+( ?[ap]m)?$/.test(l))) {
    const most = Math.max(...labels.map((l) => l.length));
    if (most >= 13) return ' question__choices--nums question__choices--one question__choices--mid';
    return ` question__choices--nums${most >= 10 ? ' question__choices--xlong' : most >= 8 ? ' question__choices--long' : most >= 6 ? ' question__choices--mid' : ''}`;
  }
  if (longestWord >= 12) return ' question__choices--one question__choices--long';
  // A run of pattern pictures ("■ ■ ★ ■", "🐱 🐶 🐟") is wide for its letters: sized by how many pictures it has, so four of
  // them fit on one line on a phone (Years 1-3 review, 4 Dec 2026).
  // A picture in front of a word ("⬇️ down") is as wide as two more letters (ladder phone check, 5 Dec 2026).
  const pictured = (l: string) => (/\p{Extended_Pictographic}/u.test(l) ? 2 : 0);
  const width = (l: string) => (/[a-z0-9]/i.test(l) || !l.includes(' ') ? l.length + (/[a-z]/i.test(l) ? pictured(l) : 0) : [6, 6, 6, 12][Math.min(l.split(' ').length, 4) - 1]);
  const longest = Math.max(0, ...(labels ?? []).map(width));
  // On a 360px phone (ladder phone check, 5 Dec 2026) "Wednesday" ran out of its button at the long size and "pentagon" at mid:
  // a word that can't break is sized by its own length.
  // A phrase of 13+ letters ("square-based pyramid", "quarter past 11") would wrap: the whole row, on one line.
  // The phone check's wrap test (5 Dec 2026) found "quarter past 11" and "50c + 20c + 10c" (13+) and "even chance" (11) on two lines.
  // Two words of 11+ letters ("even chance", "18 December") wrap beside the key number: the whole row too.
  if (longest >= 13 || (labels ?? []).some((l) => /[a-z]/i.test(l) && l.includes(' ') && l.length >= 11)) return ' question__choices--one question__choices--long';
  if ((labels ?? []).some((l) => /^\d+\.\d+%$/.test(l) && l.length >= 5)) return ' question__choices--mid';
  return longest >= 11 || longestWord >= 9 ? ' question__choices--xlong' : longest >= 9 || longestWord >= 8 ? ' question__choices--long' : longest >= 6 ? ' question__choices--mid' : '';
}

/** A literacy sentence: the gap is a line to fill, and becomes the answer once marked. */
function LiteracyLine({ text, filled }: { text: string; filled: string | null }) {
  if (fillGap(text, '') === null) return <>{markedRuns(text).map((r, i) => (r.mark === 'bold' ? <b key={i} className="question__bold">{r.text}</b> : r.mark === 'italic' ? <i key={i}>{r.text}</i> : r.text))}</>;
  return (
    <>
      {text.split(' ').map((word, i) => {
        const [before, after] = word.split(GAP);
        return (
          <span key={i}>
            {i > 0 && ' '}
            {after === undefined ? word : (
              <span className="question__gapword">
                {before}
                <span className="question__gap" data-filled={filled !== null || undefined}>{filled ?? <span className="sr-only">blank</span>}</span>
                {after}
              </span>
            )}
          </span>
        );
      })}
    </>
  );
}

/** What the comparison signs mean, with the "or equal to" signs spelled out (James, 26 Nov 2026). Only the signs on screen. */
function SymbolHelp({ shown }: { shown: string }) {
  const has = (c: string) => shown.includes(c);
  return (
    <ul className="symbol-help" aria-label="What the signs mean">
      {has('<') && <li><b>&lt;</b> means <strong>less than</strong>: 3 &lt; 8</li>}
      {has('>') && <li><b>&gt;</b> means <strong>greater than</strong>: 8 &gt; 3</li>}
      {has('≤') && (
        <li>
          <b>≤</b> means <strong>less than OR equal to</strong>. True if the left side is smaller, and also true if both sides are the same.
          <span className="symbol-help__eg">4 ≤ 5 ✓ · 5 ≤ 5 ✓ · 6 ≤ 5 ✗</span>
        </li>
      )}
      {has('≥') && (
        <li>
          <b>≥</b> means <strong>greater than OR equal to</strong>. True if the left side is bigger, and also true if both sides are the same.
          <span className="symbol-help__eg">6 ≥ 5 ✓ · 5 ≥ 5 ✓ · 4 ≥ 5 ✗</span>
        </li>
      )}
      {has('=') && <li><b>=</b> means <strong>the same as</strong>: 4 + 1 = 5</li>}
      {has('≠') && <li><b>≠</b> means <strong>not equal to</strong>: 5 ≠ 7</li>}
      {(has('<') || has('>')) && <li>The open mouth of &lt; and &gt; always faces the bigger number.</li>}
    </ul>
  );
}

/** A text to read first. A long one scrolls by itself, so the question and its choices stay on the screen; it fades at the bottom while there is more. */
function Passage({ text }: { text: readonly string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const look = () => {
    const el = box.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 6);
  };
  useEffect(() => {
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  });
  return (
    <div ref={box} className="question__passage" role="group" aria-label="Read this first" data-more={more || undefined} onScroll={look}>
      {text.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}

export type ShownQuestion = Pick<Question, 'id' | 'parts' | 'spoken' | 'prompt' | 'choices' | 'choiceLabels' | 'maxLength' | 'input' | 'figure' | 'literacy'> & { answer?: number };

/**
 * A marked answer, plus what it earned, e.g. "+15 mana" (shown under "Correct!"). `answer` is
 * the right answer, for when the game's server marked it (so the box didn't know it before). `end` is why, after a wrong
 * literacy answer.
 */
export type MarkedAnswer = AnswerResult & { reward?: string; answer?: number; end?: LiteracyEnd };

export function QuestionModal({
  question,
  title,
  note,
  onSubmit,
  onDone,
  onClose,
  closeLabel = 'Close',
  timeScale = 1,
  inline = false,
  secondsLeft = null,
  onHint,
  onShowMe,
  scribble = true,
  spot,
  closeIsSkip = true,
  helpMe = true,
}: {
  question: ShownQuestion;
  /** What the question is for, e.g. "Mana Well". */
  title: string;
  /** A line under the title, e.g. "Correct answers give mana". */
  note?: string;
  /** Marks the answer (the game records it). May take a moment, if the game's server does the marking. */
  onSubmit: (answer: number, ms: number) => MarkedAnswer | Promise<MarkedAnswer>;
  /** Called after the feedback has been shown. */
  onDone: (result: MarkedAnswer) => void;
  /** If given, the student may stop (a button, and Escape) before answering. The class's skip switch can take it away. */
  onClose?: () => void;
  closeLabel?: string;
  /** Tests set 0 to skip the feedback pause. */
  timeScale?: number;
  /** A card in the page, not a pop-up over it: no dimmed backdrop, no focus grab. */
  inline?: boolean;
  /** A countdown to show, when the game gives the question a time limit. */
  secondsLeft?: number | null;
  /**
   * Adds a "Hint" button, once per question (off unless given). Called the first time it is pressed; the game decides what
   * a right answer after a hint earns. The box only knows the answer if the game gave it (`question.answer`).
   */
  onHint?: () => void;
  /** Asks the game's server for a literacy question's answer and why, for Show me: the box doesn't know them (no button without this). */
  onShowMe?: () => Promise<LiteracyEnd>;
  /** A scribble pad beside the box, for working out. On by default; never shown for an inline card. */
  scribble?: boolean;
  /** The kind of question, for the teacher's skip counts (questionLog.ts). Taken from the title if not given. */
  spot?: string;
  /**
   * False when the close button isn't a way past a question (Gem Keep's "Well done", Maths Monsters' "Back"): the class's
   * "Skip button" switch then leaves it alone.
   */
  closeIsSkip?: boolean;
  /** False hides Help me (Century Club's Speed sets, which send their answers in batches: help goes with Chill and think). */
  helpMe?: boolean;
}) {
  const [typed, setTyped] = useState('');
  // Typing a number choice ("12.5"), not its place (typeChoice in questionKeys.ts).
  const [choiceTyped, setChoiceTyped] = useState('');
  const choicePause = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(choicePause.current), []);
  const choiceLabelsTyped = question.choices ? (question.choiceLabels ?? question.choices.map((c) => choiceShown(question.parts, c))) : [];
  const [result, setResult] = useState<MarkedAnswer | null>(null);
  const [checking, setChecking] = useState(false);
  const [trouble, setTrouble] = useState('');
  const [hint, setHint] = useState<ReturnType<typeof hintFor> | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const shownKeys = question as ShownQuestion & { factKey?: string; ladderSkill?: string };
  const timing = useTiming(shownKeys.factKey, shownKeys.ladderSkill);
  const untimed = timing === 'untimed';
  // The first ladder question after a change between timed and untimed says so, for a few seconds.
  const [cue, setCue] = useState<Timing | null>(null);
  useEffect(() => {
    if (!timing) return;
    const changed = lastTiming !== null && lastTiming !== timing;
    lastTiming = timing;
    if (!changed) return;
    setCue(timing);
    const t = window.setTimeout(() => setCue(null), CUE_MS);
    return () => window.clearTimeout(t);
  }, [timing, question.id]);
  // "Hear it" (James, 4 Dec 2026): the device's own voice reads the question, then the choices when they are words.
  const voice = useMemo(() => canSpeak(), []);
  const heard = useRef(false);
  // Help me read aloud, in parts, for Years 1-3 pupils (James, 4 Dec 2026).
  const helpVoice = useMemo(() => voice && readsHelpAloud(), [voice]);
  /** Literacy says what is recorded, line by line: letters by name, and Bella rather than the device's voice (James, 26 Dec 2026). */
  const sayLiteracy = (lines: readonly string[]) => {
    heard.current = true;
    loadClips(lines, LITERACY_CLIPS);
    const from = (i: number): void => speak(lines[i], LITERACY_CLIPS, i < lines.length - 1 ? () => from(i + 1) : undefined);
    from(0);
  };
  const sayHelp = (text: string) => {
    heard.current = true;
    speak(text);
  };
  const hearIt = () => {
    if (question.literacy) return sayLiteracy(question.literacy.say);
    heard.current = true;
    const lines = [questionLine(question), ...choiceLines(question)];
    const from = (i: number): void => speak(lines[i], undefined, i < lines.length - 1 ? () => from(i + 1) : undefined);
    from(0);
  };
  // A question to listen to says itself once when it opens; the big button says it again. Many games hand over a fresh copy
  // of the question on every draw (Potion Shop, each time its coins go up), so it goes by what is said, not by the object.
  const sayOnOpen = useRef(hearIt);
  sayOnOpen.current = hearIt;
  const sayFirst = question.literacy?.listen ? question.literacy.say.join('\n') : '';
  useEffect(() => {
    if (sayFirst) sayOnOpen.current();
  }, [question.id, sayFirst]);
  // Stops only its own reading, so a game's voice line is never cut off.
  useEffect(
    () => () => {
      if (heard.current) stopSpeaking();
      heard.current = false;
    },
    [question.id],
  );
  const literacy = question.literacy;
  const help = literacy ? null : helpKind(question);
  // "Less than 90° is ?": the picture names must not come with the same words as the clue.
  const clueQuestion = /^(Between|Less|More|Exactly)/.test(question.parts[0] ?? '') && /kind of angle/i.test(question.prompt ?? '');
  // A picture of the numbers (ten-frames, a number line, fraction bars...) when the question has no figure of its own (H8).
  const picture = useMemo(() => {
    if (question.literacy) return null;
    const made = pictureFor(question);
    // A sharing question's finished groups are only drawn once Help me is open (`heap`, below).
    // Bars kept for Help me (they would show the answer) are not drawn above the question.
    return made?.kind === 'bars' ? { ...made, bars: made.bars.filter((b) => !b.helpOnly) } : made;
  }, [question]);
  // The pupil's secure facts, so a card can start from one they know ("You know 6 × 7"). Loaded the first time help opens.
  const [known, setKnown] = useState<Set<string> | null>(null);
  // Every kind of help, best first (James, 26 Nov 2026): the one that matches the picture, then other strategies (a fact
  // they know, doubling or halving), and counting in lots last.
  const cards = useMemo(
    () => (question.literacy ? [question.literacy.help, ...(question.literacy.more ?? [])].map((c): HelpCard => ({ kind: 'literacy', ...c })) : helpCardsFor(question, known ? { known: (key) => known.has(key) } : {})),
    [question, known],
  );
  const card = cards[0] ?? null;
  // "Watch it with Pip" (James, 24 Dec 2026): a moving, spoken lesson with this question's numbers, for the skills that have one.
  const lesson = useMemo(() => (question.literacy ? null : lessonFor(question)), [question]);
  const [watching, setWatching] = useState(false);
  // A Khan Academy video for this skill, if there is a good one. Not while a clock is running: watching would run it out.
  const lessonSkill = useMemo(() => lessonSkillOf(question as { factKey?: string; ladderSkill?: string }), [question]);
  // "Show me" (James, 4 Dec 2026): a pupil still stuck after the steps can see the working finished, with the answer.
  // Help me was already opened, so the answer doesn't count either way. The first card's ending that has one.
  const showMe = cards.find((c) => c.show?.length)?.show ?? null;
  const [showing, setShowing] = useState(false);
  // A literacy question's ending comes from the game's server when it is asked for.
  const [end, setEnd] = useState<LiteracyEnd | 'asking' | 'failed' | null>(null);
  // Help me was opened on this question (H1): the answer then doesn't count. Holds the call telling the database, so the
  // answer waits for it.
  const helped = useRef<{ id: ShownQuestion['id']; sent: Promise<void> } | null>(null);
  const openHelp = () => {
    setHelpOpen((o) => !o);
    if (!known && !literacy) void helpKnownFacts().then(setKnown);
    if (helped.current?.id !== question.id && !result) helped.current = { id: question.id, sent: helpOpened(card?.kind ?? help ?? 'help') };
  };
  // Show me taps are counted for the teacher's Help me panel, once per question and only before it is answered.
  const shownNow = useRef(question.id);
  shownNow.current = question.id;
  const shownFor = useRef<ShownQuestion['id'] | null>(null);
  const showAnswer = () => {
    if (literacy) {
      if (!onShowMe) return;
      const id = question.id;
      setEnd('asking');
      // The database hears that Help me is open first, so this answer can't count. A late reply never lands on the next question.
      void Promise.resolve(helped.current?.sent)
        .then(onShowMe)
        .then((e) => shownNow.current === id && setEnd(e), () => shownNow.current === id && setEnd('failed'));
    } else setShowing(true);
    if (shownFor.current !== question.id && !result) {
      shownFor.current = question.id;
      helpShown(card?.kind ?? help ?? 'help');
    }
  };
  const [streak, setStreak] = useState(0);
  const [padOpen, setPadOpen] = useState(readPadOpen);
  const shownAt = useRef(performance.now());
  const box = useRef<HTMLDivElement>(null);
  const titleId = `question-${question.id}-title`;
  // The class's "Skip button" switch (questionLog.ts): off, or no skips left, means no close button and no Escape.
  const skips = useSkipRule();
  const canClose = !!onClose && (!closeIsSkip || skips.canSkip);
  const close = () => {
    if (!onClose || (closeIsSkip && !spendSkip())) return;
    onClose();
  };

  // A new question: clear the answer and start the clock. A layout effect, so it runs before the box can be pressed:
  // a plain effect could run just after a quick first tap and wipe it, leaving the box waiting on "?".
  useLayoutEffect(() => {
    setTyped('');
    setResult(null);
    setChecking(false);
    setTrouble('');
    setHint(null);
    setHelpOpen(false);
    setShowing(false);
    setEnd(null);
    shownAt.current = performance.now();
    if (!inline) box.current?.focus({ preventScroll: true });
  }, [question.id, inline]);

  // Every question stays on one line (James, 26 Nov 2026): if it is too wide for the box ("(12 + 8) × 3 − 4 = ?",
  // "9 ÷ 4 = ? r 1"), the text shrinks to fit instead of wrapping onto a second line. Words are drawn at 0.42em, so a
  // question with words stops shrinking while they can still be read, and only then wraps. Re-fitted when the answer
  // typed in the blank grows, and when the window resizes.
  const fact = useRef<HTMLParagraphElement>(null);
  const shownParts = useMemo(() => (question.literacy ? question.parts : friendlyParts(question.parts)), [question]);
  const hasWords = question.parts.some((part) => /[a-z]/i.test(part));
  const shownAnswer = result ? 'done' : typed;
  useLayoutEffect(() => {
    const el = fact.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = '';
      delete el.dataset.wrap;
      // The nearest box that has a width: .question__main is display: contents when nothing sits beside the question,
      // and measuring it gave 0 room, so "6 × 5 ? 6 × 4" and "999 999 − ? = 999 599" wrapped (teachers, 28 Nov 2026).
      let holder = el.parentElement;
      while (holder && getComputedStyle(holder).display === 'contents') holder = holder.parentElement;
      if (!holder) return;
      // The room the box gives the sum, measured while it may wrap, so the one long line can't stretch the box first.
      el.dataset.wrap = '';
      const pad = getComputedStyle(holder);
      const room = holder.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
      delete el.dataset.wrap;
      const floor = hasWords ? 22 : 16;
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > room + 1 && size > floor) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
      // Still too wide at the smallest readable size (a long sentence): back to full size, on two lines.
      if (el.scrollWidth > room + 1) {
        el.style.fontSize = '';
        el.dataset.wrap = '';
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [question.id, question.parts, hasWords, shownAnswer]);

  // Each question shown is noted once for the teacher: answered at the first try, or skipped if the box closes (or moves on
  // to another question) without one. Escape, a skip button, a timer running out and the game rolling past it all count.
  const answeredId = useRef<ShownQuestion['id'] | null>(null);
  const spotName = useRef('');
  spotName.current = spot ?? spotFromTitle(title);
  const subjectOf = useRef<{ literacy?: true }>({});
  subjectOf.current = literacy ? { literacy: true } : {};
  useEffect(() => {
    const id = question.id;
    const started = performance.now();
    const close = questionOpened(spotName.current);
    void ladderQuestionShown();
    return () => {
      close();
      if (answeredId.current !== id) {
        noteQuestion({ spot: spotName.current, skipped: true, ms: performance.now() - started, ...subjectOf.current });
        if (helped.current?.id === id) helpCancelled();
      }
    };
  }, [question.id]);

  // Each answer is reported exactly once, however often the parent re-renders.
  const reportDone = useRef(onDone);
  reportDone.current = onDone;
  const moved = useRef<MarkedAnswer | null>(null);
  const moveOn = useCallback(() => {
    if (!result || moved.current === result) return;
    moved.current = result;
    reportDone.current(result);
  }, [result]);
  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(moveOn, (result.correct ? FEEDBACK_MS.right : result.end ? LITERACY_WHY_MS : literacy ? LITERACY_WRONG_MS : FEEDBACK_MS.wrong) * timeScale);
    return () => window.clearTimeout(timer);
  }, [result, timeScale, literacy, moveOn]);

  function submit(answer: number) {
    if (result || checking) return;
    const ms = Math.round(performance.now() - shownAt.current);
    if (answeredId.current !== question.id) {
      answeredId.current = question.id;
      noteQuestion({ spot: spotName.current, skipped: false, ms, ...subjectOf.current });
    }
    const wasHelped = helped.current?.id === question.id ? helped.current.sent : null;
    if (wasHelped) {
      // Help me was opened: the database must hear that before the answer is saved, so wait (at most 1.5 s) first.
      setChecking(true);
      void wasHelped.then(() => {
        setChecking(false);
        send(answer, ms, true);
      });
      return;
    }
    send(answer, ms, false);
  }

  function send(answer: number, ms: number, wasHelped: boolean) {
    // Literacy is never timed, so a game that gives more for a quick answer gives it for any right one.
    const marked = onSubmit(answer, literacy ? Math.min(ms, LITERACY_MS) : ms);
    const show = (done: MarkedAnswer) => {
      setStreak(countAnswer(done.correct));
      noteLadderAnswer({ key: shownKeys.factKey, ladderSkill: shownKeys.ladderSkill, correct: done.correct, ms, helped: wasHelped });
      setResult(done);
    };
    if (!('then' in marked)) {
      show(marked);
      return;
    }
    // The server is marking it: wait for it, and let the student try again if it didn't answer.
    setChecking(true);
    setTrouble('');
    marked.then(
      (done) => {
        setChecking(false);
        show(done);
        // The server marked and saved it, so any help still waiting is spent.
        if (wasHelped) helpCancelled();
      },
      (error: unknown) => {
        setChecking(false);
        setTrouble(error instanceof Error && error.message ? error.message : 'We couldn’t check that one. Try again.');
      },
    );
  }

  const canHint = !!onHint && question.answer !== undefined && !result;
  function showHint() {
    if (hint || !canHint) return;
    setHint(hintFor({ answer: question.answer ?? 0, choices: question.choices, parts: question.parts }));
    onHint?.();
  }

  const maxLength = question.maxLength ?? MAX_DIGITS;
  const decimal = question.input === 'decimal';
  const addDigit = (d: string) =>
    setTyped((t) => {
      if (t.length >= maxLength) return t;
      if (d === '.') return !decimal || t.includes('.') ? t : t === '' ? '0.' : t + '.';
      return t === '0' ? (d === '0' ? t : d) : t + d;
    });
  const back = () => setTyped((t) => t.slice(0, -1));
  const enter = () => typed !== '' && submit(Number(typed));

  // The keys work wherever the keyboard focus is (questionKeys.ts), so nobody has to click the box before typing.
  const outer = useRef<HTMLDivElement>(null);
  useQuestionKeys(outer, (e) => {
    // The lesson over the box has its own keys.
    if (watching) return false;
    if (e.key === 'Escape') {
      if (!canClose || result || checking) return false;
      close();
      return true;
    }
    if (result || checking) return false;
    if (question.choices) {
      const choices = question.choices;
      if (e.repeat) return false;
      const pickAt = (i: number | undefined) => {
        const choice = i === undefined ? undefined : choices[i];
        if (choice === undefined || hint?.remove.includes(choice)) return false;
        submit(choice);
        return true;
      };
      if (e.key === 'Backspace' && choiceTyped) {
        setChoiceTyped((t) => t.slice(0, -1));
        return true;
      }
      if (e.key === 'Enter' && choiceTyped) {
        const at = choiceLabelsTyped.findIndex((l) => typedForm(l) === choiceTyped);
        setChoiceTyped('');
        return at >= 0 ? pickAt(at) : true;
      }
      if (!/^[0-9.-]$/.test(e.key)) return pickAt(choiceForKey(e.key, choices) === undefined ? undefined : Number(e.key) - 1);
      const typedNow = typeChoice(choiceTyped, e.key, choiceLabelsTyped);
      setChoiceTyped(typedNow.buffer);
      window.clearTimeout(choicePause.current);
      if (typedNow.pick !== undefined) return pickAt(typedNow.pick);
      if (typedNow.onPause !== undefined) {
        const at = typedNow.onPause;
        choicePause.current = window.setTimeout(() => {
          setChoiceTyped('');
          pickAt(at);
        }, 1200);
      }
      return typedNow.buffer !== '' || typedNow.pick !== undefined;
    }
    if (/^[0-9.]$/.test(e.key)) addDigit(e.key);
    else if (e.key === 'Backspace') back();
    else if (e.key === 'Enter') enter();
    else return false;
    return true;
  });

  const showPad = scribble && !inline && !literacy;
  // "Feedback on this question" (questionFeedback.ts): teachers only, on the left, the mirror of the scribble pad.
  const feedbackSink = useFeedbackSink();
  const showFeedback = !!feedbackSink && !inline;
  const [feedbackOpen, setFeedbackOpen] = useState(() => readOpen(FEEDBACK_KEY));
  const setFeedback = (open: boolean) => {
    setFeedbackOpen(open);
    try {
      localStorage.setItem(FEEDBACK_KEY, open ? '1' : '0');
    } catch {
      // Storage blocked: the panel just won't be remembered.
    }
  };
  const feedbackItem = () => {
    const extra = question as ShownQuestion & { factKey?: string; skill?: string };
    return {
      game: `${typeof window === 'undefined' ? '' : window.location.hash} · ${spotName.current}`.slice(0, 80),
      key: extra.factKey ?? '',
      question: {
        title,
        parts: question.parts,
        prompt: question.prompt,
        spoken: question.spoken,
        choices: question.choices,
        choiceLabels: question.choiceLabels,
        figure: question.figure,
        answer: question.answer,
        helpBox: help ?? undefined,
        skill: extra.skill,
      },
      picture: isFigure(question.figure) ? null : picture,
      help: cards,
    };
  };
  const beside = (showPad && padOpen ? 1 : 0) + (showFeedback && feedbackOpen ? 1 : 0);
  const setPad = (open: boolean) => {
    setPadOpen(open);
    try {
      localStorage.setItem(PAD_KEY, open ? '1' : '0');
    } catch {
      // Storage blocked: the pad just won't be remembered.
    }
  };

  const blank = typed === '' ? '?' : typed;

  // Money answers are shown with cents: 4.1 → 4.10.
  const rightAnswer = result?.answer ?? question.answer ?? 0;
  // A pick-one question's answer is the number of the choice: show the choice itself in the blank.
  const pickedLabel = question.choiceLabels?.[rightAnswer];
  const answerText = pickedLabel ?? (question.parts.includes('$') ? rightAnswer.toFixed(2) : String(rightAnswer));
  const blankBox = (
    <span className="question__blank" data-empty={typed === '' || undefined}>
      {result ? (result.correct && !pickedLabel ? blank : pickedLabel ? choiceText(answerText) : answerText) : blank}
    </span>
  );
  return (
    <div ref={outer} className={inline ? undefined : 'question-backdrop'}>
      <div
        className={showPad || showFeedback ? 'question-wrap' : 'question-wrap question-wrap--single'}
        data-pad={showPad && padOpen ? 'open' : undefined}
        data-feedback={showFeedback && feedbackOpen ? 'open' : undefined}
        data-beside={beside || undefined}
      >
      {showFeedback &&
        (feedbackOpen ? (
          // Its own key, never the pad's: two siblings with one key left the old panel behind on every question (1 Dec 2026).
          <FeedbackPanel key={`feedback-${question.id}`} sink={feedbackSink} item={feedbackItem} onCollapse={() => setFeedback(false)} />
        ) : (
          <button type="button" className="feedback-tab" onPointerDown={(e) => e.preventDefault()} onClick={() => setFeedback(true)}>
            <span aria-hidden="true">💬</span> Feedback
          </button>
        ))}
      <div
        ref={box}
        className={inline ? 'question question--inline' : 'question'}
        role={inline ? 'group' : 'dialog'}
        aria-modal={inline ? undefined : true}
        aria-labelledby={titleId}
        tabIndex={-1}
        data-result={result ? (result.correct ? 'right' : 'wrong') : undefined}
        data-help={helpOpen && (card || help) ? 'open' : undefined}
        data-own-words={literacy ? true : undefined}
        data-read={!inline && !helpOpen && (literacy?.passage || literacy?.picture) ? true : undefined}
        data-side={!inline && (isFigure(question.figure) || picture || (helpOpen && (card || help))) ? true : undefined}
      >
        <h2 id={titleId} className="question__title" data-game-words>
          {title}
        </h2>
        {timing && (
          <div className="qclock" data-timing={timing} data-cue={cue ? true : undefined} key={`clock-${question.id}`}>
            <span
              className="qclock__badge"
              role="img"
              aria-label={timing === 'timed' ? 'Timed question' : 'Not timed'}
              title={timing === 'timed' ? 'Timed: quick answers count' : 'Not timed: take your time'}
            >
              <TimingClock timing={timing} />
              <span className="qclock__word" aria-hidden="true">
                {timing === 'timed' ? 'Timed' : 'No timer'}
              </span>
            </span>
            {cue && (
              <span className="qclock__cue" role="status">
                {cue === 'timed' ? 'These ones are timed. Quick answers count!' : 'No clock on these. Take your time!'}
              </span>
            )}
          </div>
        )}
        {note && <p className="question__note" data-game-words>{note}</p>}
        {/* The picture and Help me: above the question on phones, beside it on wide screens (James, 26 Nov 2026: "a little
            wider, rather than longer"), so the answer stays in view. Both wrappers are display: contents when stacked.
            With help open on a phone the sum moves up beside its picture and the help scrolls under it (data-help in maths.css). */}
        <div className="question__aside">
        {isFigure(question.figure) ? <Figure figure={question.figure} /> : picture && <QuestionPicture picture={helpOpen && picture.kind === 'array' && picture.heap ? { ...picture, heap: undefined } : !helpOpen && picture.kind === 'unit-ladder' ? { ...picture, links: picture.links.map(() => '') } : picture} />}
        {helpMe && !card && !help && shownKeys.ladderSkill && !isKnownSkill(shownKeys.ladderSkill) && (
          // A question for a ladder skill this page doesn't have yet: the page was opened before a publish, so its Help me is
          // missing. Offer the newest version rather than no help (James, 5 Dec 2026).
          <div className="question__help">
            <button type="button" className="question__hintbtn" onClick={reloadFresh}>
              Help me (update the page first)
            </button>
          </div>
        )}
        {helpMe && (card || help) && (
          // Help me (docs/plans/help-me/PLAN.md): a way to work it out with this question's numbers, never the answer, then
          // the picture box for the kinds that have one. Opening it means this answer doesn't count (H1).
          // Free help, no cost (James, 26 Nov 2026): every kind of angle with its name on angle questions, and what < > ≤ ≥ mean
          // on any question that uses them; what r means on remainders; a small grid on axis questions.
          <div className="question__help">
            <button type="button" className="question__hintbtn" aria-expanded={helpOpen} onClick={openHelp}>
              {helpOpen ? 'Hide help' : 'Help me'}
            </button>
            {/* One lesson button at most: Pip's when this question has one, or else a Khan Academy video. Neither against a clock. */}
            {helpOpen && !result && secondsLeft === null && (lesson ? (
              <WatchIt key={question.id} lesson={lesson} onOpen={() => { if (heard.current) stopSpeaking(); helpWatched(card?.kind ?? help ?? 'help'); }} onShowing={setWatching} />
            ) : lessonSkill && <LessonButton skill={lessonSkill} />)}
            {helpOpen &&
              cards.map((c, n) => (
                <div key={`${n}-${c.title}`} className="help-card" data-more={n > 0 || undefined}>
                  {n > 0 && c.title !== 'Or try this' && <p className="help-card__or">Or try this</p>}
                  <p className="help-card__title">
                    {literacy && voice && (
                      <button type="button" className="help-card__hear" onClick={() => sayLiteracy([c.title, ...c.steps].map(helpWords))} aria-label="Hear this help">
                        🔊
                      </button>
                    )}
                    {c.title}
                  </p>
                  {c.material && (
                    <div className="help-card__material">
                      <MaterialPicture material={c.material} />
                    </div>
                  )}
                  <ol className="help-card__steps">
                    {c.steps.map((step, i) => {
                      const part = helpVoice && !literacy ? helpChunks(c).findIndex((h) => h.from === i) : -1;
                      return (
                        <li key={i}>
                          {part >= 0 && (
                            <button type="button" className="help-card__hear" onClick={() => sayHelp(helpChunks(c)[part].text)} aria-label={`Hear ${part === 0 ? 'this help' : 'the next part'}`}>
                              🔊
                            </button>
                          )}
                          {wholeNumbers(step)}
                        </li>
                      );
                    })}
                  </ol>
                  {n === 0 && literacy?.letters && question.choiceLabels && (
                    <div className="help-card__letters">
                      {question.choiceLabels.map((l) => {
                        const [word, shows] = LETTER_PICTURES[l.toLowerCase()] ?? [];
                        return word && shows && (
                          <button key={l} type="button" className="help-card__letter" onClick={() => sayLiteracy([letterNames(l)])} aria-label={`Hear the name of ${l}, as in ${word}`}>
                            <b>{l}</b>
                            <img src={`${import.meta.env.BASE_URL}${pictureFile(shows)}`} alt="" />
                            {word}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            {helpOpen && literacy && onShowMe && !result && (end && typeof end === 'object' ? (
              <div className="help-card help-card--show" aria-live="polite">
                <p className="help-card__title">
                  {voice && <button type="button" className="help-card__hear" onClick={() => sayLiteracy(end.say)} aria-label="Hear the answer and why">🔊</button>}
                  {literacyFact('', end.answer)}
                </p>
                <p className="help-card__why">{end.why}</p>
              </div>
            ) : (
              <button type="button" className="question__hintbtn help-card__showbtn" onClick={showAnswer} disabled={end === 'asking'}>
                {end === 'asking' ? 'Just a moment…' : end === 'failed' ? 'That didn’t work. Try again' : 'Still stuck? Show me'}
              </button>
            ))}
            {helpOpen && showMe && !result && (showing ? (
              <div className="help-card help-card--show" aria-live="polite">
                <p className="help-card__title">
                  {helpVoice && (
                    <button type="button" className="help-card__hear" onClick={() => sayHelp(showMe.join(' '))} aria-label="Hear how it ends">
                      🔊
                    </button>
                  )}
                  Here is how it ends
                </p>
                {showMe.map((line, i) => <p key={i} className="help-card__line">{wholeNumbers(line)}</p>)}
              </div>
            ) : (
              <button type="button" className="question__hintbtn help-card__showbtn" onClick={showAnswer}>
                Still stuck? Show me
              </button>
            ))}
            {helpOpen && help && !(help === 'units' && picture?.kind === 'unit-ladder') && (help === 'angles' ? <AngleNames hideRanges={clueQuestion} /> : help === 'remainder' ? <RemainderHelp parts={question.parts} /> : help === 'axes' ? <AxisHelp /> : help === 'fractions' ? <FractionHelp parts={question.parts} /> : help === 'hours' ? <HoursHelp parts={question.parts} /> : help === 'units' ? <UnitHelp parts={question.parts} /> : help === 'turns' ? <TurnHelp parts={question.parts} /> : <SymbolHelp shown={[...question.parts, question.prompt ?? '', ...(question.choiceLabels ?? [])].join(' ')} />)}
          </div>
        )}
        </div>
        <div className="question__main">
        {literacy ? (
          // A sentence to read, with its gap, then what to do. It wraps like any sentence; a word never splits at its gap.
          <>
            {literacy.picture && <img className="question__picture" src={`${import.meta.env.BASE_URL}${pictureFile(literacy.picture)}`} alt={literacy.picture} />}
            {literacy.passage && (
              <Passage text={literacy.passage} />
            )}
            {literacy.listen ? (
              <button type="button" className="question__listen" onClick={hearIt}>
                <span aria-hidden="true">🔊</span> Listen
              </button>
            ) : (
            <p className="question__sentence" data-about-text={literacy.passage ? true : undefined}>
              <LiteracyLine text={question.parts[0]} filled={result && pickedLabel ? pickedLabel : null} />
            </p>
            )}
            {question.prompt && <p className="question__prompt">{question.prompt}</p>}
          </>
        ) : help === 'turns' ? (
          // Turning questions read as a little story first, then the question, all the same size (James, 27 Nov 2026).
          <>
            <p className="question__prompt question__story" aria-label={question.spoken}>
              {/* Each part a sentence with its full stop; "Now you face ?" is left out, as the question under it asks it
                  (James, 5 Dec 2026: the "?" stood on a line of its own). */}
              {question.parts
                .filter((part) => part !== '?' && !/^Now (you face|it points)$/.test(part))
                .map((part, i) => (
                  <span key={i} className="question__story-line">
                    {/[.!?]$/.test(part) ? part : `${part}.`}
                  </span>
                ))}
            </p>
            {question.prompt && <p className="question__prompt" aria-hidden="true">{question.prompt}</p>}
          </>
        ) : (
          <>
            {question.prompt && <p className="question__prompt">{question.prompt}</p>}
            <p ref={fact} className="question__fact" aria-label={question.spoken} data-long={question.parts.join('').length > 12 || undefined} data-one-line>
              {shownParts.map((part, i) => (
                <Part key={i} text={part} blank={blankBox} unit={i > 0 && shownParts[i - 1].startsWith('?')} word={inSentence(shownParts, i)} />
              ))}
            </p>
          </>
        )}
        {voice && !result && !literacy?.listen && (
          <button type="button" className="question__hear" onClick={hearIt} aria-label="Hear the question">
            <span aria-hidden="true">🔊</span> Hear it
          </button>
        )}
        {untimed && secondsLeft === null && !result && <p className="question__untimed">🐢 Speed doesn't matter for this question, take your time.</p>}
        {secondsLeft !== null && !result && (
          <p className="question__timer" role="timer" aria-label={`${secondsLeft} seconds left`}>
            ⏱ {secondsLeft}
          </p>
        )}
        {/* The timer above isn't read out every second; screen readers hear a warning at 10 and 5. */}
        <p className="sr-only" aria-live="polite">
          {secondsLeft !== null && !result && (secondsLeft === 10 || secondsLeft === 5) ? `${secondsLeft} seconds left` : ''}
        </p>
        {onHint && question.answer !== undefined && !card && !help && (
          <div className="question__hint">
            <button type="button" className="question__hintbtn" disabled={!!hint || !!result || checking} onClick={showHint}>
              {hint ? 'Hint used' : 'Hint'}
            </button>
            <p className="question__hinttext" role="status">
              {hint?.text}
            </p>
          </div>
        )}
        <p className="question__feedback" role="status">
          {checking && 'Checking…'}
          {trouble && !checking && !result && trouble}
          {result?.correct && (
            <>
              <span className="question__sparkle" aria-hidden="true">
                ✦
              </span>{' '}
              Correct!{result.reward && <span className="question__reward"> {result.reward}</span>}
              {streak >= STREAK_FROM && <span className="question__streak"> 🔥 {streak} in a row!</span>}
            </>
          )}
          {/* A literacy answer's number means nothing to read: say the finished sentence (none if it couldn't be marked). */}
          {result && !result.correct && <>{literacy ? (result.answer !== undefined && pickedLabel ? literacyFact(question.parts[0], pickedLabel) : result.fact) : result.fact}</>}
        </p>
        {result?.end && !result.correct && (
          <div className="question__why">
            <p>
              {voice && <button type="button" className="help-card__hear" onClick={() => sayLiteracy(result.end!.say)} aria-label="Hear the answer and why">🔊</button>}
              {result.end.why}
            </p>
            <button type="button" className="question__gotit" autoFocus onClick={moveOn}>Got it</button>
          </div>
        )}
        {question.choices ? (
          <div className={`question__choices${literacy?.pictures ? ' question__choices--pictures' : literacy && question.choiceLabels?.some((l) => l.includes(' ')) ? ` question__choices--one question__choices--${question.choiceLabels.some((l) => l.length >= 22) ? 'sentence' : 'long'}${question.choiceLabels.some((l) => l.length >= 28) ? ' question__choices--tight' : ''}` : choicesSize(question.choiceLabels ?? question.choices.map((c) => choiceShown(question.parts, c)))}`} role="group" aria-label="Choose an answer">
            {question.choices.map((choice, i) => (
              <button
                key={choice}
                type="button"
                className={`question__choice${choiceTyped && typedForm(choiceLabelsTyped[i])?.startsWith(choiceTyped) ? ' question__choice--typing' : ''}`}
                aria-label={question.choiceLabels ? spokenLabel(question.choiceLabels[i]) : undefined}
                disabled={!!result || checking || hint?.remove.includes(choice)}
                data-answer={result && choice === (result.answer ?? question.answer) ? true : undefined}
                onClick={() => submit(choice)}
                aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
              >
                {i < 9 && <kbd className="question__choice-key" aria-hidden="true">{i + 1}</kbd>}
                {literacy?.pictures && question.choiceLabels ? <img src={`${import.meta.env.BASE_URL}${pictureFile(question.choiceLabels[i])}`} alt="" /> : question.choiceLabels ? choiceText(question.choiceLabels[i]) : choiceShown(question.parts, choice)}
              </button>
            ))}
          </div>
        ) : (
          <>
            <p className="sr-only" aria-live="polite">
              {typed ? `Your answer: ${spokenTyped(typed)}` : ''}
            </p>
            <NumberPad onDigit={addDigit} onBack={back} onEnter={enter} canEnter={typed !== '' && typed !== '0.'} disabled={!!result || checking} decimal={decimal} />
          </>
        )}
        {canClose && (
          <button type="button" className="question__close" disabled={!!result || checking} onClick={close}>
            {closeLabel}
          </button>
        )}
        {onClose && closeIsSkip && skips.left !== null && <SkipsLeft left={skips.left} />}
        </div>
      </div>
      {showPad &&
        (padOpen ? (
          <ScribblePad key={`pad-${question.id}`} onCollapse={() => setPad(false)} />
        ) : (
          <button type="button" className="scribble-tab" onPointerDown={(e) => e.preventDefault()} onClick={() => setPad(true)}>
            <span aria-hidden="true">✏️</span> Scribble
          </button>
        ))}
      </div>
    </div>
  );
}
