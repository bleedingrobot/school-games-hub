/**
 * Every fixed line Egg Attack shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list from
 * them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { HAPPY_STAR, HATS, NESTS, NEW_NESTS_A_DAY, OPEN_AT_START, REXES, WATCH } from '../../../shared/egg/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

export const VOICE_FOLDER = 'voice/egg/';

export const OPENING = 'Warming up the nest. Look after that egg!';

export const GUIDE: readonly { title: string; say: string; show: 'pair' | 'baby' | 'raiders' | 'food' | 'boss' }[] = [
  { title: 'Welcome to Egg Attack!', show: 'pair', say: 'You are a T-rex, and so is your mate. You two are a team, and there is one egg to look after!' },
  { title: 'Keep the baby happy', show: 'raiders', say: 'Other dinosaurs want to bother the baby. Run up and chomp to shoo them away. If the baby gets too sad, you try again.' },
  { title: 'Run, jump, chomp', show: 'boss', say: 'Run with the arrow keys, jump with Space and chomp with E or the mouse. On a tablet, use the big buttons. When you see a red or yellow mark, a dinosaur is about to bite. Jump or run!' },
  { title: 'Bring food', show: 'food', say: 'A hatched baby gets hungry. Run out to the sides, pick up food, and run it back to the nest.' },
  { title: 'Bubbles and roars', show: 'baby', say: 'You both answer two maths questions before you play, and again before the boss. One right gives you a bubble that keeps you safe. Both right gives you a Mega Roar too!' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  ask: 'Get ready, T-rex!', askBoss: 'The boss is coming!', askWave: 'Time for a breather!', wait: 'Nearly there! We start when your mate is done.', won: 'You did it! The baby is safe and happy!',
  lost: 'The baby needs a cuddle. Try again, you were so close!', watch: 'What a watch! The egg is proud of you.', family: 'The baby grew up and joined your family!', hat: 'You won a new hat!',
  land: 'You looked after the whole land!',
} as const;

/** What to do now, for new players. */
export const HINTS = {
  guard: 'Stay near the egg and keep it safe.', raid: 'Here they come! Chomp them before they reach the nest.', fetch: 'The baby is hungry. Run left or right and find food.',
  carry: 'Now run it back to the nest!', boss: 'Keep out of its way, then chomp when it stops for a rest!', roar: 'You have a Mega Roar! It makes everyone near you dizzy.',
} as const;

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or A and D. Jump with Space, Up or W. Chomp with E, X or a click. Use your Mega Roar with R. On a tablet, use the big buttons.',
  'Chomp to shoo dinosaurs away. Nobody gets hurt. They just run home!',
  'A mark over a dinosaur means it is about to bite. Jump, run away, or chomp small ones to stop them.',
  'Bosses hardly feel a chomp until they stop for a rest or get dizzy. Then chomp as fast as you can!',
  'In the first nest of each land you guard the egg. In the other two you bring the baby food from both sides. Dinosaurs out there drop food when you shoo them.',
  'You can’t chomp with food in your mouth. Press chomp to put it down.',
  'If your health runs out you sit down dizzy, and a moment later you are back at the nest.',
  'Before you play, and before each boss, you both answer two maths questions. One right gives a bubble, both right gives a Mega Roar too, and every right answer cheers up the baby.',
  `There are ${NESTS.length} nests in eight lands. The first ${OPEN_AT_START} are open. After that, ${NEW_NESTS_A_DAY === 1 ? 'a new nest opens' : `${NEW_NESTS_A_DAY} new nests open`} each day. You can play the others again any time.`,
  `Each nest has three stars: save it, keep the baby at least ${HAPPY_STAR} out of 100 happy, and do its bonus. Stars win hats. There are ${HATS.length - 1} hats.`,
  `Save the last nest in a land and its baby grows up and joins your family. There are ${REXES.length} T-rexes, and each one is good at something.`,
  `The Egg Watch opens after ${WATCH.opensAfter} nests. The waves never stop. How long can you two keep the egg happy?`,
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Egg Attack by Aik Kuypers, MIT licence.',
];
