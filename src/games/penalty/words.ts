/**
 * Every fixed line Penalty Shootout shows and Bella can say (docs/PENALTY-PLAN.md): the welcome, the scout's tips and How to
 * play. The screens use these words and voiceLines.ts builds the clip list from them, so text and clips can't drift.
 */
import { BREAK, HEARTS, KICKS_EACH, NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS } from '../../../shared/penalty/config';

export const VOICE_FOLDER = 'voice/penalty/';
export const OPENING = 'The crowd is waiting. Lace up your boots!';

export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '⚽', title: 'When you kick', say: 'When you kick, tap left, middle or right. The keeper picks at the same time, and can’t see your choice.' },
  { emoji: '🧤', title: 'When you save', say: 'When you save, tap where you will dive. Pick the same place as the ball and you save it!' },
  { emoji: '👀', title: 'Read your rival', say: 'Every rival has a habit. Read the tip, watch the eyes, and guess where they will go.' },
  { emoji: '🚀', title: 'Win some power', say: 'Right answers win power. A rocket shot beats a normal dive. Giant gloves cover two places.' },
];

export const HOW_TO_PLAY: readonly string[] = [
  'One of you kicks and one of you saves. You both choose left, middle or right at the same time.',
  'Same place: it’s saved. A different place: it’s a goal! Then you swap.',
  `You get ${KICKS_EACH} kicks each. If it’s a draw, it’s sudden death: one kick each until someone is ahead.`,
  `Before the match and at half time you each get ${BREAK.each} questions. Right answers win power. One right wins ${BREAK.worth[1]}, both right wins ${BREAK.worth[2]}.`,
  'A rocket shot goes through a normal dive. Giant gloves cover two places, and they stop rockets too.',
  'Playing a friend? You can point to where you will go. Or point somewhere else to trick them!',
  `The Cup has ${RIVALS.length} rivals. The first ${OPEN_AT_START} are open. Beat them all, and ${NEW_RIVALS_A_DAY === 1 ? 'one new rival comes' : `${NEW_RIVALS_A_DAY} new rivals come`} each day.`,
  `In a Streak Run you have ${HEARTS} hearts. Miss a kick or let one in and you lose a heart. How long can you last?`,
  'Goals, saves and wins bring you fans. More fans open new animals, shirts, balls and dances. One right answer wins each one.',
  'A match with a friend brings double fans, even if you don’t win.',
  'Finish a maths set of five questions for 2 points, and 1 more for each right answer.',
];
export const CREDIT = 'Based on Penalty Shootout from Arcade Games (MIT licence). Sounds from Freesound and OpenGameArt (public domain).';

export const PLACES = ['Left', 'Middle', 'Right'] as const;
/** Giant gloves' three choices, as GLOVES_COVER. */
export const TWO_PLACES = ['Left and middle', 'Left and right', 'Middle and right'] as const;
