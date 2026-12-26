import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: who, which and that */
export const WHO_WHICH_THAT: BankSkill = {
  id: 'who-which-that',
  help: { title: 'Words that describe a noun', steps: ['Use who for people, and which or that for things.', 'whose shows that something belongs.'] },
  types: [
    { id: 'find-words', ask: '', tip: 'Look for the group that starts with who, which or that.', lines: [
      '“The boy who won is my cousin.” Which words tell you which boy?|who won|is my cousin|my cousin',
      '“The dog that barks lives next door.” Which words tell you which dog?|that barks|lives next door|next door',
      '“The girl who sings is Aroha.” Which words tell you which girl?|who sings|is Aroha|The girl',
      '“The shop that sells kites is shut.” Which words tell you which shop?|that sells kites|is shut|The shop',
      '“The man who drives our bus can juggle.” Which words tell you which man?|who drives our bus|can juggle|our bus',
    ] },
    { id: 'whose', ask: 'Which word fits?', tip: 'Look at the word after the gap. Does it belong to someone?', lines: [
      'The girl __ bike broke had to walk.|whose|who|which',
      'I know a boy __ dad flies planes.|whose|who|which',
      'Ben, __ boots were wet, stayed outside.|whose|who|which',
      'The bird __ nest fell is safe now.|whose|who|which',
      'She thanked the man __ dog found her hat.|whose|who|which',
    ] },
    { id: 'people', ask: 'Which word fits?', tip: 'Is the word before the gap a person or a thing?', lines: [
      'The woman __ lives next door grows kūmara.|who|which|whose',
      'I have an uncle __ can whistle loudly.|who|which|whose',
      'The child __ found the key was Mei.|who|which|whose',
      'We cheered for the runner __ came last.|who|which|whose',
      'Koro, __ loves fishing, got up early.|who|which|whose',
    ] },
    { id: 'things', ask: 'Which word fits?', tip: 'The word before the gap is a thing, not a person.', lines: [
      'The kite __ flew highest was red.|which|who|whose',
      'We read a story __ made us laugh.|that|who|whose',
      'Hana found a shell __ was pink inside.|which|who|whose',
      'The bus __ goes to town is late.|that|who|whose',
      'Our tent, __ is very old, still works.|which|who|whose',
    ] },
    { id: 'place-time', ask: 'Which word fits?', tip: 'Does the gap point to a place or a time?', lines: [
      'This is the pool __ I learned to swim.|where|which|who',
      'That is the park __ we fly kites.|where|which|who',
      'Ana showed me the shed __ the hens sleep.|where|which|whose',
      'Winter is the season __ we light the fire.|when|who|whose',
      'I still recall the day __ our puppy came home.|when|who|whose',
    ] },
    { id: 'describes', ask: '', tip: 'Ask what the describing words are giving more detail about.', lines: [
      '“The cup that has a chip is mine.” What does “that has a chip” describe?|the cup|the chip|me',
      '“Tama fed the lamb that was crying.” What does “that was crying” describe?|the lamb|Tama|the food',
      '“The lady who has a parrot waved to Leo.” What does “who has a parrot” describe?|the lady|the parrot|Leo',
      '“Priya sat on a log which was covered in moss.” What does “which was covered in moss” describe?|the log|Priya|the moss',
      '“The boy whose kite tore asked Mum for tape.” What does “whose kite tore” describe?|the boy|the tape|Mum',
    ] },
    { id: 'finish', ask: 'Which words finish the sentence?', tip: 'The ending should describe the noun and join on smoothly.', lines: [
      'I know a man __.|who keeps bees|which keeps bees|he keeps bees',
      'We have a hen __.|that lays blue eggs|who it lays eggs|it lays blue eggs',
      'Mia has a friend __.|who can juggle|which can juggle|she can juggle',
      'That is the girl __.|whose dad bakes|who dad bakes|which dad bakes',
      'Dad fixed the gate __.|that was broken|who was broken|it was broken',
    ] },
    { id: 'join', ask: '', tip: 'The joined sentence should be one smooth sentence, not two stuck together.', lines: [
      '“I have a cat. It naps.” Which joins them well?|I have a cat that naps.|I have a cat, it naps.|I have a cat whose naps.',
      '“Ben has a dad. He bakes.” Which joins them well?|Ben has a dad who bakes.|Ben has a dad which bakes.|Ben has a dad he bakes.',
      '“We saw a whale. It sang.” Which joins them well?|We saw a whale that sang.|We saw a whale, it sang.|We saw a whale who’s sang.',
      '“I met a girl. Her dog swims.” Which joins them well?|I met a girl whose dog swims.|I met a girl who dog swims.|I met a girl, her dog swims.',
      '“Here is a map. It is old.” Which joins them well?|Here is a map that is old.|Here is a map who is old.|Here is a map, it is old.',
    ] },
  ],
};
