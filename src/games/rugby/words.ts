/**
 * Every fixed line Rugby Goal Kick shows and Bella can say (docs/RUGBY-PLAN.md): the welcome guide, the maths set lines
 * and How to play (its numbers read from shared/rugby/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BALLS_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS, MATCHES_A_DAY } from '../../../shared/rugby/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/rugby/';

/** The opening words (while the game loads). */
export const OPENING = 'It is a sunny day at the park. Grab your kicking tee!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Rugby Goal Kick!', say: 'Welcome to Rugby Goal Kick! Your team has scored a try. Now kick the ball between the posts for two more points.' },
  { title: 'Place the tee', say: 'First, slide the tee along the line. Further back makes the angle easier but the kick longer. The gold ring is a good spot.' },
  { title: 'Aim and kick', say: 'Pull back from the ball like a slingshot, then let go to kick. Watch the wind arrow. It pushes the ball as it flies.' },
  { title: 'Maths moments', say: 'Every goal in a match gives a bonus question. A coach’s tip, a second chance and a new ball need a maths answer too. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Kick off!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Your team has scored a try. Kick the ball between the posts and over the bar for two points.',
  'Slide the tee along the line. Further back gives a better angle but a longer kick. The gold ring is a good spot.',
  'Pull back from the ball like a slingshot. Pull left to aim right. The further you pull, the harder you kick. Let go to kick.',
  'The Height slider sets how high the ball flies. Watch the wind arrow: it pushes the ball as it flies.',
  'Match is ten kicks. Pressure keeps going until you miss. Daily is the same ten kicks for everyone today. Practice lets you pick the wind.',
  'Coach’s tip shows the whole aim line for one kick. A right answer turns it on.',
  'Kick a goal in Match or Daily and a bonus question pops up. A right answer adds 1 bonus point.',
  'Missed a kick? Second chance comes up once a game. A right answer lets you take that kick again.',
  `Pick a ball on the title screen. The Classic ball is free, and the other ${BALLS_TO_UNLOCK} each need one right answer.`,
  `You can start ${MATCHES_A_DAY} matches a day. Come back tomorrow for more.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Rugby Goal Kick by Neo Malesa, MIT licence.',
];
