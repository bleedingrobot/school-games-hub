import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: who, which and that */
export const WHO_WHICH_THAT: BankSkill = {
  id: 'who-which-that',
  help: { title: 'Words that describe a noun', steps: ['Use who for people, and which or that for things.', 'The word whose shows that something belongs.', 'Use where for a place and when for a time.'] },
  types: [
    { id: 'find-words', ask: '', tip: 'Look for the group that starts with who, which or that.', lines: [
      '“The boy who won is my cousin.” Which words tell you which boy?|who won|is my cousin|my cousin',
      '“The dog that barks lives next door.” Which words tell you which dog?|that barks|lives next door|next door',
      '“The girl who sings is Aroha.” Which words tell you which girl?|who sings|is Aroha|The girl',
      '“The shop that sells kites is shut.” Which words tell you which shop?|that sells kites|is shut|The shop',
      '“The man who drives our bus can juggle.” Which words tell you which man?|who drives our bus|can juggle|our bus',
    ], whys: [
      '“who won” picks out which boy is the cousin.',
      '“that barks” tells you which dog lives next door.',
      '“who sings” tells you which girl is Aroha.',
      '“that sells kites” tells you which shop is shut.',
      '“who drives our bus” tells you which man can juggle.',
    ] },
    { id: 'whose', ask: 'Which word fits?', tip: 'Look at the word after the gap. Does it belong to someone?', lines: [
      'The girl __ bike broke had to walk.|whose|who|which',
      'I know a boy __ dad flies planes.|whose|who|which',
      'Ben, __ boots were wet, stayed outside.|whose|who|which',
      'The bird __ nest fell is safe now.|whose|who|which',
      'She thanked the man __ dog found her hat.|whose|who|which',
    ], whys: [
      'The bike belongs to the girl, and “whose” shows belonging.',
      'The dad belongs with the boy, so we need “whose”.',
      'The boots are Ben’s, and “whose” shows belonging.',
      'The nest belongs to the bird. “whose” works for animals too.',
      'The dog belongs to the man, so we need “whose”.',
    ] },
    { id: 'people', ask: 'Which word fits?', tip: 'Is the word before the gap a person or a thing?', lines: [
      'The woman __ lives next door grows kūmara.|who|which|whose',
      'I have an uncle __ can whistle loudly.|who|which|whose',
      'The child __ found the key was Mei.|who|which|whose',
      'We cheered for the runner __ came last.|who|which|whose',
      'Koro, __ loves fishing, got up early.|who|which|whose',
    ], why: 'It adds something a person does or did, so we use “who”.' },
    { id: 'things', ask: 'Which word fits?', tip: 'The word before the gap is a thing, not a person.', lines: [
      'The kite __ flew highest was red.|which|who|whose',
      'We read a story __ made us laugh.|that|who|whose',
      'Hana found a shell __ was pink inside.|which|who|whose',
      'The bus __ goes to town is late.|that|who|whose',
      'Our tent, __ is very old, still works.|which|who|whose',
    ], whys: [
      'It tells about a thing, not a person, so we use “which” or “that”.',
      'It tells about a thing, not a person, so we use “which” or “that”.',
      'It tells about a thing, not a person, so we use “which” or “that”.',
      'It tells about a thing, not a person, so we use “which” or “that”.',
      'It tells about a thing and follows a comma, so “which” is the word.',
    ] },
    { id: 'place-time', ask: 'Which word fits?', tip: 'Is it about a place or a time? Think which question word asks about that.', lines: [
      'This is the pool __ I learned to swim.|where|which|who',
      'That is the park __ we fly kites.|where|which|who',
      'Ana showed me the shed __ the hens sleep.|where|which|whose',
      'Winter is the season __ we light the fire.|when|who|whose',
      'I still recall the day __ our puppy came home.|when|who|whose',
    ], whys: [
      'A pool is a place, and “where” is the word for places.',
      'A park is a place where something happens, so use “where”.',
      'A shed is a place, and the hens sleep there.',
      'A season is a time, so “when” fits.',
      'A day is a time, so “when” fits.',
    ] },
    { id: 'describes', ask: '', tip: 'Look at the noun just before who, which, that or whose. The words usually tell about it.', lines: [
      '“The cup that has a chip is mine.” What does “that has a chip” describe?|the cup|the chip|me',
      '“Tama fed the lamb that was crying.” What does “that was crying” describe?|the lamb|Tama|the food',
      '“The lady who has a parrot waved to Leo.” What does “who has a parrot” describe?|the lady|the parrot|Leo',
      '“Priya sat on a log which was covered in moss.” What does “which was covered in moss” describe?|the log|Priya|the moss',
      '“The boy whose kite tore asked Mum for tape.” What does “whose kite tore” describe?|the boy|the tape|Mum',
    ], whys: [
      '“that has a chip” comes right after cup and tells which cup.',
      '“that was crying” comes right after lamb and tells which lamb.',
      '“who has a parrot” comes right after lady and tells which lady.',
      '“which was covered in moss” comes right after log.',
      '“whose kite tore” comes right after boy. It was the boy’s kite.',
    ] },
    { id: 'finish', ask: 'Which words finish the sentence?', tip: 'You need a joining word, not he, she or it. Is it for a person, a thing or an owner?', lines: [
      'I know a man __.|who keeps bees|which keeps bees|he keeps bees',
      'We have a hen __.|that lays blue eggs|who it lays eggs|it lays blue eggs',
      'Mia has a friend __.|who can juggle|which can juggle|she can juggle',
      'That is the girl __.|whose dad bakes|who dad bakes|which dad bakes',
      'Dad fixed the gate __.|that was broken|who was broken|it was broken',
    ], whys: [
      'A man is a person, so “who” joins on the extra words.',
      'A hen is not a person, and “that” joins without adding “it”.',
      'A friend is a person, so we use “who”, not “which”.',
      'The dad belongs to the girl, so we use “whose”.',
      'A gate is a thing, and “that” joins on what was wrong with it.',
    ] },
    { id: 'join', ask: '', tip: 'Find the right joining word for a person, thing or owner. A comma alone is not enough.', lines: [
      '“I have a cat. It naps.” Which joins them well?|I have a cat that naps.|I have a cat, it naps.|I have a cat whose naps.',
      '“Ben has a dad. He bakes.” Which joins them well?|Ben has a dad who bakes.|Ben has a dad which bakes.|Ben has a dad he bakes.',
      '“We saw a whale. It sang.” Which joins them well?|We saw a whale that sang.|We saw a whale, it sang.|We saw a whale who’s sang.',
      '“I met a girl. Her dog swims.” Which joins them well?|I met a girl whose dog swims.|I met a girl who dog swims.|I met a girl, her dog swims.',
      '“Here is a map. It is old.” Which joins them well?|Here is a map that is old.|Here is a map who is old.|Here is a map, it is old.',
    ], whys: [
      '“that” joins the cat to its napping in one smooth sentence.',
      'A dad is a person, so “who” joins it, with no extra “he”.',
      '“that” stands for the whale and joins the two ideas.',
      'The dog belongs to the girl, so “whose” joins them.',
      'A map is a thing, so “that” joins it, not “who”.',
    ] },
  ],
};
