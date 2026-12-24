/**
 * Every line Quick looks can read aloud, in one place, so each one can have a recorded clip
 * (public/voice/quick-looks/<slug>.mp3, made with Kokoro by scripts/voice-clips.py).
 * Lines without a clip fall back to the browser's own voice.
 */
import { FRAME_CAPACITY, GAP_FILLED, MORE, PAIR_TYPES, pairOf, type Ask, type PictureType } from '../../shared/subitising/config';
import { groupSizes, type Picture } from '../../shared/subitising/patterns';

/** Relative to the page (like public/stockfish), so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/quick-looks/';

export const PROMPTS = {
  readyFlash: 'Get ready: how many dots?',
  readyGap: 'Get ready: how many empty squares?',
  helpedGroups: 'Take your time. Can you see smaller groups?',
  helpedOne: 'Take your time. Look carefully.',
  helpedGap: 'Take your time. How many empty squares?',
  /** After a wrong first answer: the picture comes back once for a second try. */
  retry: 'Try once more.',
  gap: 'How many empty squares?',
  /** A picture from a finished stage, coming back in the Empty squares stage: a sign the question can change. */
  reviewFlash: 'A look back. How many did you see?',
  reviewGuided: 'A look back. How many can you see?',
  reviewGap: 'A look back. How many empty squares?',
  guided: 'How many can you see?',
  flash: 'How many did you see?',
  /** The demo picture before a new student's starting check. */
  demo: 'This is how it works. A picture shows, then hides. Tap how many dots you saw. This one stays so you can practise.',
  /** The demo the first time a child meets Missing Spots (stage 6 or 7): shows how it works, then the real pictures. */
  demoGap: 'This is a new kind of picture. Some squares have a counter and some are empty. Tap how many squares are empty. This one stays so you can practise.',
  // The pond and moonlight gardens (24 Dec 2026).
  readyFingers: 'Get ready: how many fingers?',
  readyBeads: 'Get ready: how many beads?',
  readyMore: 'Get ready: which has more?',
  readyParts: 'Get ready: which two parts?',
  readyMatch: 'Get ready: look for the same number.',
  more: 'Which had more?',
  moreGuided: 'Which has more?',
  parts: 'Which two parts did you see?',
  partsGuided: 'Which two parts can you see?',
  match: 'Which card shows the same number?',
  reviewMore: 'A look back. Which had more?',
  reviewMoreGuided: 'A look back. Which has more?',
  reviewParts: 'A look back. Which two parts did you see?',
  reviewPartsGuided: 'A look back. Which two parts can you see?',
  reviewMatch: 'A look back. Which card shows the same number?',
  helpedMore: 'Take your time. Which has more?',
  helpedParts: 'Take your time. How many of each colour?',
  helpedMatch: 'Take your time. Which card shows the same number?',
  demoMore: 'Two pictures show at once. Tap the side that has more, or tap Same. This one stays so you can practise.',
  demoParts: 'This picture has two colours. Tap how many you see of each. This one stays so you can practise.',
  demoMatch: 'Look at the picture. Then tap the card that shows the same number. This one stays so you can practise.',
  visitor: 'A new friend has come to live in your garden!',
  tomorrow: 'One plant is ready to flower. Come back tomorrow to see it open!',
  /** The end of a round played with the picture kept on screen: those answers don't grow the garden. */
  guidedSummary: 'The picture stayed on today, so your plants grew a little. Switch flashing back on to finish them.',
} as const;

/** The heading and voice line when the picture stays on screen after a struggle. */
export function helpedPrompt(ask: Ask, answer: number): string {
  if (ask === 'gap') return PROMPTS.helpedGap;
  if (ask === 'more') return PROMPTS.helpedMore;
  if (ask === 'parts') return PROMPTS.helpedParts;
  if (ask === 'match') return PROMPTS.helpedMatch;
  return answer === 1 ? PROMPTS.helpedOne : PROMPTS.helpedGroups;
}

/** The question before the picture shows, so the pupil knows what to look for. */
export function readyPrompt(ask: Ask, type: PictureType): string {
  if (ask === 'gap') return PROMPTS.readyGap;
  if (ask === 'more') return PROMPTS.readyMore;
  if (ask === 'parts') return PROMPTS.readyParts;
  if (ask === 'match') return PROMPTS.readyMatch;
  if (type === 'hand' || type === 'hands') return PROMPTS.readyFingers;
  if (type === 'beads' || type === 'beadtwo' || type === 'rack' || type === 'racktwo') return PROMPTS.readyBeads;
  return PROMPTS.readyFlash;
}

/** The question once the picture has gone (or, guided, while it stays). A review picture says so first. */
export function questionPrompt(ask: Ask, review: boolean, guided: boolean): string {
  if (ask === 'gap') return review ? PROMPTS.reviewGap : PROMPTS.gap;
  if (ask === 'match') return review ? PROMPTS.reviewMatch : PROMPTS.match;
  if (ask === 'more') return review ? (guided ? PROMPTS.reviewMoreGuided : PROMPTS.reviewMore) : guided ? PROMPTS.moreGuided : PROMPTS.more;
  if (ask === 'parts') return review ? (guided ? PROMPTS.reviewPartsGuided : PROMPTS.reviewParts) : guided ? PROMPTS.partsGuided : PROMPTS.parts;
  return review ? (guided ? PROMPTS.reviewGuided : PROMPTS.reviewFlash) : guided ? PROMPTS.guided : PROMPTS.flash;
}

/** "Yes! 5: 3 and 2." / "Let me show you again. It was 5: 3 and 2." (parts left out for one group). */
export function flashFeedback(correct: boolean, answer: number, parts: readonly number[]): string {
  const p = parts.length > 1 ? `: ${parts.join(' and ')}` : '';
  return correct ? `Yes! ${answer}${p}.` : `Let me show you again. It was ${answer}${p}.`;
}

/** "1 counter and 4 empty squares" (one or many, for both numbers). */
export function gapWords(counters: number, empty: number): string {
  return `${counters} ${counters === 1 ? 'counter' : 'counters'} and ${empty} empty ${empty === 1 ? 'square' : 'squares'}`;
}

/** "Yes! 3 counters and 2 empty squares make 5." / "Not quite. 3 counters ..." */
export function gapFeedback(counters: number, empty: number, capacity: number, correct: boolean): string {
  return `${correct ? 'Yes!' : 'Not quite.'} ${gapWords(counters, empty)} make ${capacity}.`;
}

const opening = (correct: boolean) => (correct ? 'Yes!' : 'Let me show you again.');

/** "Yes! 7 is more than 5." / "Yes! They are the same: 6 and 6." */
export function moreFeedback(a: number, b: number, correct: boolean): string {
  return `${opening(correct)} ${a === b ? `They are the same: ${a} and ${b}` : `${Math.max(a, b)} is more than ${Math.min(a, b)}`}.`;
}
/** "Yes! 4 and 3 make 7." */
export const partsFeedback = (a: number, b: number, correct: boolean): string => `${opening(correct)} ${a} and ${b} make ${a + b}.`;
/** "Yes! They both show 7." */
export const matchFeedback = (n: number, correct: boolean): string => `${opening(correct)} ${correct ? `They both show ${n}` : `This one shows ${n}`}.`;
/** "Yes! 3 groups of 4 make 12." (or rows) */
export const timesFeedback = (a: number, b: number, word: 'groups' | 'rows', correct: boolean): string => `${opening(correct)} ${a} ${word} of ${b} make ${a * b}.`;

/** The line after an answer. It names the answer, so it is only used once the pupil has answered. */
export function feedbackFor(trial: { ask: Ask; type: PictureType; n: number; answer: number; picture: Picture }, correct: boolean): string {
  const { ask, type, n, answer } = trial;
  if (ask === 'gap') return gapFeedback(n, answer, FRAME_CAPACITY[type] ?? 0, correct);
  if (ask === 'match') return matchFeedback(n, correct);
  const [a, b] = pairOf(n);
  if (ask === 'more') return moreFeedback(a, b, correct);
  if (ask === 'parts') return partsFeedback(a, b, correct);
  if (type === 'groups' || type === 'rows') return timesFeedback(a, b, type, correct);
  return flashFeedback(correct, answer, groupSizes(trial.picture));
}

/** What a button's answer is called, for screen readers and the "Which has more?" buttons. */
export function choiceWords(ask: Ask, value: number): string {
  if (ask === 'more') return value === MORE.left ? 'Left' : value === MORE.right ? 'Right' : 'Same';
  if (ask === 'parts') return pairOf(value).join(' and ');
  return `${value}`;
}

/** n as one group or two, biggest first (groupSizes sorts the same way). Pictures never have more groups (voiceLines.test.ts checks). */
function splits(n: number): number[][] {
  const out: number[][] = [[n]];
  for (let small = 1; small <= n / 2; small++) out.push([n - small, small]);
  return out;
}

/** Every line the game can say. Flash answers go up to 10. */
export function allVoiceLines(): string[] {
  const lines = new Set<string>(Object.values(PROMPTS));
  for (let n = 1; n <= 10; n++) {
    for (const parts of splits(n)) {
      lines.add(flashFeedback(true, n, parts));
      lines.add(flashFeedback(false, n, parts));
    }
  }
  // Past ten: a full ten and some more, or shared out evenly (teen frames, beads, two dice).
  for (let n = 11; n <= 20; n++) {
    for (const parts of [[Math.max(10, n - 10), Math.min(10, n - 10)], [Math.ceil(n / 2), Math.floor(n / 2)], ...(n === 11 ? [[6, 5]] : [])]) {
      lines.add(flashFeedback(true, n, parts));
      lines.add(flashFeedback(false, n, parts));
    }
  }
  for (const right of [true, false]) {
    for (let n = 4; n <= 10; n++) lines.add(matchFeedback(n, right));
    for (const type of Object.keys(PAIR_TYPES) as PictureType[]) {
      const { a: ra, b: rb } = PAIR_TYPES[type]!;
      for (let a = ra[0]; a <= ra[1]; a++) {
        for (let b = rb[0]; b <= rb[1]; b++) {
          if (type === 'more' || type === 'moreten') Math.abs(a - b) <= 3 && lines.add(moreFeedback(a, b, right));
          else if (type === 'groups' || type === 'rows') lines.add(timesFeedback(a, b, type, right));
          else if (a + b >= 4) lines.add(partsFeedback(a, b, right));
        }
      }
    }
  }
  for (const [type, range] of Object.entries(GAP_FILLED) as [PictureType, readonly [number, number]][]) {
    const capacity = FRAME_CAPACITY[type] ?? 0;
    for (let filled = range[0]; filled <= range[1]; filled++) {
      lines.add(gapFeedback(filled, capacity - filled, capacity, true));
      lines.add(gapFeedback(filled, capacity - filled, capacity, false));
    }
  }
  return [...lines];
}
