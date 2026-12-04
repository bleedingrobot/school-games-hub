/**
 * Potion Shop's words for pupils (docs/POTION-PLAN.md section 5): the guided first go, the next-step line and the
 * status lines. Fixed lines here are read aloud by Bella (voiceLines.ts); lines with numbers in them are only shown.
 */
import { CHARMS, MAKERS, MAGIC_PER_RIGHT, RECIPE_X } from '../../../shared/potion/config';
import { charmFinds, charmSum, coinWords, timeWords, type CharmShop, type NextStep } from '../../../shared/potion/engine';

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

/** A maker kind's name for many of them, lower case: "little cauldrons", "spell libraries". */
export const makersWord = (kind: number): string => {
  const n = MAKERS[kind].name.toLowerCase();
  return n.endsWith('y') ? `${n.slice(0, -1)}ies` : `${n}s`;
};

/** Said when a Recipe is bought. */
export const SAY_RECIPE = 'Your recipe worked! Those makers are much faster now.';

/** Pip's tip once a pupil has moonstones and hasn't decorated yet (docs/POTION-DECOR-PLAN.md, D.3). */
export const SAY_DECORATE = 'You have moonstones to spend! Tap Decorate to make the shop your own. It never slows your shop.';

/** The next-step line: one sentence, one action, real names and numbers. */
export function nextStepLine(step: NextStep, dayFull = false): string {
  switch (step.kind) {
    case 'new-shop':
      return `You can open a new shop and get ${step.gain} more moonstones. It grows faster than this one.`;
    case 'brew':
      return 'Buy the Quick brew: every right answer will bring more coins.';
    case 'recipe':
      return `Buy the next Recipe for your ${makersWord(step.maker)}: they will make ${RECIPE_X[step.maker]} times as much.`;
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

/** Bella's line when a pupil pops a rare bubble that isn't in their Bubble Book yet (one clip per bubble). */
export const sayNewBubble = (name: string): string => `Wow! A new bubble for your Bubble Book: the ${name}!`;

/** A rare bubble's prize time: "45 seconds", "1 minute", "3 hours", "3 days". */
export function prizeWords(seconds: number): string {
  const unit = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (seconds < 60) return unit(seconds, 'second');
  if (seconds < 3600) return unit(Math.round(seconds / 60), 'minute');
  if (seconds < 86400) return unit(Math.round(seconds / 3600), 'hour');
  return unit(Math.round(seconds / 86400), 'day');
}

/** Bella, when a crazy bubble is popped. */
export const SAY_CRAZY = 'Crazy bubbles! Rare bubbles are twice as likely now!';

/** Bella, as a rare bubble the pupil hasn't got in their Bubble Book yet floats up. */
export const SAY_NEW_RARE_UP = 'A new rare bubble! Quick, pop it!';

/** Bella, when a lucky bubble is popped. */
export const SAY_LUCKY = 'A lucky bubble! Your next right answers pay double!';

/** Bella, when a rush bubble is popped. */
export const SAY_RUSH = 'Rush! Every maker is working three times as fast!';

/** Bella, as a streak bubble floats up (after every few right answers in a row). */
export const SAY_STREAK = 'What a streak! Pop the streak bubble!';

/** Bella, when a shiny bubble is popped. */
export const SAY_SHINY = 'Wow, a shiny bubble! Its prize is three times as big!';

/** A share as a percent: 0.154 as "15.4%", 2 as "200%". */
const pct = (x: number): string => `${Math.round(x * 1000) / 10}%`;

/** What a rare bubble's charm does for each find, and what it adds up to for this shop (docs/plans/potion-bubbles/CHARMS.md). */
export function charmWords(shop: CharmShop, tier: number): { each: string; now: string } | null {
  const c = CHARMS[tier];
  if (!c) return null;
  const total = c.each * charmFinds(shop, tier);
  switch (c.kind) {
    case 'shop':
      return { each: `every maker +${pct(c.each)} each`, now: `+${pct(total)}` };
    case 'newMakers':
      return { each: `moon breweries and galaxy cauldrons +${pct(c.each)} each`, now: `+${pct(total)}` };
    case 'crazy':
      return { each: `crazy bubbles ${pct(c.each)} more often each`, now: `+${pct(total)}` };
    case 'lucky':
      return { each: `lucky bubbles ${pct(c.each)} more often each`, now: `+${pct(total)}` };
    case 'rare':
      return { each: `rare bubbles ${pct(c.each)} more often each`, now: `+${pct(total)}` };
    case 'wizard':
      return { each: `the wizard's prize +${pct(c.each)} each`, now: `+${pct(total)}` };
    case 'rush':
      return { each: `rush bubbles last ${c.each} s longer each`, now: `+${total} s` };
    case 'magic':
      return { each: `magic holds ${c.each / 60} minute more each`, now: `+${total / 60} min` };
  }
}

/** The whole shop's charm bonus as words: "+15.4%". */
export const shopCharmWords = (shop: CharmShop): string => `+${pct(charmSum(shop, 'shop'))}`;
