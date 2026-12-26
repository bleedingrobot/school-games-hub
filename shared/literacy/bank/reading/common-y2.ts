import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P4: Common words, Year 2 set */
export const COMMON_Y2: BankSkill = {
  id: 'common-y2',
  help: { title: 'Know it when you see it', steps: ['Say the word in beats.', 'Check each choice from start to end.', 'Tap the one with the sounds in order.'] },
  types: [
    { id: 'start-same', ask: 'Tap the word you hear.', hear: true, tip: 'They start the same. Read on to the end.', lines: [
      'because|because|become|before',
      'every|every|ever|even',
      'through|through|thought|though',
      'another|another|any|answer',
      'around|around|arrow|along',
    ], whys: [
      'It starts “be” and ends “cause”.',
      'It is “ever” with “y” on the end.',
      'It starts “thr” and ends “ough”.',
      'It is “an” joined to other.',
      'It starts “a” and then “round”.',
    ], also: { title: 'Words that belong together', steps: ['Before and behind start with “be”.', 'Away and alone start with “a”.'] } },
    { id: 'ough-ought', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the letters before and after “ough”.', lines: [
      'thought|thought|through|taught',
      'though|though|thought|tough',
      'enough|enough|engine|rough',
      'bought|bought|brought|boat',
      'brought|brought|bought|bright',
    ], whys: [
      'It has “th” first and “t” last.',
      'It has “th” first and ends at “ough”.',
      'It starts “en” and ends “ough”.',
      'It starts with “b” then “ought”.',
      'It starts with “br” then “ought”.',
    ], also: { title: 'Words that belong together', steps: ['Fought and ought end the same way.', 'Rough and tough end with “ough”.'] } },
    { id: 'question-words', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'which|which|with|watch',
      'while|while|whole|white',
      'who|who|how|whose',
      'why|why|way|who',
      'whose|whose|house|who',
    ], whys: [
      'It starts “wh” and ends “ich”.',
      'It starts “wh” and ends “ile”.',
      'It is “wh” and “o”, and then it stops.',
      'It is “wh” with “y” after.',
      'It is “who” with “se” after.',
    ], also: { title: 'Words that belong together', steps: ['Question words often start with “wh”.', 'What, when and where start that way.'] } },
    { id: 'time', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'always|always|almost|also',
      'never|never|ever|nearly',
      'once|once|one|ounce',
      'today|today|Friday|toy',
      'early|early|nearly|ear',
    ], whys: [
      'It is “al” joined to “ways”.',
      'It starts with “n” then “ever”.',
      'It has “c” and sounds like “w” first.',
      'It is “to” joined to “day”.',
      'It starts “ear” and ends “ly”.',
    ], also: { title: 'Words that belong together', steps: ['Tonight and tomorrow start with “to”.', 'Also and almost start with “al”.'] } },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'everyone|everyone|everything|anyone',
      'children|children|chicken|chimney',
      'someone|someone|something|somehow',
      'woman|woman|worm|warm',
      'father|father|further|feather',
    ], whys: [
      'It is every joined to one.',
      'It is “child” with “ren” after.',
      'It is some joined to one.',
      'It is “wo” joined to “man”.',
      'It has “fa” then “ther”.',
    ], also: { title: 'Words that belong together', steps: ['Anyone and no one end with “one”.', 'Mother and brother end in “ther”.'] } },
    { id: 'silent', ask: 'Tap the word you hear.', hear: true, tip: 'One letter may be quiet. Check the sounds in order.', lines: [
      'write|write|white|wire',
      'know|know|now|knew',
      'walk|walk|wall|work',
      'talk|talk|take|tall',
      'half|half|hall|calf',
    ], whys: [
      'The “w” is quiet, then “rite”.',
      'It is now with a quiet “k” in front.',
      'The “l” is quiet, and it ends “k”.',
      'The “l” is quiet, and it ends with “k”.',
      'The “l” is quiet. It starts with “h” and ends with “f”.',
    ], also: { title: 'Words that belong together', steps: ['Wrong and wrap hide a quiet “w”.', 'Knee and knot hide a quiet “k”.', 'Calm and chalk hide a quiet “l”.'] } },
    { id: 'describing', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'different|different|difficult|dinner',
      'beautiful|beautiful|bountiful|beetle',
      'great|great|greet|gate',
      'small|small|smell|smile',
      'young|young|your|yawn',
    ], whys: [
      'It starts “dif” and ends “rent”.',
      'It starts “beau” and ends “ful”.',
      'It has “gr” then “eat”.',
      'It starts “sm” and ends “all”.',
      'It starts “you” and ends “ng”.',
    ], also: { title: 'Words that belong together', steps: ['Break also uses “ea” for long “a”.', 'Ball, tall and wall end in “all”.'] } },
    { id: 'school', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'learn|learn|lean|earn',
      'school|school|stool|scowl',
      'words|words|worlds|wards',
      'number|number|member|numb',
      'picture|picture|pencil|puncture',
    ], whys: [
      'It starts with “l” and has “ear” inside.',
      'It starts “sch” and ends “ool”.',
      'It is word with “s” after.',
      'It starts “num” and ends “ber”.',
      'It starts “pic” and ends “ture”.',
    ], also: { title: 'These belong together', steps: ['Early and earth use “ear” too.', 'Nature and capture end in “ture”.'] } },
  ],
};
