/**
 * Boost Ball's words: what the screens show and Bella reads (voiceLines.ts records every fixed line here). Short and plain for
 * Years 3 to 6. Lines with changing numbers are built where they are shown and are never read aloud.
 */
import { CUPS, MATCHES_A_DAY, MATCH_SECONDS, TURBO_SECONDS } from '../../../shared/boostball/config';

export const VOICE_FOLDER = 'boostball';

export const SAY = {
  welcome: 'Welcome to Boost Ball! Drive your car, boost, and hit the giant ball into the goal.',
  kickoffRight: 'Full boost! Go, go, go!',
  kickoffWrong: 'Normal boost this time. You can still score!',
  padRight: 'Turbo! Your boost will not run out for a little while.',
  padWrong: 'No turbo this time. Keep driving!',
  goalFor: 'Goal! Great shot!',
  goalAgainst: 'They scored. Get the ball back!',
  win: 'You win! Amazing driving!',
  draw: 'A draw! So close.',
  loss: 'Good try! Have another go.',
  cupWon: 'You won the cup! Fantastic!',
  allCups: 'You are the Boost Ball champion! You won every cup!',
  done: 'All done for today. See you tomorrow!',
  bought: 'It’s yours! Tap Fit to use it.',
  padSeen: 'A glowing maths pad! Drive through it for a turbo question.',
} as const;

/** The guided "Try the controls" steps before the very first match (each waits for the pupil to do it). */
export const GUIDE = {
  drive: 'First, drive! Press W, or push the stick up.',
  steer: 'Now steer. Press A and D, or push the stick left and right.',
  boost: 'Boost makes you fast! Hold the left mouse button or J, or tap Boost.',
  jump: 'Jump! Press K or the right mouse button, or tap Jump.',
  ball: 'Now hit the big ball. Drive right into it!',
  done: 'Brilliant! You are ready for your first match.',
} as const;
export type GuideStep = keyof typeof GUIDE;
export const GUIDE_ORDER: GuideStep[] = ['drive', 'steer', 'boost', 'jump', 'ball', 'done'];

export const KICKOFF_TITLE = 'Kickoff question';
export const KICKOFF_NOTE = 'Right answer: you start with a full boost tank!';
export const PAD_TITLE = 'Maths pad!';
export const PAD_NOTE = `The match is paused. Right answer: Turbo for ${TURBO_SECONDS} seconds!`;

export const CUP_LINES = CUPS.map((c) => `${c.name}. ${c.blurb}`);

/** How to play, one card a line (also read aloud). */
export function howToPlay(): { icon: string; text: string }[] {
  return [
    { icon: '🚗', text: 'Drive your car and hit the giant ball into the orange team’s goal.' },
    { icon: '🔥', text: 'Boost makes you fast. Drive over the glowing pads on the pitch to fill your boost.' },
    { icon: '⬆️', text: 'Jump to hit the ball in the air. Jump twice to flip into the ball.' },
    { icon: '➗', text: 'Before every kickoff there is a maths question. A right answer gives you a full boost tank.' },
    { icon: '✨', text: 'Glowing maths pads appear during a match. Drive through one for a Turbo question.' },
    { icon: '🏆', text: `Win three rounds to win a cup. There are ${CUPS.length} cups to win.` },
    { icon: '⏱️', text: `A match lasts ${Math.round(MATCH_SECONDS / 60)} minutes. You can play ${MATCHES_A_DAY} matches a day.` },
    { icon: '🛠️', text: 'Spend coins in the Garage on new cars, paint and boost colours. Each one asks a maths question first.' },
  ];
}

export const CONTROLS: { keys: string; does: string }[] = [
  { keys: 'W / S', does: 'drive / reverse' },
  { keys: 'A / D', does: 'steer' },
  { keys: 'J or left mouse', does: 'boost' },
  { keys: 'K or right mouse', does: 'jump (twice to flip)' },
  { keys: 'Shift', does: 'slide' },
  { keys: 'Space', does: 'ball camera on or off' },
  { keys: 'Esc', does: 'pause' },
];

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}
