import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell ee, ea, oa and ow */
export const SPELL_EE_OA: BankSkill = {
  id: 'spell-ee-oa',
  help: { title: 'Two letters for one long sound', steps: ['Long e is often ee or ea.', 'Long o is often oa in the middle.', 'Long o is often ow at the end.'] },
  types: [
    { id: 'oa', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long o sound is in the middle of the word. Think of goat.', lines: [
      'The b__t bobbed on the sea.|oa|ow|o',
      'The frog and the t__d sat still.|oa|ow|o',
      'Put on your warm c__t.|oa|ow|o',
      'The car drove along the r__d.|oa|ow|o',
      'Wash your hands with s__p.|oa|ow|o',
    ] },
    { id: 'ea', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Long e in these words uses two different letters together. Think of read.', lines: [
      'We swam at the b__ch.|ea|ee|e',
      'I like a cup of t__.|ea|e|ey',
      'Please do not scr__m.|ea|ee|e',
      'Mum gave me a p__ch to eat.|ea|e|ie',
      'We had ice cr__m for a treat.|ea|e|ie',
    ] },
    { id: 'ee', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long e sound here is made by a letter used twice. Think of tree.', lines: [
      'The b__ buzzed by the flowers.|ee|e|ey',
      'Look at your f__t.|ee|ie|e',
      'A big gr__n frog jumped.|ee|ea|e',
      'The baby is as__p.|lee|le|ley',
      'We planted a s__d in a pot.|ee|ea|e',
    ] },
    { id: 'ow', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long o sound is at the end, or near it. Think of snow.', lines: [
      'The wind will bl__ hard.|ow|oa|o',
      'The farmer has a red and yell__ truck.|ow|oa|o',
      'Plants gr__ in the sun.|ow|oa|o',
      'Look out the wind__.|ow|oa|o',
      'We rowed the boat very sl__ly.|ow|oa|o',
    ] },
    { id: 'fits', ask: 'Which word fits?', sound: true, tip: 'Some of these sound the same. Think about what the word means.', lines: [
      'I can __ a ship far away.|see|sea|she',
      'We will __ fish for tea.|eat|at|oat',
      'There are seven days in a __.|week|weak|wick',
      'We ride our bikes on the __.|road|rode|rod',
      'We went for a swim in the __.|sea|see|she',
    ] },
    { id: 'same-sound', ask: '', quiet: true, tip: 'Say each word. Listen for the long sound in the middle or at the end.', lines: [
      'Which word has the same long sound as “boat”?|snow|shop|foot',
      'Which word has the same long sound as “tree”?|leaf|left|tray',
      'Which word has the same long sound as “slow”?|goat|got|out',
      'Which word has the same long sound as “bean”?|sheep|shed|chain',
      'Which word has the same long sound as “toast”?|grow|frog|boot',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Think of the long sound, then the letters that make it.', lines: [
      'It is white and cold and falls from the sky.|snow|snail|sew',
      'It is a farm animal with a woolly coat.|sheep|ship|shop',
      'It grows on a tree and is green.|leaf|loaf|life',
      'You wash with it and it makes bubbles.|soap|soup|sap',
      'You can slice this to make toast.|loaf|leaf|load',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “meat”?|seat|set|sit',
      'Which word rhymes with “goat”?|float|flat|got',
      'Which word rhymes with “seed”?|need|nod|side',
      'Which word rhymes with “crow”?|throw|cow|crew',
      'Which word rhymes with “road”?|toad|rod|rude',
    ] },
  ],
};
