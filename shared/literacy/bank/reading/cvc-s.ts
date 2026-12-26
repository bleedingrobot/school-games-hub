import type { BankSkill } from '../bank';

/** RS.6M.WRD.DEC.P2: One or more than one */
export const CVC_S: BankSkill = {
  id: 'cvc-s',
  help: { title: 'Look at the end', steps: ['Read the word.', 'Is there an s on the end?', 'An s can mean more than one.'] },
  types: [
    { id: 'with-s', ask: 'Which picture is it?', silent: true, tip: 'Is there an s on the end?', lines: [
      'cups|[two cups]|[a cup]|[two caps]',
      'pigs|[two pigs]|[a pig]|[two pins]',
      'hats|[two hats]|[a hat]|[two bats]',
      'bugs|[two bugs]|[a bug]|[two rugs]',
      'pens|[two pens]|[a pen]|[two hens]',
    ] },
    { id: 'no-s', ask: 'Which picture is it?', silent: true, tip: 'Is there an s on the end?', lines: [
      'log|[a log]|[two logs]|[a dog]',
      'peg|[a peg]|[two pegs]|[a pen]',
      'bag|[a bag]|[two bags]|[a bat]',
      'bin|[a bin]|[two bins]|[a tin]',
      'jug|[a jug]|[two jugs]|[a bug]',
    ] },
    { id: 'my', ask: 'Which picture is it?', silent: true, tip: 'Look at the last word. Is there an s on the end?', lines: [
      'my buns|[two buns]|[a bun]|[two nuts]',
      'my caps|[two caps]|[a cap]|[two cups]',
      'my bibs|[two bibs]|[a bib]|[two bins]',
      'my pans|[two pans]|[a pan]|[two fans]',
      'my maps|[two maps]|[a map]|[two mops]',
    ] },
    { id: 'the', ask: 'Which picture is it?', silent: true, tip: 'Look at the last word. Is there an s on the end?', lines: [
      'the hen|[a hen]|[two hens]|[a pen]',
      'the cats|[two cats]|[a cat]|[two rats]',
      'the van|[a van]|[two vans]|[a fan]',
      'the nuts|[two nuts]|[a nut]|[two nets]',
      'the dog|[a dog]|[two dogs]|[a dot]',
    ] },
    { id: 'i-see', ask: 'Which picture is it?', silent: true, tip: 'Read to the end. Is there an s on the last word?', lines: [
      'I see hens.|[two hens]|[a hen]|[two pens]',
      'I see a cub.|[a cub]|[two cubs]|[a cup]',
      'I see rats.|[two rats]|[a rat]|[two bats]',
      'I see a tap.|[a tap]|[two taps]|[a map]',
      'I see lids.|[two lids]|[a lid]|[two legs]',
    ] },
    { id: 'match-two', ask: 'Which word goes with the picture?', silent: true, tip: 'How many are there? More than one needs an s.', lines: [
      '[two cats]|cats|cat|caps',
      '[two dogs]|dogs|dog|dots',
      '[two bags]|bags|bag|bugs',
      '[two nets]|nets|net|nuts',
      '[two pots]|pots|pot|pets',
    ] },
    { id: 'match-one', ask: 'Which word goes with the picture?', silent: true, tip: 'How many are there? Just one has no s.', lines: [
      '[a bed]|bed|beds|bad',
      '[a fan]|fan|fans|fin',
      '[a hut]|hut|huts|hat',
      '[a jet]|jet|jets|jug',
      '[a mop]|mop|mops|map',
    ] },
    { id: 'match-mix', ask: 'Which word goes with the picture?', silent: true, tip: 'Count first. Then look for the s.', lines: [
      '[two pins]|pins|pin|pans',
      '[a pig]|pig|pigs|peg',
      '[two logs]|logs|log|legs',
      '[a rug]|rug|rugs|rag',
      '[two tins]|tins|tin|tens',
    ] },
  ],
};
