import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Add -er, -ly and -ing */
export const ADD_ER_LY_ING: BankSkill = {
  id: 'add-er-ly-ing',
  help: { title: 'Adding endings', steps: ['“er” can mean a person who does something. “ly” tells how. “ing” shows it is happening.', 'If a word ends in a silent “e”, drop it before “ing” or “er”.', 'If it ends in “y” after a consonant, change “y” to “i” before “ly”.'] },
  types: [
    { id: 'add-ly', ask: 'Which ending fits?', sound: true, door: true, tip: 'Ask what the word needs to tell: how, who or what is happening.', lines: [
      'Please walk slow__.|ly|ful|ing',
      'The kitten purred soft__.|ly|ful|ing',
      'Mei sang the song sweet__.|ly|ful|ing',
      'Ana waved glad__ to her friend.|ly|ful|ing',
      'He closed the gate quiet__.|ly|ful|ing',
    ], whys: [
      'It tells how to walk.',
      'It tells how the kitten purred.',
      'It tells how Mei sang.',
      'It tells how Ana waved.',
      'It tells how he closed the gate.',
    ], also: { title: 'Telling how', steps: ['Kindly means in a kind way. Sadly means in a sad way.', 'Try the words “in a way” and see if they fit.'] } },
    { id: 'add-er', ask: 'Which ending fits?', sound: true, door: true, tip: 'This word names a person who does the job.', lines: [
      'Our teach__ read us a story.|er|ly|ing',
      'The farm__ fed the sheep.|er|ly|ing',
      'A paint__ is doing our fence.|er|ly|ing',
      'The sing__ took a bow.|er|ly|ing',
      'My uncle is a build__.|er|ly|ing',
    ], whys: [
      'A person whose job is to teach.',
      'A person whose job is to farm.',
      'A person whose job is to paint.',
      'A person who sings.',
      'A person whose job is to build.',
    ], also: { title: 'Job words', steps: ['A driver drives. A writer writes. A cleaner cleans.', 'The same ending turns an action into a person.'] } },
    { id: 'add-ing', ask: 'Which ending fits?', sound: true, door: true, tip: 'The action is still going on.', lines: [
      'Leo is jump__ in the puddles.|ing|ly|er',
      'The birds are sing__ at dawn.|ing|ly|er',
      'We are paint__ a big sign.|ing|ly|er',
      'Dad is cook__ rice.|ing|ly|er',
      'I was read__ when you knocked.|ing|ly|er',
    ], whys: [
      '“is” shows Leo is doing it now.',
      '“are” shows the birds are doing it now.',
      '“are” shows we are doing it now.',
      '“is” shows Dad is doing it now.',
      '“was” shows the reading was still going on then.',
    ], also: { title: 'Helper words', steps: ['Am, is, are, was and were are helpers.', 'After a helper, an action often ends this way: is running.'] } },
    { id: 'drop-e-rule', ask: '', tip: 'Does the ending start with a vowel? That often decides what the “e” does.', lines: [
      'Hope + ing. What happens to the e?|It goes away.|It stays.|There are two.',
      'Bake + er. How many letters e come after the k?|one|two|none',
      'Smile + ing. What do you do before adding ing?|Take off the e.|Add one more e.|Double the l.',
      'Love + ly. What happens to the e?|It stays.|It goes away.|It turns into i.',
      'Ride + er. Which letter do you drop?|e|r|d',
    ], whys: [
      '“ing” starts with a vowel, so the silent “e” goes: hoping.',
      '“er” brings its own “e”, so baker has just one.',
      'Drop the “e” before “ing”: smiling.',
      '“ly” starts with a consonant, so the “e” stays: lovely.',
      '“er” brings its own “e”, so the old one goes: rider.',
    ], also: { title: 'Compare two', steps: ['Hope makes hoping but hopeful.', 'A vowel at the start of the ending usually pushes the “e” out.'] } },
    { id: 'drop-e', ask: 'Which ending fits?', sound: true, door: true, tip: 'The word had a silent e at the end.', lines: [
      'We are mak__ a hut.|ing|eing|king',
      'Tama is rid__ his bike.|ing|eing|ding',
      'My aunty is a great bak__.|er|eer|ker',
      'The puppy is chas__ its tail.|ing|eing|sing',
      'Nana is a careful driv__.|er|eer|ver',
    ], whys: [
      'Make loses its silent “e” before “ing”.',
      'Ride loses its silent “e” before “ing”.',
      'Bake loses its “e”, and the ending brings a new one.',
      'Chase loses its silent “e” before “ing”.',
      'Drive loses its “e”, and the ending brings a new one.',
    ], also: { title: 'Same pattern', steps: ['Take becomes taking. Come becomes coming.', 'The quiet letter steps aside for the ending.'] } },
    { id: 'y-to-i', ask: 'Which ending fits?', sound: true, door: true, tip: 'The word ends in “y”. Think what the “y” turns into.', lines: [
      'The twins played happ__.|ily|yly|ly',
      'The team won eas__.|ily|yly|ely',
      'She stamped her foot angr__.|ily|yly|ly',
      'He hummed merr__ all the way.|ily|yly|ly',
      'The bag was too heav__ packed.|ily|yly|ly',
    ], whys: [
      'Happy changes its “y” to “i” before “ly”.',
      'Easy changes its “y” to “i” before “ly”.',
      'Angry changes its “y” to “i” before “ly”.',
      'Merry changes its “y” to “i” before “ly”.',
      'Heavy changes its “y” to “i” before “ly”.',
    ], also: { title: 'Same pattern', steps: ['Lucky becomes luckily. Busy becomes busily.', 'Swap the last letter, then add the ending.'] } },
    { id: 'right-form', ask: 'Which word fits?', tip: 'Read the whole sentence with each word in it.', lines: [
      'The tortoise __ crawled home.|slowly|slower|slowing',
      'My mum is a good __.|swimmer|swimming|swims',
      'Look, the baby is __!|crawling|crawler|crawls',
      'She __ opened the door.|quietly|quieter|quiet',
      'The __ made us some fresh bread.|baker|baking|bakes',
    ], whys: [
      'It tells how the tortoise crawled.',
      'After “a good” we need a word for a person.',
      'After “is”, the “ing” word shows it is happening.',
      'It tells how she opened the door.',
      'After “The”, we need the person who bakes.',
    ] },
    { id: 'means', ask: 'Which word means this?', tip: 'Look at the ending of each word.', lines: [
      'a person who paints|painter|painting|painted',
      'in a kind way|kindly|kinder|kindness',
      'a person who writes|writer|writing|written',
      'in a brave way|bravely|braver|bravery',
      'a person who dances|dancer|dancing|danced',
    ], whys: [
      '“er” makes a word for the person who paints.',
      '“ly” makes a word that means in that way.',
      '“er” makes a word for the person who writes.',
      '“ly” makes a word that means in a brave way.',
      '“er” makes a word for the person who dances.',
    ], clues: [
      'A farmer is a person who farms. Use the same ending.',
      'Sadly means in a sad way. Use the same ending.',
      'A reader is a person who reads. Use the same ending.',
      'Calmly means in a calm way. Use the same ending.',
      'A singer is a person who sings. Use the same ending.',
    ] },
  ],
};
