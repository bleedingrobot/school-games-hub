import type { BankSkill } from '../bank';

/** RS.6M.WRD.DEC.P1: Three-letter words */
export const CVC: BankSkill = {
  id: 'cvc',
  help: { title: 'Sound it out', steps: ['Say each sound, left to right.', 'Push the sounds together.', 'Say the word.'] },
  types: [
    { id: 'short-a', ask: 'Which picture is it?', silent: true, tip: 'The middle letter says a, like in “apple”.', lines: [
      'cat|[a cat]|[a hat]|[a bat]',
      'van|[a van]|[a pan]|[a fan]',
      'bag|[a bag]|[a bat]|[a rat]',
      'map|[a map]|[a cap]|[a tap]',
      'ham|[a ham]|[a pan]|[a hat]',
    ] },
    { id: 'short-e', ask: 'Which picture is it?', silent: true, tip: 'The middle letter says e, like in “egg”.', lines: [
      'hen|[a hen]|[a pen]|[a peg]',
      'bed|[a bed]|[a web]|[a leg]',
      'net|[a net]|[a jet]|[a hen]',
      'leg|[a leg]|[a log]|[a lid]',
      'peg|[a peg]|[a pen]|[a pig]',
    ] },
    { id: 'short-i', ask: 'Which picture is it?', silent: true, tip: 'The middle letter says i, like in “insect”.', lines: [
      'pig|[a pig]|[a pin]|[a wig]',
      'bin|[a bin]|[a bib]|[a tin]',
      'lid|[a lid]|[a leg]|[a log]',
      'zip|[a zip]|[a pip]|[a pin]',
      'wig|[a wig]|[a pig]|[a web]',
    ] },
    { id: 'short-o', ask: 'Which picture is it?', silent: true, tip: 'The middle letter says o, like in “orange”.', lines: [
      'dog|[a dog]|[a dot]|[a log]',
      'fox|[a fox]|[a box]|[a fan]',
      'pot|[a pot]|[a pan]|[a pin]',
      'mop|[a mop]|[a map]|[a top]',
      'log|[a log]|[a leg]|[a dog]',
    ] },
    { id: 'short-u', ask: 'Which picture is it?', silent: true, tip: 'The middle letter says u, like in “up”.', lines: [
      'bus|[a bus]|[a bun]|[a bug]',
      'cup|[a cup]|[a cub]|[a cap]',
      'sun|[the sun]|[a bun]|[a fan]',
      'jug|[a jug]|[a bug]|[a jet]',
      'hut|[a hut]|[a hat]|[a nut]',
    ] },
    { id: 'first', ask: 'Which picture is it?', silent: true, tip: 'Look hard at the first letter.', lines: [
      'rat|[a rat]|[a cat]|[a bat]',
      'bug|[a bug]|[a rug]|[a jug]',
      'box|[a box]|[a fox]|[a dot]',
      'pen|[a pen]|[a hen]|[a net]',
      'bin|[a bin]|[a pin]|[a tin]',
    ] },
    { id: 'last', ask: 'Which picture is it?', silent: true, tip: 'Look hard at the last letter.', lines: [
      'pin|[a pin]|[a pig]|[a pip]',
      'cub|[a cub]|[a cup]|[a cat]',
      'bat|[a bat]|[a bag]|[a van]',
      'bib|[a bib]|[a bin]|[a pig]',
      'tub|[a tub]|[a tap]|[a top]',
    ] },
    { id: 'middle', ask: 'Which picture is it?', silent: true, tip: 'Look hard at the middle letter.', lines: [
      'pan|[a pan]|[a pin]|[a pen]',
      'cap|[a cap]|[a cup]|[a cub]',
      'nut|[a nut]|[a net]|[a bat]',
      'tin|[a tin]|[a top]|[a tap]',
      'cot|[a cot]|[a cat]|[a cup]',
    ] },
  ],
};
