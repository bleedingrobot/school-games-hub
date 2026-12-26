import type { BankSkill } from '../bank';

/** RS.6M.WRD.DEC.P1: Three-letter words */
export const CVC: BankSkill = {
  id: 'cvc',
  help: { title: 'Sound it out', steps: ['Say all three sounds, left to right.', 'Push them together to make the word.', 'Check the first and last letters too.'] },
  types: [
    { id: 'short-a', ask: 'Which picture is it?', silent: true, tip: 'The middle “a” sounds like it does in apple.', lines: [
      'cat|[a cat]|[a hat]|[a bat]',
      'van|[a van]|[a pan]|[a fan]',
      'bag|[a bag]|[a bat]|[a rat]',
      'map|[a map]|[a cap]|[a tap]',
      'jam|[jam]|[a pan]|[a hat]',
    ], whys: [
      'Cat starts with “c” and ends with “t”.',
      'Van starts with “v” and ends with “n”.',
      'Bag starts with “b” and ends with “g”.',
      'Map starts with “m” and ends with “p”.',
      'Jam starts with “j” and ends with “m”.',
    ] },
    { id: 'short-e', ask: 'Which picture is it?', silent: true, tip: 'The middle “e” sounds like it does in egg.', lines: [
      'hen|[a hen]|[a pen]|[a peg]',
      'bed|[a bed]|[a web]|[a leg]',
      'net|[a net]|[a jet]|[a hen]',
      'leg|[a leg]|[a log]|[a lid]',
      'peg|[a peg]|[a pen]|[a pig]',
    ], whys: [
      'Hen starts with “h” and ends with “n”.',
      'Bed starts with “b” and ends with “d”.',
      'Net starts with “n” and ends with “t”.',
      'Leg has “e” in the middle, not “o”.',
      'Peg starts with “p” and ends with “g”.',
    ] },
    { id: 'short-i', ask: 'Which picture is it?', silent: true, tip: 'The middle “i” sounds like it does in insect.', lines: [
      'pig|[a pig]|[a pin]|[a wig]',
      'bin|[a bin]|[a bib]|[a tin]',
      'lid|[a lid]|[a leg]|[a log]',
      'zip|[a zip]|[a lid]|[a pin]',
      'wig|[a wig]|[a pig]|[a web]',
    ], whys: [
      'Pig starts with “p” and ends with “g”.',
      'Bin starts with “b” and ends with “n”.',
      'Lid has “i” in the middle and ends “d”.',
      'Zip starts with “z” and ends with “p”.',
      'Wig starts with “w” and ends with “g”.',
    ] },
    { id: 'short-o', ask: 'Which picture is it?', silent: true, tip: 'The middle “o” sounds like it does in orange.', lines: [
      'dog|[a dog]|[a dot]|[a log]',
      'fox|[a fox]|[a box]|[a fan]',
      'pot|[a pot]|[a pan]|[a pin]',
      'mop|[a mop]|[a map]|[a top]',
      'log|[a log]|[a leg]|[a dog]',
    ], whys: [
      'Dog starts with “d” and ends with “g”.',
      'Fox starts with “f” and ends with “x”.',
      'Pot has “o” in the middle and ends “t”.',
      'Mop starts with “m” and has “o” inside.',
      'Log starts with “l” and has “o” inside.',
    ] },
    { id: 'short-u', ask: 'Which picture is it?', silent: true, tip: 'The middle “u” sounds like it does in up.', lines: [
      'bus|[a bus]|[a bun]|[a bug]',
      'cup|[a cup]|[a cub]|[a cap]',
      'sun|[the sun]|[a bun]|[a fan]',
      'jug|[a jug]|[a bug]|[a jet]',
      'hut|[a hut]|[a hat]|[a nut]',
    ], whys: [
      'Bus ends with “s”. Bun ends with “n”.',
      'Cup has “u” inside and ends with “p”.',
      'Sun starts with “s” and ends with “n”.',
      'Jug has “u” inside and starts with “j”.',
      'Hut has “u” inside and starts with “h”.',
    ] },
    { id: 'first', ask: 'Which picture is it?', silent: true, tip: 'Look hard at the first letter.', lines: [
      'rat|[a rat]|[a cat]|[a bat]',
      'bug|[a bug]|[a rug]|[a jug]',
      'box|[a box]|[a fox]|[a dot]',
      'pen|[a pen]|[a hen]|[a net]',
      'bin|[a bin]|[a pin]|[a tin]',
    ], whys: [
      'Rat starts with “r”.',
      'Bug starts with “b”.',
      'Box starts with “b”.',
      'Pen starts with “p”.',
      'Bin starts with “b”.',
    ] },
    { id: 'last', ask: 'Which picture is it?', silent: true, tip: 'Look at the last letter. Check the first too.', lines: [
      'pin|[a pin]|[a pig]|[a bin]',
      'cub|[a cub]|[a cup]|[a cat]',
      'bat|[a bat]|[a bag]|[a van]',
      'bib|[a bib]|[a bin]|[a pig]',
      'tub|[a tub]|[a tap]|[a top]',
    ], whys: [
      'Pin starts with “p” and ends with “n”.',
      'Cub ends with “b”. Cup ends with “p”.',
      'Bat ends with “t”. Bag ends with “g”.',
      'Bib ends with “b”. Bin ends with “n”.',
      'Tub ends with “b”. Tap ends with “p”.',
    ] },
    { id: 'middle', ask: 'Which picture is it?', silent: true, tip: 'Look hard at the middle letter.', lines: [
      'pan|[a pan]|[a pin]|[a pen]',
      'cap|[a cap]|[a cup]|[a cub]',
      'nut|[a nut]|[a net]|[a bat]',
      'tin|[a tin]|[a top]|[a tap]',
      'cot|[a cot]|[a cat]|[a cup]',
    ], whys: [
      'Pan has “a” in the middle.',
      'Cap has “a” in the middle.',
      'Nut has “u” in the middle.',
      'Tin has “i” in the middle.',
      'Cot has “o” in the middle.',
    ] },
  ],
};
