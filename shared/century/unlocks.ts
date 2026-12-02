/**
 * Century Club ladder-only looks (docs/plans/ladder-100/PLAN.md, stages L5 and L6). Each one opens in its game once the
 * pupil has done their daily 100 on `days` days (my_century_days() on the server). Looks only: nothing here changes a
 * game's scores, turns, stats or races. A locked one shows its card with lockWords(), which pulls kids who love one game
 * into practice.
 */
export interface CenturyUnlock {
  id: string;
  /** The game's id, as its folder and address use it. */
  game: string;
  name: string;
  /** What it is, in pupil words. */
  what: string;
  /** Daily 100s needed. */
  days: number;
}

export const CENTURY_UNLOCKS: readonly CenturyUnlock[] = [
  // L5, batch 1
  { id: 'monsters-rungo', game: 'monsters', name: 'Rungo', what: 'a ladder-climbing monster that hatches in your den', days: 20 },
  { id: 'monsters-rungo-gold', game: 'monsters', name: 'Golden Rungo', what: 'a shiny golden Rungo', days: 100 },
  { id: 'diamond-ladder-rope', game: 'diamond', name: 'Golden Ladder rope', what: 'a golden ladder claw rope and sparkle trail', days: 10 },
  { id: 'diamond-party-hat', game: 'diamond', name: '"100" party hat', what: 'a party hat for Nugget', days: 50 },
  { id: 'potion-lantern', game: 'potion', name: 'Hundred Lantern', what: 'a glowing lantern decoration', days: 10 },
  { id: 'potion-tower', game: 'potion', name: 'Ladder Tower', what: 'a tall ladder-tower shop front', days: 50 },
  { id: 'toonflap-trail', game: 'toonflap', name: 'Rainbow-rung trail', what: 'a rainbow ladder trail behind your flyer', days: 5 },
  { id: 'toonflap-lark', game: 'toonflap', name: 'Ladder Lark', what: 'a flyer of your own', days: 20 },
  { id: 'neonjump-abacus', game: 'neonjump', name: 'Abacus Bot', what: 'a Workshop look for Bit Bot', days: 20 },
  { id: 'card101-back', game: '101', name: '"100" card back', what: 'a golden "100" card back', days: 5 },
  // L6, batch 2
  { id: 'isles-lookout', game: 'isles', name: 'Ladder Lookout', what: 'a lookout tower for your island', days: 10 },
  { id: 'trader-comet', game: 'trader', name: 'Century Comet', what: 'a comet paint for your ship', days: 20 },
  { id: 'dragon-rung-knight', game: 'dragon-maths', name: 'Rung Knight', what: 'a golden armour look (same strength)', days: 20 },
  { id: 'clan-banner', game: 'clan-quest', name: 'Ladder banner', what: 'a banner for your village', days: 10 },
  { id: 'archery-bow', game: 'archery', name: 'Century Bow', what: 'a golden bow look', days: 20 },
  { id: 'goblin-golden-rung', game: 'goblinstorm', name: 'Golden Rung', what: 'a golden hero look', days: 20 },
  { id: 'marble-hundred', game: 'marble', name: 'Hundred Marble', what: 'a marble with swirling numbers', days: 5 },
  { id: 'iron-stripe', game: 'iron', name: 'Ladder Stripe', what: 'a ladder-stripe car paint', days: 10 },
  { id: 'circuit-rung-racer', game: 'circuit', name: 'Rung Racer', what: 'a ladder-gold car look', days: 10 },
  { id: 'mine-lamp', game: 'mine', name: 'Golden helmet lamp', what: 'a golden lamp for your helmet', days: 5 },
  { id: 'bonkers-sticker', game: 'bonkers', name: 'Ladder Legend sticker', what: 'a sticker for your book', days: 10 },
];

export const centuryUnlock = (id: string): CenturyUnlock | undefined => CENTURY_UNLOCKS.find((u) => u.id === id);

export const unlocksFor = (game: string): CenturyUnlock[] => CENTURY_UNLOCKS.filter((u) => u.game === game);

/** Has a pupil with `days` daily 100s opened it? */
export const hasUnlock = (id: string, days: number): boolean => {
  const u = centuryUnlock(id);
  return !!u && days >= u.days;
};

/** The line on a locked card. */
export const lockWords = (u: CenturyUnlock): string =>
  `Century Club reward: do your daily 100 on ${u.days} ${u.days === 1 ? 'day' : 'days'}`;
