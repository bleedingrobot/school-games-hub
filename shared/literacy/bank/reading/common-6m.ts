import type { BankSkill } from '../bank';

/** RS.6M.WRD.DEC.P3: Common words, first set */
export const COMMON_6M: BankSkill = {
  id: 'common-6m',
  help: { title: 'Know it when you see it', steps: ['Listen to the word and say it.', 'Look at each letter, from first to last.', 'Find the word that matches, then tap.'] },
  types: [
    { id: 'short-1', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'is|is|it|in',
      'at|at|am|an',
      'on|on|of|or',
      'he|he|me|we',
      'up|up|us|as',
    ], whys: [
      'It has “i” first, then “s” last.',
      'It has “a” first, then “t” last.',
      'It has “o” first, then “n” last.',
      'It has “h” first, then “e” last.',
      'It has “u” first, then “p” last.',
    ], also: { title: 'Words that belong together', steps: ['Us and bus have the same ending.', 'In, pin and tin share “in”.'] } },
    { id: 'short-2', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'my|my|by|me',
      'go|go|so|do',
      'we|we|me|he',
      'and|and|add|an',
      'no|no|on|so',
    ], whys: [
      'It has “m” first, then “y” last.',
      'It has “g” first, then “o” last.',
      'It has “w” first, then “e” last.',
      'It has “a”, then “n”, then “d”.',
      'It has “n” first, then “o” last.',
    ], also: { title: 'Words that belong together', steps: ['By, sky, cry: all end in “y”.', 'Hand, sand, band: all end alike.'] } },
    { id: 'the-family', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'the|the|then|he',
      'this|this|his|the',
      'that|that|hat|than',
      'them|them|the|then',
      'then|then|they|ten',
    ], whys: [
      'It is “th” with just “e” after it.',
      'It is “th” with “is” after it.',
      'It ends with “at” after “th”.',
      'It ends with “m” after “the”.',
      'It ends with “n” after “the”.',
    ], also: { title: 'Words that belong together', steps: ['Lots of common words start with “th”.', 'There, these and those start with it too.'] } },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'she|she|he|see',
      'you|you|your|to',
      'her|her|he|here',
      'his|his|is|him',
      'him|him|his|ham',
    ], whys: [
      'It starts with “sh” and ends with “e”.',
      'It has just “y”, “o” and “u”.',
      'It starts with “h” and ends with “r”.',
      'It starts with “h” and ends with “s”.',
      'It has “i” inside and ends with “m”.',
    ], also: { title: 'Words that belong together', steps: ['Ship, shop and shed start with “sh”.', 'Yes, yell and yum start with “y”.'] } },
    { id: 'was-said', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'was|was|saw|as',
      'said|said|sad|and',
      'are|are|ear|at',
      'saw|saw|was|say',
      'of|of|off|for',
    ], whys: [
      'It starts with “w” and ends with “s”.',
      'It has “ai” inside, though it sounds like bed.',
      'It has “a”, then “r”, then “e”.',
      'It starts with “s” and ends with “w”.',
      'It ends with one “f” that sounds like “v”.',
    ], also: { title: 'Words that belong together', steps: ['Paw, jaw and raw end in “aw”.', 'Again also has a surprising “ai”.'] } },
    { id: 'three-letters', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'can|can|cat|ran',
      'big|big|bag|dig',
      'not|not|nut|got',
      'get|get|got|let',
      'did|did|dad|kid',
    ], whys: [
      'It starts with “c” and ends with “n”.',
      'It starts with “b” and has “i” inside.',
      'It starts with “n” and has “o” inside.',
      'It starts with “g” and has “e” inside.',
      'It has “d” at both ends and “i” inside.',
    ], also: { title: 'Words that belong together', steps: ['Man, pan and fan end in “an”.', 'Pig, dig and wig end in “ig”.'] } },
    { id: 'more-people', ask: 'Tap the word you hear.', hear: true, tip: 'Some words look alike. Check every letter.', lines: [
      'mum|mum|mud|man',
      'dad|dad|did|sad',
      'me|me|we|my',
      'they|they|the|them',
      'all|all|are|ill',
    ], whys: [
      'It has “m” at both ends and “u” inside.',
      'It has “d” at both ends and “a” inside.',
      'It has “m” first, then “e” last.',
      'It starts with “th” and ends with “y”.',
      'It starts with “a” and ends with two of the letter “l”.',
    ], also: { title: 'Words that belong together', steps: ['Ball, call and tall end the same.', 'He, we and be end in “e”.'] } },
    { id: 'little-words', ask: 'Tap the word you hear.', hear: true, tip: 'Check every letter, from first to last.', lines: [
      'to|to|so|go',
      'for|for|of|from',
      'with|with|will|wish',
      'see|see|she|set',
      'look|look|like|lock',
    ], whys: [
      'It has “t” first, then “o” last.',
      'It starts with “f” and ends with “r”.',
      'It starts with “w” and ends with “th”.',
      'It starts with “s” and has “ee”.',
      'It has “oo” in the middle and ends “k”.',
    ], also: { title: 'Words that belong together', steps: ['Book, cook and took end in “ook”.', 'Bee, tree and feet have “ee”.'] } },
  ],
};
