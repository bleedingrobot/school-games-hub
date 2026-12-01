/**
 * Potion Shop's words for pupils (docs/POTION-PLAN.md section 5): the guided first go, the next-step line and the
 * status lines. Fixed lines here are read aloud by Bella (voiceLines.ts); lines with numbers in them are only shown.
 */
import { MAKERS, MAGIC_PER_RIGHT } from '../../../shared/potion/config';
import { coinWords, timeWords, type NextStep } from '../../../shared/potion/engine';

/** Pip the shop cat's guided first go: one thing lit up at a time. `until` is checked against the shop. */
export const GUIDE = [
  { id: 'answer', spot: 'question', say: 'Hello! I’m Pip, the shop cat. Pop a bubble from the cauldron and answer its question to brew your first coins.' },
  { id: 'save', spot: 'question', say: 'Well done! Keep popping bubbles. A little cauldron costs 15 coins.' },
  { id: 'buy', spot: 'shop', say: 'You have enough! Buy a little cauldron.' },
  { id: 'magic', spot: 'magic', say: `Your cauldron makes coins by itself. Each right answer gives it ${MAGIC_PER_RIGHT} seconds of magic, so it works at full speed.` },
] as const;
export type GuideStep = (typeof GUIDE)[number]['id'];

export const GUIDE_DONE = 'Now grow your shop! Answer, buy, and see what you can build.';
export const SAY_SLOW = 'Your shop is on slow speed. Answer a question to speed it up!';
export const SAY_NEW_SHOP = 'A new shop! Your moonstones make it grow faster.';
export const SAY_NEW_KIND = 'Something new for your shop!';
/** Said when the wizard pops in (the wizard's challenge). */
export const SAY_WIZARD = 'The wizard is here! Take his challenge for a big pile of coins.';

/** Pip's tip once a pupil has moonstones and hasn't decorated yet (docs/POTION-DECOR-PLAN.md, D.3). */
export const SAY_DECORATE = 'You have moonstones to spend! Tap Decorate to make the shop your own. It never slows your shop.';

/** The next-step line: one sentence, one action, real names and numbers. */
export function nextStepLine(step: NextStep, dayFull = false): string {
  switch (step.kind) {
    case 'new-shop':
      return `You can open a new shop and get ${step.gain} more moonstones. It grows faster than this one.`;
    case 'brew':
      return 'Buy the Quick brew: every right answer will bring more coins.';
    case 'buy':
      return `Best buy: ${MAKERS[step.maker].name}. It pays for itself in about ${timeWords(step.payback)}.`;
    case 'save':
      return `Save up for a ${MAKERS[step.maker].name.toLowerCase()}: ${coinWords(Math.ceil(step.short))} more coins.`;
    default:
      return dayFull ? 'New bubbles come tomorrow. Your shop keeps selling.' : 'Pop a bubble and answer its question to earn coins.';
  }
}

/** The magic meter's line. On a full day there are no bubbles, so it never asks for an answer. */
export function magicLine(magic: number, stopped = false, dayFull = false): string {
  if (magic <= 0 && dayFull) return stopped ? 'Your shop has stopped until tomorrow’s bubbles.' : 'Slow speed until tomorrow’s bubbles.';
  if (magic <= 0 && stopped) return 'Your shop has stopped. Pop a bubble to start it again!';
  if (magic <= 0) return 'Slow speed. Answer to speed up!';
  return `Full speed for ${timeWords(magic)}`;
}
