/**
 * Every fixed line Citty shows and Bella can say (docs/CITTY-PLAN.md): the story cards (from the original Citty by Manuel
 * Klimek, English only, a little shorter for kids), the adventure lines and How to play (numbers from shared/citty). The
 * screens use these words and voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions
 * and changing numbers are never read aloud here (the question pop-up has its own Hear it).
 */
import { ADVENTURES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/citty/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/citty/';

export interface Card {
  /** Portrait key (src/games/citty/art/portraits/<who>.webp), with an emoji until it is painted. */
  who: string;
  speaker: string;
  say: string;
}

export const PROLOGUE: readonly Card[] = [
  { who: 'lumia', speaker: 'Lumia (Woodland Fairy)', say: 'Oh! A little lost kitten out here in the dark Shadow Woods! Don’t be scared. I’m Lumia.' },
  { who: 'lumia', speaker: 'Lumia (Woodland Fairy)', say: 'I have my big Fairy Mathmagic Test soon and I need a clever study partner! I’ll turn your bell into a Magic Collar. Let’s learn together!' },
  { who: 'lumia', speaker: 'Lumia (Woodland Fairy)', say: 'Maths makes your spells stronger! Answer right to charge them up. Ollie the Lantern Owl is over there by a Training Dummy. Let’s go!' },
];

export const OLLIE_SHARDS: readonly Card[] = [
  { who: 'ollie', speaker: 'Ollie the Lantern Owl', say: 'Hoo-hoo! Your first spell shines bright! Midnight Citty needs you.' },
  { who: 'ollie', speaker: 'Ollie the Lantern Owl', say: 'Bramble Shade smashed our Moon-Lantern and hid three Moon-Shards with guardians in North Hamlet, Whispering Docks and West Old Town.' },
  { who: 'ollie', speaker: 'Ollie the Lantern Owl', say: 'Learn more spells from the shopkeepers, then follow the golden compass to the guardians!' },
];

export const CH1_DONE: readonly Card[] = [
  { who: 'lumia', speaker: 'Lumia', say: 'Hooray! All three Moon-Shards shine again and Bramble Shade is beaten! Your Magic Collar glows at level 2.' },
  { who: 'umbra', speaker: 'Lord Umbra (Shadow Warlock)', say: 'Muahaha! Let’s see how brave you are without your fairy friend! Into the Shadow Cage with you, Lumia!' },
  { who: 'lumia', speaker: 'Lumia (in the Shadow Cage!)', say: 'Help, kitten! Talk to Ollie. He’ll know what to do!' },
];

export const CH2_INTRO: readonly Card[] = [
  { who: 'ollie', speaker: 'Ollie the Lantern Owl', say: 'Hoo! Lord Umbra has locked Lumia in a Shadow Cage with three rune code-locks.' },
  { who: 'ollie', speaker: 'Ollie the Lantern Owl', say: 'Crack all three code-locks and beat three shadow monsters. Then Umbra’s shield will drop!' },
];

export const CH2_DONE: readonly Card[] = [
  { who: 'lumia', speaker: 'Lumia', say: 'Thank you, hero kitten! You cracked the codes, beat Lord Umbra and set me free! Your Magic Collar shines at level 3!' },
  { who: 'lumia', speaker: 'Lumia', say: 'Midnight Citty is safe. Monsters still sneak back at night, so keep your spells sharp, and visit Pip for new looks!' },
];

export const LUMIA_INTRO = 'My test is tomorrow! Can you show me how to do these? Answer them and I’ll remember!';
export const LUMIA_THANKS = 'I get it now! Thank you, study buddy! Now go and face Bramble Shade in the Old Graveyard!';

export const SAY_VISIT_DONE = 'Adventure finished! Well done.';
export const SAY_WRONG = 'The spell fizzled. Look at the right answer, then try again.';

/** The adventure line on the top bar. */
export const visitLine = (answered: number) => `Adventure: ${answered} of ${VISIT_QUESTIONS} spells`;
export const visitDone = (points: number) => `Adventure finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Walk with W A S D or the arrow keys, or the joystick on a tablet. Space to pounce, Shift to sprint, M to meow.',
  'Walk up to someone or something and press E, or tap the big button, to talk, learn or fight.',
  'Learning a spell, turning a lock tumbler and helping Lumia each ask one maths question. A wrong answer shows the right one.',
  'A Normal spell is free. Charged asks one question, hits three times as hard and wins 2 extra sparks. Overcharged asks two, hits five times as hard and wins 5 extra sparks. A wrong answer casts it at Normal power.',
  'A monster’s heart number is its Life. Your Spell Power must reach it. Some monsters are weak to a spell and take double. Some are not hurt at all.',
  'Bosses need a few spells before the turns run out. Their shield blocks the last spell you used, so switch spells!',
  'Beat monsters and crack locks for Starlight Sparks. Spend them on hats and looks at Pip’s Boutique.',
  `An adventure is ${VISIT_QUESTIONS} maths questions. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  `You can start ${ADVENTURES_A_DAY} adventures a day. Walking, chatting, shopping and Normal spells are free, so come back tomorrow for more maths spells.`,
];

export const CREDIT = 'Citty is by Manuel Klimek (MIT licence). 3D models by Kenney (CC0).';
