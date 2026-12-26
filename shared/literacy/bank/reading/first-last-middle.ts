import type { BankSkill } from '../bank';

/** RS.6M.WRD.PHO.P1: First, last and middle sounds */
export const FIRST_LAST_MIDDLE: BankSkill = {
  id: 'first-last-middle',
  help: { title: 'Stretch the word', steps: ['Say the word slowly.', 'Listen for each sound, one by one.', 'Find the letter for the sound you need.'] },
  types: [
    { id: 'first-1', ask: 'Which letter makes the first sound?', hear: true, tip: 'Say the word and stop after the first sound.', lines: [
      'sun|s|n|u',
      'map|m|p|a',
      'fig|f|g|i',
      'red|r|d|e',
      'top|t|p|o',
    ] },
    { id: 'first-2', ask: 'Which letter makes the first sound?', hear: true, tip: 'Say the word and stop after the first sound.', lines: [
      'hat|h|t|a',
      'leg|l|g|e',
      'web|w|b|e',
      'jam|j|m|a',
      'van|v|n|a',
    ] },
    { id: 'last-1', ask: 'Which letter makes the last sound?', hear: true, tip: 'Say the word. What does your mouth do at the end?', lines: [
      'cat|t|c|a',
      'pin|n|p|i',
      'bus|s|b|u',
      'mud|d|m|u',
      'rug|g|r|u',
    ] },
    { id: 'last-2', ask: 'Which letter makes the last sound?', hear: true, tip: 'Say the word. What does your mouth do at the end?', lines: [
      'cup|p|c|u',
      'tub|b|t|u',
      'gum|m|g|u',
      'hen|n|h|e',
      'wet|t|w|e',
    ] },
    { id: 'middle-1', ask: 'Which letter makes the middle sound?', hear: true, tip: 'Hold on to the sound in the middle.', lines: [
      'sit|i|a|e',
      'log|o|u|a',
      'net|e|o|u',
      'cap|a|o|u',
      'bun|u|o|i',
    ] },
    { id: 'middle-2', ask: 'Which letter makes the middle sound?', hear: true, tip: 'Hold on to the sound in the middle.', lines: [
      'pig|i|a|o',
      'pot|o|a|u',
      'bag|a|u|i',
      'hum|u|o|e',
      'ten|e|o|u',
    ] },
    { id: 'whole-word', ask: 'Which word has these sounds?', hear: true, tip: 'Match the first sound, then the middle, then the last.', lines: [
      'bat|bat|bit|bad',
      'dog|dog|dig|dot',
      'lip|lip|lap|lit',
      'peg|peg|pen|pet',
      'nut|nut|net|nun',
    ] },
    { id: 'starts-same', ask: 'Which word starts with the same sound?', hear: true, tip: 'Say the word you hear, then each word on the screen.', lines: [
      'sock|sip|pop|kit',
      'milk|mad|lid|kid',
      'fish|fun|sun|hit',
      'bell|big|leg|dig',
      'tap|ten|pat|pen',
    ] },
  ],
};
