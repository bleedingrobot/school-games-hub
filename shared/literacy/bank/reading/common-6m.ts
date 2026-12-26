import type { BankSkill } from '../bank';

/** RS.6M.WRD.DEC.P3: Common words, first set */
export const COMMON_6M: BankSkill = {
  id: 'common-6m',
  help: { title: 'Know it when you see it', steps: ['Listen to the word.', 'Look at the first letter and the last letter.', 'Say each word, then tap.'] },
  types: [
    { id: 'short-1', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'is|is|it|in',
      'at|at|am|an',
      'on|on|of|or',
      'he|he|me|we',
      'up|up|us|as',
    ] },
    { id: 'short-2', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'my|my|by|me',
      'go|go|so|do',
      'we|we|me|he',
      'and|and|add|an',
      'no|no|on|so',
    ] },
    { id: 'the-family', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'the|the|then|he',
      'this|this|his|the',
      'that|that|hat|than',
      'them|them|the|then',
      'then|then|they|ten',
    ] },
    { id: 'people', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'she|she|he|see',
      'you|you|your|to',
      'her|her|he|here',
      'his|his|is|him',
      'him|him|his|ham',
    ] },
    { id: 'was-said', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'was|was|saw|as',
      'said|said|sad|and',
      'are|are|ear|at',
      'saw|saw|was|say',
      'of|of|off|for',
    ] },
    { id: 'three-letters', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'can|can|cat|ran',
      'big|big|bag|dig',
      'not|not|nut|got',
      'get|get|got|let',
      'did|did|dad|kid',
    ] },
    { id: 'more-people', ask: 'Tap the word you hear.', hear: true, tip: 'Look at the whole word, not just one letter.', lines: [
      'mum|mum|mud|man',
      'dad|dad|did|sad',
      'me|me|we|my',
      'they|they|the|them',
      'all|all|are|ill',
    ] },
    { id: 'little-words', ask: 'Tap the word you hear.', hear: true, tip: 'Check the first letter, the middle and the last letter.', lines: [
      'to|to|so|go',
      'for|for|of|from',
      'with|with|will|wish',
      'see|see|she|set',
      'look|look|like|lock',
    ] },
  ],
};
