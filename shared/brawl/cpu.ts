// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * The rival's computer player (neon-fist's cpuMask), driven by the rival's style numbers (rivals.ts CpuStyle) and the
 * fight's seeded rng (in the state), so a replay makes exactly the same choices. It returns an input mask, so the rival goes
 * through the same buffer and moves as the pupil.
 *
 * Changes from neon-fist: it decides only every `react` steps and holds that mask meanwhile (presses only on the first step), so
 * a slow thinker reacts late; the chances come from the rival's style; Gentle mode thinks slower and blocks, punishes and
 * anti-airs less (GENTLE_CPU); it throws Spark Balls, uses its specials and (if it has one) its Super.
 *
 * Exports (keep stable): cpuMask(s) -> number, styleFor(s) -> CpuStyle.
 */
import { BTN, GENTLE_CPU, METER_MAX } from './config';
import { rand, type FightState } from './engine';
import { MOVES } from './moves';
import { fightRival, RIVALS, type CpuStyle } from './rivals';

const PRESSES = BTN.PUNCH | BTN.KICK | BTN.SPECIAL | BTN.SUPER | BTN.UP;

/** The rival's style for this fight (Gentle: slower and softer). */
export function styleFor(s: FightState): CpuStyle {
  const st = (fightRival(s.rivalNo, s.champion) ?? RIVALS[0]).cpu;
  if (!s.gentle) return st;
  return {
    ...st, react: st.react + GENTLE_CPU.react, block: st.block * GENTLE_CPU.block, punish: st.punish * GENTLE_CPU.punish, antiAir: st.antiAir * GENTLE_CPU.antiAir,
  };
}

export function cpuMask(s: FightState): number {
  if (s.phase !== 'fight' || s.hitstop > 0) return 0;
  const me = s.fighters[1];
  const ai = me.ai;
  if (ai.think > 0) {
    ai.think--;
    return ai.held;
  }
  const st = styleFor(s);
  const mask = decide(s, st);
  ai.think = st.react - 1;
  ai.held = mask & ~PRESSES;
  return mask;
}

function decide(s: FightState, st: CpuStyle): number {
  const rival = fightRival(s.rivalNo, s.champion) ?? RIVALS[0];
  const [foe, me] = s.fighters;
  const dx = foe.x - me.x;
  const adx = Math.abs(dx);
  const toward = dx > 0 ? BTN.RIGHT : BTN.LEFT;
  const away = dx > 0 ? BTN.LEFT : BTN.RIGHT;
  const ai = me.ai;
  if (ai.attackT > 0) ai.attackT -= st.react;

  // The Super, when the bar is full and the pupil is close enough to rush.
  if (rival.usesSuper && me.supers < rival.superPerFight && me.meter >= METER_MAX && adx < 380 && foe.state !== 'ko') return BTN.SUPER;

  // The pupil is down or getting up: give them room (no hitting a robot on the floor).
  if (foe.state === 'down' || foe.state === 'getup') return adx < 170 ? away : 0;

  // A Spark Ball coming: block it.
  const ball = s.projectiles.find((p) => p.owner === 0 && (p.vx > 0 ? p.x < me.x : p.x > me.x) && Math.abs(p.x - me.x) < 240);
  if (ball && rand(s) < st.block) return BTN.BLOCK;

  const fm = foe.move ? MOVES[foe.move] : null;
  if (fm && fm.box && foe.moveFrame < fm.startup + fm.active && adx < 190 && rand(s) < st.block) {
    return BTN.BLOCK | (fm.height === 'low' ? BTN.DOWN : 0);
  }
  // Punish a whiffed move in its recovery.
  if (fm && foe.moveFrame >= fm.startup + fm.active && adx < 120 && rand(s) < st.punish) {
    return me.specials.uppercut ? BTN.SPECIAL | BTN.UP : BTN.KICK | toward;
  }
  // Anti-air.
  if (!foe.onGround && adx < 150 && rand(s) < st.antiAir) return me.specials.uppercut ? BTN.SPECIAL | BTN.UP : BTN.PUNCH;

  if (adx > 260) {
    if (st.fireball > 0 && rand(s) < st.fireball) return BTN.SPECIAL;
    return toward | (rand(s) < st.jump ? BTN.UP : 0);
  }
  // Spacing (footsies): hover just outside reach, then step in to attack.
  if (adx > 110) {
    if (st.fireball > 0 && rand(s) < st.fireball * 0.3) return BTN.SPECIAL;
    if (rand(s) < st.jump * 0.6) return BTN.UP | toward;
    if (adx > 175) return rand(s) < 0.15 ? 0 : toward;
    if (ai.attackT > 0) return rand(s) < 0.5 ? 0 : away;
    return rand(s) < st.approach ? toward : rand(s) < 0.5 ? 0 : away;
  }
  // Close. Just attacked: mostly step back out, sometimes guard.
  if (ai.attackT > 0) return rand(s) < st.block * 0.4 ? BTN.BLOCK : rand(s) < 0.6 ? away : 0;
  ai.attackT = st.gap + Math.floor(rand(s) * st.gapRand);
  const total = st.mix[0] + st.mix[1] + st.mix[2] + st.mix[3] + st.mix[4] + st.mix[5];
  let r = rand(s) * total;
  let pick = 0;
  while (pick < 5 && r >= st.mix[pick]) {
    r -= st.mix[pick];
    pick++;
  }
  switch (pick) {
    case 0: return BTN.PUNCH;
    case 1: return BTN.KICK;
    case 2: return BTN.DOWN | BTN.KICK;
    case 3: return me.specials.spin ? BTN.DOWN | BTN.SPECIAL : me.specials.uppercut ? BTN.UP | BTN.SPECIAL : BTN.PUNCH;
    case 4: return BTN.BLOCK;
    default: return away;
  }
}
