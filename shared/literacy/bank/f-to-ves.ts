import type { BankSkill, BankType } from './bank';

const END = { ask: 'Which ending fits?', sound: true } satisfies Partial<BankType>;

export const F_TO_VES: BankSkill = {
  id: 'f-to-ves',
  help: { title: 'Many words change “f” or “fe” to “ves”', steps: ['For more than one, leaf becomes leaves and knife becomes knives.', 'Some words just add “s”, like chiefs and cliffs.'] },
  types: [
    { id: 'fe', ...END, tip: 'The word for one ends in “fe”. What usually happens to it for more than one?', lines: [
      'One knife, two kni__.|ves|fs|fes',
      'A cat is said to have nine li__.|ves|fs|fes',
      'The farmers and their wi__ came to the dance.|ves|fs|fes',
      'Two midwi__ helped at the clinic.|ves|fs|fes',
      'The scouts packed their pocket kni__.|ves|fs|fes',
    ], why: 'The word for one ends in “fe”, and for more than one the f sound turns into a v sound.', also: { title: 'Or try this', steps: ['The f sound turns into a buzzing v sound, as in half and halves.'] } },
    { id: 'lf', ...END, tip: 'The word for one ends in “lf”. Say the word for more than one and listen.', lines: [
      'Cut the orange into two hal__.|ves|fs|fes',
      'The cows are feeding their cal__.|ves|fs|fes',
      'Santa’s el__ wrapped the gifts.|ves|fs|fes',
      'Put the books back on the shel__.|ves|fs|fes',
      'We heard the wol__ howl in the film.|ves|fs|fes',
      'The kids made the lunch all by themsel__.|ves|fs|fes',
    ], why: 'You hear a v sound for more than one, so the “f” changes to “ves”.', also: { title: 'Or try this', steps: ['A leaf makes leaves and a knife makes knives. It is the same swap.'] } },
    { id: 'vowel', ...END, tip: 'Say more than one of them out loud. Do you hear an f or a v?', lines: [
      'One leaf, lots of lea__.|ves|fs|fes',
      'The baker took six loa__ from the oven.|ves|fs|fes',
      'In the story, two thie__ ran from the castle.|ves|fs|fes',
      'The farmer tied the wheat into shea__.|ves|fs|fes',
      'Autumn lea__ crunch under my feet.|ves|fs|fes',
    ], why: 'You hear a v sound for more than one, so the “f” changes to “ves”.', also: { title: 'Or try this', steps: ['Half and halves, calf and calves: the sound changes, so the letters change.'] } },
    { id: 'keep', ...END, tip: 'Not every word changes. Say each one and listen for the f sound.', lines: [
      'One chief, two chie__.|fs|ves|fes',
      'Two che__ cooked our dinner.|fs|ves|fes',
      'Seabirds nest on the clif__.|fs|ves|fes',
      'We snorkelled over the coral ree__.|fs|ves|fes',
      'People have many different belie__.|fs|ves|fes',
      'Roll up the cuf__ on your shirt.|fs|ves|fes',
    ], why: 'You still hear an f sound for more than one, so the word just adds “s”.', also: { title: 'Or try this', steps: ['Roofs, puffs and sniffs keep their “f” too.'] } },
    { id: 'just-one', ask: 'Which ending fits?', sound: true, tip: 'Say the word for one. A long “i” sound, as in five, often needs a quiet “e” after the “f”.', lines: [
      'Lots of knives, but just one kni__.|fe|f|ve',
      'Lots of wolves, but just one wol__.|f|fe|ve',
      'Lots of shelves, but just one shel__.|f|fe|ve',
      'Lots of wives, but just one wi__.|fe|f|ve',
      'Lots of loaves, but just one loa__.|f|fe|ve',
      'Lots of elves, but just one el__.|f|fe|ve',
    ], whys: [
      'One of them is a knife. The long “i” sound has a quiet “e” at the end.',
      'One of them is a wolf, which ends in just “f”.',
      'One of them is a shelf, which ends in just “f”.',
      'One of them is a wife. The long “i” sound has a quiet “e” at the end.',
      'One of them is a loaf. The “oa” already makes the long sound, so no “e”.',
      'One of them is an elf, which ends in just “f”.',
    ], also: { title: 'Or try this', steps: ['Half goes to halves and life goes to lives.', 'Work backwards from the word for many.'] } },
    { id: 'count', ask: 'Which word fits?', tip: 'Check how many there are, then think about how that word changes.', lines: [
      'The baker made six __.|loaves|loaf|loaf’s',
      'Two __ played in the snow.|wolves|wolf|wolf’s',
      'Both __ of the apple are juicy.|halves|half|half’s',
      'The three __ sat on a toadstool.|elves|elf|elf’s',
      'Dad put up four new __.|shelves|shelf|shelf’s',
      'Rake up all those __.|leaves|leaf|leaf’s',
    ], whys: [
      '“Six” means more than one, so the “f” in “loaf” changes to “ves”.',
      '“Two” means more than one, so the “f” in “wolf” changes to “ves”.',
      '“Both” means two, so the “f” in “half” changes to “ves”.',
      '“Three” means more than one, so the “f” in “elf” changes to “ves”.',
      '“Four” means more than one, so the “f” in “shelf” changes to “ves”.',
      '“All those” means lots of them, so the “f” in “leaf” changes to “ves”.',
    ], also: { title: 'Or try this', steps: ['It is the same swap as calf to calves and thief to thieves.'] } },
    { id: 'which-ves', ask: '', tip: 'Say more than one of each. Listen for the word that gets a v sound.', lines: [
      'Which word changes f to ves for more than one?|loaf|chef|cliff',
      'Which word changes f to ves for more than one?|shelf|chief|puff',
      'Which word changes f to ves for more than one?|wolf|reef|cuff',
      'Which word changes f to ves for more than one?|calf|belief|sniff',
      'Which word changes f to ves for more than one?|leaf|gulf|muff',
    ], whys: [
      'One loaf, two loaves. The others just add “s”.',
      'One shelf, two shelves. The others just add “s”.',
      'One wolf, two wolves. The others just add “s”.',
      'One calf, two calves. The others just add “s”.',
      'One leaf, two leaves. The others just add “s”.',
    ], also: { title: 'Or try this', steps: ['Half, life and thief all swap to a v sound.'] } },
    { id: 'which-s', ask: '', tip: 'Say more than one of each. Listen for the word that keeps its f sound.', lines: [
      'Which word just adds s for more than one?|chief|leaf|wolf',
      'Which word just adds s for more than one?|chef|loaf|half',
      'Which word just adds s for more than one?|cliff|shelf|knife',
      'Which word just adds s for more than one?|reef|calf|wife',
      'Which word just adds s for more than one?|belief|thief|elf',
    ], whys: [
      'We say “chiefs” with an f sound. The others change to “ves”.',
      'We say “chefs” with an f sound. The others change to “ves”.',
      'We say “cliffs” with an f sound. The others change to “ves”.',
      'We say “reefs” with an f sound. The others change to “ves”.',
      'We say “beliefs” with an f sound. The others change to “ves”.',
    ], also: { title: 'Or try this', steps: ['Roofs, puffs and gulfs all keep the “f”.'] } },
  ],
};
