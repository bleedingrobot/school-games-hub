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
    ], whys: [
      'Sun starts like sock. Both begin with “s”.',
      'Map starts like mum. Both begin with “m”.',
      'Fig starts like fan. Both begin with “f”.',
      'Red starts like rat. Both begin with “r”.',
      'Top starts like ten. Both begin with “t”.',
    ] },
    { id: 'first-2', ask: 'Which letter makes the first sound?', hear: true, tip: 'Say the word and stop after the first sound.', lines: [
      'hat|h|t|a',
      'leg|l|g|e',
      'web|w|b|e',
      'jam|j|m|a',
      'van|v|n|a',
    ], whys: [
      'Hat starts like hop. Both begin with “h”.',
      'Leg starts like lip. Both begin with “l”.',
      'Web starts like wet. Both begin with “w”.',
      'Jam starts like jug. Both begin with “j”.',
      'Van starts like vet. Both begin with “v”.',
    ] },
    { id: 'last-1', ask: 'Which letter makes the last sound?', hear: true, tip: 'Say the word. What does your mouth do at the end?', lines: [
      'cat|t|c|a',
      'pin|n|p|i',
      'bus|s|b|u',
      'mud|d|m|u',
      'rug|g|r|u',
    ], whys: [
      'Cat ends like hat. Both end with “t”.',
      'Pin ends like sun. Both end with “n”.',
      'Bus ends like gas. Both end with “s”.',
      'Mud ends like bed. Both end with “d”.',
      'Rug ends like leg. Both end with “g”.',
    ] },
    { id: 'last-2', ask: 'Which letter makes the last sound?', hear: true, tip: 'Say the word. What does your mouth do at the end?', lines: [
      'cup|p|c|u',
      'tub|b|t|u',
      'gum|m|g|u',
      'hen|n|h|e',
      'wet|t|w|e',
    ], whys: [
      'Cup ends like hop. Both end with “p”.',
      'Tub ends like web. Both end with “b”.',
      'Gum ends like ham. Both end with “m”.',
      'Hen ends like pan. Both end with “n”.',
      'Wet ends like cat. Both end with “t”.',
    ] },
    { id: 'middle-1', ask: 'Which letter makes the middle sound?', hear: true, tip: 'Hold on to the sound in the middle.', lines: [
      'sit|i|a|e',
      'log|o|u|a',
      'net|e|o|u',
      'cap|a|o|u',
      'bun|u|o|i',
    ], whys: [
      'Sit and pin have the same middle: “i”.',
      'Log and dog have the same middle: “o”.',
      'Net and bed have the same middle: “e”.',
      'Cap and hat have the same middle: “a”.',
      'Bun and sun have the same middle: “u”.',
    ] },
    { id: 'middle-2', ask: 'Which letter makes the middle sound?', hear: true, tip: 'Hold on to the sound in the middle.', lines: [
      'pig|i|a|o',
      'pot|o|a|u',
      'bag|a|u|i',
      'hum|u|o|e',
      'ten|e|o|u',
    ], whys: [
      'Pig and sit have the same middle: “i”.',
      'Pot and dog have the same middle: “o”.',
      'Bag and cat have the same middle: “a”.',
      'Hum and cup have the same middle: “u”.',
      'Ten and hen have the same middle: “e”.',
    ] },
    { id: 'whole-word', ask: 'Which word has these sounds?', hear: true, tip: 'Match the first sound, then the middle, then the last.', lines: [
      'bat|bat|bit|bad',
      'dog|dog|dig|dot',
      'lip|lip|lap|lit',
      'peg|peg|pen|pet',
      'nut|nut|net|nun',
    ], whys: [
      'Bat starts “b”, then “a”, and ends “t”.',
      'Dog starts “d”, then “o”, and ends “g”.',
      'Lip starts “l”, then “i”, and ends “p”.',
      'Peg starts “p”, then “e”, and ends “g”.',
      'Nut starts “n”, then “u”, and ends “t”.',
    ] },
    { id: 'starts-same', ask: 'Which word starts with the same sound?', hear: true, tip: 'Say the first sound you heard. Find its match.', lines: [
      'sock|sip|pop|kit',
      'milk|mad|lid|kid',
      'fish|fun|sun|hit',
      'bell|big|leg|dig',
      'tap|ten|pat|pen',
    ], whys: [
      'Sock and sip both start with “s”.',
      'Milk and mad both start with “m”.',
      'Fish and fun both start with “f”.',
      'Bell and big both start with “b”.',
      'Tap and ten both start with “t”.',
    ] },
  ],
};
