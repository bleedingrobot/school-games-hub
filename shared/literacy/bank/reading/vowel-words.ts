import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P1: Words with long vowels and r */
export const VOWEL_WORDS: BankSkill = {
  id: 'vowel-words',
  help: { title: 'Look at the vowel team', steps: ['Two letters can make one sound, such as oa, ai, oy or ar.', 'Say the sound, then blend the word.', 'Does it make sense in the sentence?'] },
  types: [
    { id: 'long-a', ask: 'Which word fits?', quiet: true, tip: 'ai, ay and a_e can all say the long a sound.', lines: [
      'The __ fell and we got wet.|rain|ran|run',
      'We made a big __ for Dad.|cake|cap|cat',
      'We went to town on the __.|train|trap|trot',
      'Can I __ a game with you?|play|plan|plop',
      'The __ came out of its shell.|snail|snap|sail',
    ] },
    { id: 'long-e', ask: 'Which word fits?', quiet: true, tip: 'ee, ea and ie can all say the long e sound.', lines: [
      'The __ is full of leaves.|tree|try|trap',
      'I had a __ of the cake.|piece|pies|pick',
      'We swam in the __.|sea|set|say',
      'I brush my __ at night.|teeth|tenth|tell',
      'The __ gave us wool.|sheep|ship|shop',
    ] },
    { id: 'long-i', ask: 'Which word fits?', quiet: true, tip: 'igh, y, ie and i_e can all say the long i sound.', lines: [
      'Turn on the __. It is dark.|light|lit|list',
      'The bird can __ up high.|fly|flat|flea',
      'I like apple __.|pie|pea|pin',
      'I ride my __ to school.|bike|bake|bit',
      'The stars come out at __.|night|net|nit',
    ] },
    { id: 'long-o', ask: 'Which word fits?', quiet: true, tip: 'oa, ow, oe and o_e can all say the long o sound.', lines: [
      'I put on my __ because it was cold.|coat|cot|cut',
      'The __ is white and cold.|snow|sun|snap',
      'The __ sailed on the lake.|boat|boot|bat',
      'I stubbed my __ on the step.|toe|toy|tie',
      'We dug a deep __.|hole|hill|hall',
    ] },
    { id: 'oo-ue', ask: 'Which word fits?', quiet: true, tip: 'oo, ew, ue and u_e can all say the long oo sound.', lines: [
      'The __ is out tonight, big and round.|moon|man|main',
      'Stick it down with __.|glue|glow|glad',
      'The wind __ my hat off.|blew|blow|black',
      'We ate it with a __.|spoon|spin|span',
      'I like that __. Play it again!|tune|ten|tin',
    ] },
    { id: 'oy-ow', ask: 'Which word fits?', quiet: true, tip: 'oy and oi say one sound. ow and ou can say another.', lines: [
      'The __ kicked the ball.|boy|bay|buy',
      'I heard a loud __.|noise|nose|nice',
      'The __ gave us milk.|cow|coy|key',
      'We live in a big __.|house|horse|hose',
      'The baby has a new __.|toy|tie|toe',
    ] },
    { id: 'r-vowels', ask: 'Which word fits?', quiet: true, tip: 'When r comes after a vowel, it changes the sound.', lines: [
      'We went to town in the __.|car|cur|core',
      'The __ sat in its nest.|bird|bard|board',
      'I put on a clean __.|shirt|short|shark',
      'We ate __ from the cob.|corn|car|cone',
      'The __ gave us eggs to take home.|farmer|former|firmer',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'Read each word with care.', lines: [
      'Which one can you eat?|toast|toad|coast',
      'Which one is an animal?|goat|gate|coat',
      'Which one is part of your body?|arm|farm|aim',
      'Which one can you wear?|skirt|shark|skip',
      'Which one is a colour?|brown|brain|broom',
    ] },
  ],
};
