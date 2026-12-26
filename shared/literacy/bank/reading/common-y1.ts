import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P5: Common words, Year 1 set */
export const COMMON_Y1: BankSkill = {
  id: 'common-y1',
  help: { title: 'Know it when you see it', steps: ['Listen to the word.', 'Look at the first letter and the last letter.', 'Say each word, then tap.'] },
  types: [
    { id: 'th-words', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'they|they|then|them',
      'there|there|these|three',
      'their|their|then|they',
      'than|than|that|thin',
      'those|those|these|toes',
    ] },
    { id: 'w-words', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'were|were|where|wear',
      'what|what|that|hat',
      'when|when|then|went',
      'where|where|were|here',
      'want|want|went|what',
    ] },
    { id: 'odd-ones', ask: 'Tap the word you hear.', hear: true, tip: 'You can’t sound out every letter. Look at the whole word.', lines: [
      'come|come|came|some',
      'some|some|same|come',
      'one|one|once|on',
      'have|have|gave|hive',
      'does|does|goes|dose',
    ] },
    { id: 'ould-ight', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'could|could|cold|cloud',
      'would|would|wild|world',
      'should|should|shed|shout',
      'right|right|night|light',
      'night|night|right|nigh',
    ] },
    { id: 'doing', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'like|like|lake|look',
      'make|make|made|take',
      'came|came|come|same',
      'going|going|gone|doing',
      'asked|asked|ask|axe',
    ] },
    { id: 'little-words', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'about|about|above|boat',
      'down|down|own|done',
      'out|out|our|about',
      'over|over|ever|oven',
      'after|after|faster|father',
    ] },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'your|your|you|year',
      'people|people|purple|pebble',
      'mother|mother|other|moth',
      'friend|friend|fried|find',
      'little|little|letter|kettle',
    ] },
    { id: 'time', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'now|now|how|new',
      'day|day|bay|days',
      'first|first|fast|fist',
      'again|again|against|gain',
      'because|because|become|before',
    ] },
  ],
};
