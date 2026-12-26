import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P4: Common words, Year 2 set */
export const COMMON_Y2: BankSkill = {
  id: 'common-y2',
  help: { title: 'Know it when you see it', steps: ['Listen to the word.', 'Look at the first letter and the last letter.', 'Say each word, then tap.'] },
  types: [
    { id: 'start-same', ask: 'Tap the word you hear.', hear: true, tip: 'They start the same. Read on to the end.', lines: [
      'because|because|become|before',
      'every|every|ever|even',
      'through|through|thought|though',
      'another|another|any|answer',
      'around|around|arrow|along',
    ] },
    { id: 'ough-ought', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the letters before and after ough.', lines: [
      'thought|thought|through|taught',
      'though|though|thought|tough',
      'enough|enough|engine|rough',
      'bought|bought|brought|boat',
      'brought|brought|bought|bright',
    ] },
    { id: 'question-words', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'which|which|with|watch',
      'while|while|whole|white',
      'who|who|how|whose',
      'why|why|way|who',
      'whose|whose|house|who',
    ] },
    { id: 'time', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'always|always|almost|also',
      'never|never|ever|nearly',
      'once|once|one|ounce',
      'today|today|Friday|toy',
      'early|early|nearly|ear',
    ] },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'everyone|everyone|everything|anyone',
      'children|children|chicken|chimney',
      'someone|someone|something|somehow',
      'woman|woman|worm|warm',
      'father|father|further|feather',
    ] },
    { id: 'silent', ask: 'Tap the word you hear.', hear: true, tip: 'One letter makes no sound. Don’t let it trick you.', lines: [
      'write|write|white|wire',
      'know|know|now|knew',
      'walk|walk|wall|work',
      'talk|talk|take|tall',
      'half|half|hall|calf',
    ] },
    { id: 'describing', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'different|different|difficult|dinner',
      'beautiful|beautiful|bountiful|beetle',
      'great|great|greet|gate',
      'small|small|smell|smile',
      'young|young|your|yawn',
    ] },
    { id: 'school', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'learn|learn|lean|earn',
      'school|school|stool|scowl',
      'words|words|worlds|wards',
      'number|number|member|numb',
      'picture|picture|pencil|puncture',
    ] },
  ],
};
