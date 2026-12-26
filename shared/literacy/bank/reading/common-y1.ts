import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P5: Common words, Year 1 set */
export const COMMON_Y1: BankSkill = {
  id: 'common-y1',
  help: { title: 'Know it when you see it', steps: ['Say the word you hear.', 'Point under each letter of a choice.', 'Check it matches from start to end.'] },
  types: [
    { id: 'th-words', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'they|they|then|them',
      'there|there|these|three',
      'their|their|then|they',
      'than|than|that|thin',
      'those|those|these|toes',
    ], whys: [
      'It starts “the” and ends with “y”.',
      'It starts “the” and ends with “re”.',
      'It is spelled “the”, then “ir”.',
      'It is “th”, then “an”.',
      'It starts “th” and ends with “ose”.',
    ], also: { title: 'Words that belong together', steps: ['The, them and this all start with “th”.'] } },
    { id: 'w-words', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'were|were|where|wear',
      'what|what|that|hat',
      'when|when|then|went',
      'where|where|were|here',
      'want|want|went|what',
    ], whys: [
      'It is “we” with “re” after it.',
      'It starts “wh” and ends with “at”.',
      'It starts “wh” and ends with “en”.',
      'It starts “wh” and ends with “ere”.',
      'It starts with “wa” and ends with “nt”.',
    ], also: { title: 'Words that belong together', steps: ['Asking words often start with “wh”.', 'Why and which start that way too.'] } },
    { id: 'odd-ones', ask: 'Tap the word you hear.', hear: true, tip: 'You can’t sound out every letter. Check them all.', lines: [
      'come|come|came|some',
      'some|some|same|come',
      'one|one|once|on',
      'have|have|gave|hive',
      'does|does|goes|dose',
    ], whys: [
      'It starts with “c” and ends “ome”.',
      'It starts with “s” and ends “ome”.',
      'It is “on” with an “e” after it.',
      'It starts “ha” and ends with “ve”.',
      'It has “oe” but sounds like “u”.',
    ], also: { title: 'Words that belong together', steps: ['Give and live also end in “ve”.', 'Goes and toes end in “oes”.'] } },
    { id: 'ould-ight', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'could|could|cold|cloud',
      'would|would|wild|world',
      'should|should|shed|shout',
      'right|right|night|light',
      'night|night|right|nigh',
    ], whys: [
      'It starts with “c” and ends “ould”.',
      'It starts with “w” and ends “ould”.',
      'It starts with “sh” and ends “ould”.',
      'It starts with “r” and ends “ight”.',
      'It starts with “n” and ends “ight”.',
    ], also: { title: 'Words that belong together', steps: ['Light, sight and fight end in “ight”.', 'Mould ends in “ould”.'] } },
    { id: 'doing', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'like|like|lake|look',
      'make|make|made|take',
      'came|came|come|same',
      'going|going|gone|doing',
      'asked|asked|ask|axe',
    ], whys: [
      'It has “i” then a “k” sound.',
      'It starts with “m” and ends with “ke”.',
      'It starts with “c” and ends “ame”.',
      'It is “go” with “ing” on the end.',
      'It is ask with “ed” on the end.',
    ], also: { title: 'Words that belong together', steps: ['Bike and hike end in “ike”.', 'Cake, lake and bake end in “ake”.'] } },
    { id: 'little-words', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'about|about|above|boat',
      'down|down|own|done',
      'out|out|our|about',
      'over|over|ever|oven',
      'after|after|faster|father',
    ], whys: [
      'It starts with “a” and ends “out”.',
      'It has “ow” and starts with “d”.',
      'It has just “ou” then “t”.',
      'It starts with “o” and ends “ver”.',
      'It starts with “af” and ends “ter”.',
    ], also: { title: 'Words that belong together', steps: ['Shout and scout rhyme.', 'Town and brown end in “own”.'] } },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'your|your|you|year',
      'people|people|purple|pebble',
      'mother|mother|other|moth',
      'friend|friend|fried|find',
      'little|little|letter|kettle',
    ], whys: [
      'It is “you” with “r” after it.',
      'It has “eo” and ends with “ple”.',
      'It starts with “m” and ends “other”.',
      'It has “ie” and ends with “nd”.',
      'It starts with “li” and ends with “le”.',
    ], also: { title: 'Words that belong together', steps: ['Brother and other end the same way.', 'Bottle and kettle end in “le”.'] } },
    { id: 'time', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'now|now|how|new',
      'day|day|bay|days',
      'first|first|fast|fist',
      'again|again|against|gain',
      'because|because|become|before',
    ], whys: [
      'It starts with “n” and ends “ow”.',
      'It starts with “d” and ends “ay”.',
      'It has “ir” and ends with “st”.',
      'It is “a” and “gain”, and it stops at “n”.',
      'It starts “be” and ends “cause”.',
    ], also: { title: 'Words that belong together', steps: ['How and cow end in “ow”.', 'Play and stay end in “ay”.'] } },
  ],
};
