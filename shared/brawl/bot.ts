/**
 * A bot that plays Bolt Brawlers as the pupil. The tests and the sim (scripts/brawl-sim.mjs) use it to prove every rival can be
 * beaten (docs/plans/brawl/CONTRACT.md "Bot"): every rival in Gentle mode and rivals 1 to 4 in normal mode with the starting
 * loadout, all 12 in normal mode with everything bought, with every Super answered right and with every one wrong.
 *
 * It plays simply, like a pupil who has got the hang of it: walks in, blocks when the rival attacks (crouching for low kicks) or
 * a Spark Ball comes, punches when close and chains into a kick and a special when the punch lands, uppercuts a jump-in if it
 * owns the Rocket Uppercut, and presses SUPER when the bar is full. It reads only the public state.
 *
 * Exports (keep stable):
 *   botMask(s, prev, react?) -> number         one step's mask (prev: last step's mask, so presses can be let go first)
 *   botFight(rivalNo, loadout, opts?) -> BotResult   { masks, state, superRight }: plays until the match ends
 *   BotOptions                                 { superRight (every Super answered right, default true), gentle, maths, firstFight, seed, react }
 */
import { BTN, METER_MAX } from './config';
import { isFree, newFight, resolveSuper, stepFight, type FightState } from './engine';
import type { Loadout } from './garage';
import { MOVES } from './moves';

export interface BotOptions {
  superRight?: boolean;
  gentle?: boolean;
  champion?: boolean;
  maths?: boolean;
  firstFight?: boolean;
  seed?: number | string;
  /** Steps it takes to notice an attack (0: at once). The sim uses this to play like a slower pupil. */
  react?: number;
}

export interface BotResult {
  masks: number[];
  state: FightState;
  /** How each Super asked was answered (pass to replayFight). */
  superRight: boolean[];
}

const PRESSES = BTN.PUNCH | BTN.KICK | BTN.SPECIAL | BTN.SUPER;

export function botMask(s: FightState, prev: number, react = 0): number {
  if (s.phase !== 'fight') return 0;
  const [me, foe] = s.fighters;
  const dx = foe.x - me.x;
  const adx = Math.abs(dx);
  const toward = dx > 0 ? BTN.RIGHT : BTN.LEFT;
  // A button already held last step has to be let go before it can be pressed again.
  const press = (bits: number): number => (prev & bits & PRESSES ? bits & ~PRESSES : bits);
  const free = isFree(me) || me.state === 'block' || me.state === 'crouchBlock';

  // Mid-move: chain a landed punch into a kick, and a landed kick into a special.
  if (me.move && me.canCancel && !me.cancelUsed) {
    if (me.move === 'punch') return press(BTN.KICK);
    if (me.move === 'kick' || me.move === 'lowKick') {
      if (me.specials.spin) return press(BTN.DOWN | BTN.SPECIAL);
      if (me.specials.uppercut) return press(BTN.UP | BTN.SPECIAL);
    }
    return 0;
  }
  if (!free) return 0;

  // The Super, when full and close enough for the rush to land.
  if (me.meter >= METER_MAX && me.onGround && adx < 320 && foe.state !== 'ko' && foe.invuln <= 0) return press(BTN.SUPER);

  // Block what's coming.
  const fm = foe.move ? MOVES[foe.move] : null;
  const reach = fm?.box ? fm.box.x + fm.box.w + 50 + (fm.driveVel ? 90 : 0) + (fm.rush ? 900 : 0) : 0;
  const threat = !!fm && !!fm.box && foe.moveFrame >= react && foe.moveFrame < fm.startup + fm.active && adx < reach;
  const ball = s.projectiles.some((p) => p.owner === 1 && (p.vx > 0 ? p.x < me.x : p.x > me.x) && Math.abs(p.x - me.x) < 170);
  if (threat || ball) return BTN.BLOCK | (fm?.height === 'low' && !ball ? BTN.DOWN : 0);

  // A jump-in: Rocket Uppercut it if owned, else block.
  if (!foe.onGround && adx < 170 && foe.state !== 'airstun') {
    if (me.specials.uppercut && adx < 120) return press(BTN.UP | BTN.SPECIAL);
    return BTN.BLOCK;
  }

  // Close: punch (the rival in its recovery or stunned is a free hit).
  if (adx < 95) {
    if (foe.state === 'airstun' || foe.state === 'ko') return 0;
    return press(BTN.PUNCH);
  }
  return toward;
}

/** Plays a whole match live (pausing for each Super and answering it), as the browser would. */
export function botFight(rivalNo: number, loadout: Loadout, opts: BotOptions = {}): BotResult {
  const s = newFight(rivalNo, loadout, { gentle: opts.gentle, champion: opts.champion, maths: opts.maths, firstFight: opts.firstFight, seed: opts.seed ?? 12345 });
  const masks: number[] = [];
  const superRight: boolean[] = [];
  const right = opts.superRight !== false;
  let prev = 0;
  while (!s.finished && masks.length < 30_000) {
    const mask = botMask(s, prev, opts.react ?? 0);
    masks.push(mask);
    stepFight(s, mask);
    if (s.pendingSuper) {
      superRight[s.pendingSuper.index] = right;
      resolveSuper(s, right);
    }
    prev = mask;
  }
  return { masks, state: s, superRight };
}
