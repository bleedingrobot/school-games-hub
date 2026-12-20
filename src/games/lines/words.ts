/**
 * Every fixed line Little Lines shows around the railway and Bella can say (docs/LINES-PLAN.md): the welcome guide, the
 * maths set lines and How to play (numbers from shared/lines/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { GRANTS_A_DAY, GRANT_MONEY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/lines/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/lines/';

const money = `${GRANT_MONEY.toLocaleString('en-NZ')} dollars`;

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Little Lines!', say: 'Welcome to Little Lines! Build a railway across the hills, and watch tiny villages grow into towns.' },
  { title: 'Lay a line', say: 'Pick the rail tool and drag from one village to another. Too steep and the line turns red.' },
  { title: 'Stations', say: 'Pick the build tool and put a station on your line next to each village. Then press play to run the trains.' },
  { title: 'Watch them grow', say: 'Villages joined by a train grow bigger. Bigger towns pay more fares, and open new buildings to build.' },
  { title: 'Maths moments', say: `Low on money? Tap Grant and answer a maths question for ${money}. You can also double a milestone grant, and cut the ribbon on new buildings.` },
];

export const GUIDE_DONE = 'All aboard!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick the rail tool and drag across the land to lay track. Start or finish near your other track and the lines join up.',
  'Trains can’t climb steep hills. A red line is too steep: try a gentler way round, or use Raise and Lower to make a bridge or a cutting.',
  'Pick the build tool and put a station on the line close to a village. A village grows when its station is joined to a station at another village.',
  'Press play to run the trains. Time only moves while they run.',
  'Track and buildings cost money. Train fares bring money in. Engine sheds let you run more trains.',
  `Tap Grant and answer a maths question for ${money}. You get ${GRANTS_A_DAY} grants a day.`,
  'When you reach a milestone, answer a maths question to double its grant.',
  'The first time you build each new kind of building, answer a maths question to cut the ribbon and get it free.',
  'Look around: drag to move, pinch to zoom, and twist two fingers to turn.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
