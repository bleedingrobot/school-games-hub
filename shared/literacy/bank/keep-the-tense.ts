import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Keep the tense right */
export const KEEP_THE_TENSE: BankSkill = {
  id: 'keep-the-tense',
  help: { title: 'When did it happen?', steps: ['Verbs show if something is past, present or future.', 'Look for time words, and keep the tense the same unless the time changes.'] },
  types: [
    { id: 'had-done', ask: 'Which words fit?', tip: 'One thing was already over when the other happened.', lines: [
      'By the time we got there, the bus __.|had left|will leave|leaves',
      'When Mum got home, we __ already eaten.|had|will|have',
      'Before the bell rang, I __ my work.|had finished|will finish|finish',
      'The film __ before we arrived.|had started|will start|starts',
      'Leo was full because he __ a big lunch.|had eaten|will eat|eats',
    ], why: '“had” shows this was already over before the other thing in the past.' },
    { id: 'odd-verb', ask: '', tip: 'Find the time of the sentence, then check each verb against it.', lines: [
      '“Yesterday he opened the door and sees a cat.” Which word should change?|sees|opened|door',
      '“Last week Ben rode to school and waves at me.” Which word should change?|waves|rode|school',
      '“Yesterday the dog dug a hole and hides a bone.” Which word should change?|hides|dug|hole',
      '“Last Monday we baked a cake and share it.” Which word should change?|share|baked|cake',
      '“Last night the wind howls and shook the house.” Which word should change?|howls|shook|house',
    ], whys: [
      '“Yesterday” means the past, so “sees” should be “saw”.',
      '“Last week” is past, so “waves” should be “waved”.',
      '“Yesterday” is past, so “hides” should be “hid”.',
      '“Last Monday” is past, so “share” should be “shared”.',
      '“Last night” and “shook” are past, so “howls” should be “howled”.',
    ] },
    { id: 'same-past', ask: 'Which word fits?', tip: 'Keep the same time as the rest of the sentence.', lines: [
      'Yesterday Ana packed her bag and __ for school.|left|leaves|will leave',
      'Last night Dad cooked tea and I __ the dishes.|washed|wash|will wash',
      'Tama tripped, but he quickly __ up again.|got|gets|will get',
      'We found a crab and __ it to the sea.|carried|carries|will carry',
      'Last Friday the class sang and __ for Nan.|danced|dances|will dance',
    ], whys: [
      '“Yesterday” and “packed” are past, so the next verb is “left”.',
      '“Last night” and “cooked” are past, so it is “washed”.',
      '“tripped” is past, so getting up is past too.',
      '“found” is past, so “carried” matches it.',
      '“Last Friday” and “sang” are past, so it is “danced”.',
    ] },
    { id: 'future', ask: 'Which words fit?', tip: 'Has this happened yet?', lines: [
      'Tomorrow we __ to Rotorua.|will drive|drove|had driven',
      'Next year Mei __ at a new school.|will be|was|had been',
      'I __ you as soon as I get home tonight.|will ring|rang|had rung',
      'In ten years, this little tree __ much taller.|will be|was|had been',
      'Next week our class __ the marae.|will visit|visited|had visited',
    ], whys: [
      '“Tomorrow” has not come yet, so we use “will”.',
      '“Next year” is still to come, so it is “will be”.',
      '“tonight” is later on, so the ringing is still to come.',
      '“In ten years” is far ahead, so we use “will be”.',
      '“Next week” is still to come, so it is “will visit”.',
    ] },
    { id: 'right-now', ask: 'Which words fit?', tip: 'The action is still going on at this moment.', lines: [
      'At this very moment, Mia __ a letter.|is writing|wrote|had written',
      'Right now the baby __ in her cot.|is sleeping|slept|had slept',
      'Look, the cat __ up the tree right now!|is climbing|climbed|had climbed',
      'Wait a moment while I __ my shoes.|am tying|tied|had tied',
      'The kettle __ now, so get the cups.|is boiling|boiled|had boiled',
    ], why: 'It is still happening, so we use “is” or “am” with an “ing” word.' },
    { id: 'going-on', ask: 'Which words fit?', tip: 'One action was in the middle when the other happened. Check the other verb’s time.', lines: [
      'While I __ my teeth, the phone rang.|was brushing|will brush|brush',
      'The lights went out while we __ cards.|were playing|will play|play',
      'Sione saw a whale while he __ on the beach.|was walking|will walk|walks',
      'It started to rain while they __ the tent.|were putting up|will put up|are putting up',
      'I burnt the toast while I __ to the radio.|was listening|will listen|listen',
    ], whys: [
      '“rang” is past, so the brushing was going on in the past.',
      '“went out” is past, so the card playing is “were playing”.',
      '“saw” is past, so the walk was going on back then.',
      '“started” is past, so it is “were”, not “are”.',
      '“burnt” is past, so the listening is “was listening”.',
    ] },
    { id: 'one-tense', ask: '', tip: 'Both verbs should belong to the same time.', lines: [
      'Which one keeps the tense right?|He ran home and hid.|He ran home and hides.|He runs home and hid.',
      'Which one keeps the tense right?|We sing and we clap.|We sang and we clap.|We sing and we clapped.',
      'Which one keeps the tense right?|She fell and got up.|She fell and gets up.|She falls and got up.',
      'Which one keeps the tense right?|I will pack and go.|I will pack and went.|I will pack and gone.',
      'Which one keeps the tense right?|Ben woke and yawned.|Ben woke and yawns.|Ben wakes and yawned.',
    ], whys: [
      '“ran” and “hid” are both past.',
      '“sing” and “clap” are both in the present.',
      '“fell” and “got” are both past.',
      '“will” covers both “pack” and “go”, so both are future.',
      '“woke” and “yawned” are both past.',
    ] },
    { id: 'when', ask: '', tip: 'Look closely at the verb and any helping word.', lines: [
      '“The waka will leave.” When does the leaving happen?|in the future|in the past|right now',
      '“Aroha baked scones.” When did the baking happen?|in the past|in the future|right now',
      '“The dogs are barking.” When is the barking happening?|right now|in the past|in the future',
      '“We had packed the car.” When did the packing happen?|in the past|in the future|right now',
      '“I shall write to you.” When does the writing happen?|in the future|in the past|right now',
    ], whys: [
      '“will” shows the leaving is still to come.',
      '“baked” ends in “ed”, so it has already happened.',
      '“are” with an “ing” word shows it is going on now.',
      '“had” shows the packing was over at a time in the past.',
      '“shall” works like “will”, so the writing is still to come.',
    ] },
  ],
};
