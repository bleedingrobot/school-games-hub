/**
 * Every line Malina can say aloud (Bella's clips in public/voice/malina/, docs/game-guide/6-art-voice-cards.md). Names of
 * friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { FOES, GOLDS, type FoeKind } from '../../../shared/malina/config';
import { LEVELS } from '../../../shared/malina/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/malina/save';

export const VOICE_FOLDER = 'voice/malina/';

export const OPENING = 'Watering the raspberries. The nibblers are hungry!';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Malina!', say: 'You are Prickle the hedgehog. Your partner is Brock the badger. Keep the nibblers away from the raspberry bush!' },
  { title: 'Run and swat', say: 'Run with the arrow keys or WASD, and press Space to swat. On a tablet, slide your left thumb and tap Swat.' },
  { title: 'Build towers', say: 'Walk to a ring of stones beside the path and pick a tower. Towers cost berries. Every nibbler you two send home gives you both berries.' },
  { title: 'Berry Burst', say: 'Press E or the Burst button for a Berry Burst. Answer a question to charge it again. Both burst together for a giant Team Burst!' },
  { title: 'Look after each other', say: 'If your partner gets dizzy, run over to help them up. Stand by a broken tower to mend it.' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  stop: 'Question time!', save: 'Save the bush!', wait: 'Nearly there! We go on when your partner is done.', won: 'The bush is safe! What a team!', lost: 'The bush needs a rest. Try again!',
  night: 'What a long night! Great teamwork!', tool: 'You won a new garden tool!', land: 'The whole land is safe!', team: 'Team Burst!', boss: 'Here comes the boss!', gold: 'A Golden Beetle! Catch it!',
  dizzy: 'Your partner is dizzy. Go and help!', broken: 'A tower is broken. Stand by it to mend it!', build: 'Walk to a ring of stones to build a tower.', flood: 'They are eating the bush!',
} as const;

/** Said the first time each new nibbler turns up. */
export const MEET: Partial<Record<FoeKind, string>> = {
  ant: 'Dash Ants are quick! Frost Ferns slow them down.',
  moth: 'Fuzzy Moths fly over melons and pepper. Use peas!',
  snail: 'Tough Snails have hard shells. Melons and pepper work best.',
  gnaw: 'Gnaw Beavers chew towers. Go and swat them!',
  jelly: 'Wobble Jellies pop into two little blobs.',
  boar: 'Stampy Boars stamp the ground. Get out of the red ring!',
};

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or WASD, swat with Space, and press E for a Berry Burst. On a tablet, slide your left thumb and use the buttons. You can also tap the ground to walk there.',
  'Walk to a ring of stones to build a tower, make it better, or sell it. Everyone has their own berries, and you can both use any tower.',
  'Every nibbler sent home gives both of you berries, whoever did it.',
  'At the start and halfway you both answer two maths questions. Right answers give you berries.',
  'Answer a question any time to charge a Berry Burst. If you both burst within a few seconds it is a Team Burst over the whole garden.',
  'If the bush is eaten, you both get one chance to save it with a right answer.',
  'Both press Ready to start the next wave early, for more berries.',
  `There are ${LEVELS} battles in five lands. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new battles open each day. You can play the others again any time.`,
  `Each battle has three stars: keep the bush, keep it three quarters well, and catch all ${GOLDS} Golden Beetles. Stars win garden tools.`,
  'In the Long Night the waves never stop. How many can you hold off?',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Malina by Andrey Blinov, MIT licence.',
];
export const foeName = (k: FoeKind) => FOES[k].name;
