import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P1: Words with long vowels and r */
export const VOWEL_WORDS: BankSkill = {
  id: 'vowel-words',
  help: { title: 'Look at the vowel team', steps: ['Two letters can make one sound, like “oa”.', 'Say the sound, then blend the word.', 'Does it make sense in the sentence?'] },
  types: [
    { id: 'long-a', ask: 'Which word fits?', quiet: true, tip: '“ai” and “ay” can say long “a”. So can “a” with an “e” on the end, as in gate.', lines: [
      'The __ fell and we got wet.|rain|ran|run',
      'We made a big __ for Dad.|cake|cap|cat',
      'We went to town on the __.|train|trap|trot',
      'Can I __ a game with you?|play|plan|plop',
      'The __ came out of its shell.|snail|snap|sail',
    ], whys: [
      'Rain falls and makes us wet. It has “ai”.',
      'You can make a cake. The “e” helps “a”.',
      'A train takes people to town. It has “ai”.',
      'You play a game. “ay” says long “a”.',
      'A snail has a shell. It has “ai”.',
    ], also: { title: 'Words that belong together', steps: ['Tail, paint and chain share “ai”.', 'Day, say and stay end in “ay”.', 'Lake, make and gate end in “e”.'] } },
    { id: 'long-e', ask: 'Which word fits?', quiet: true, tip: '“ee”, “ea” and “ie” can all say long “e”.', lines: [
      'The __ is full of leaves.|tree|try|trap',
      'I had a __ of the cake.|piece|pies|pick',
      'We swam in the __.|sea|set|say',
      'I brush my __ at night.|teeth|tenth|tell',
      'The __ gave us wool.|sheep|ship|shop',
    ], whys: [
      'Leaves grow on a tree. It has “ee”.',
      'A piece is a part. It has “ie”.',
      'You can swim in the sea. It has “ea”.',
      'You brush your teeth. It has “ee”.',
      'Wool comes from sheep. It has “ee”.',
    ], also: { title: 'Words that belong together', steps: ['Green, feet and sleep share “ee”.', 'Eat, leaf and beach share “ea”.', 'Chief and field share “ie”.'] } },
    { id: 'long-i', ask: 'Which word fits?', quiet: true, tip: 'Long “i” can be “igh”, “y” or “ie”. It can also be “i” with an “e” on the end.', lines: [
      'Turn on the __. It is dark.|light|lit|list',
      'The bird can __ up high.|fly|flat|flea',
      'I like apple __.|pie|pea|pin',
      'I ride my __ to school.|bike|bake|bit',
      'The stars come out at __.|night|net|nit',
    ], whys: [
      'A light helps in the dark. It has “igh”.',
      'Birds fly. Here “y” says long “i”.',
      'You can eat apple pie. It has “ie”.',
      'You can ride a bike. The “e” helps “i”.',
      'Stars show at night. It has “igh”.',
    ], also: { title: 'Words that belong together', steps: ['High, right and bright share “igh”.', 'My, sky and cry end in “y”.', 'Like, time and ride end in “e”.'] } },
    { id: 'long-o', ask: 'Which word fits?', quiet: true, tip: 'Long “o” can be “oa”, “ow” or “oe”. It can also be “o” with an “e” on the end.', lines: [
      'I put on my __ because it was cold.|coat|cot|cut',
      'The __ is white and cold.|snow|sun|snap',
      'The __ sailed on the lake.|boat|boot|bat',
      'I stubbed my __ on the step.|toe|toy|tie',
      'We dug a deep __.|hole|hill|hall',
    ], whys: [
      'A coat keeps you warm. It has “oa”.',
      'Snow is cold and white. It has “ow”.',
      'A boat can sail. It has “oa”.',
      'You can stub a toe. It has “oe”.',
      'You can dig a hole. The “e” helps “o”.',
    ], also: { title: 'Words that belong together', steps: ['Goat, road and soap share “oa”.', 'Grow, blow and slow end in “ow”.', 'Home, rope and bone end in “e”.'] } },
    { id: 'oo-ue', ask: 'Which word fits?', quiet: true, tip: '“oo”, “ew” and “ue” can sound alike. So can “u” in rude.', lines: [
      'The __ is out tonight, big and round.|moon|man|main',
      'Stick it down with __.|glue|glow|glad',
      'The wind __ my hat off.|blew|blow|black',
      'We ate it with a __.|spoon|spin|span',
      'I like that __. Play it again!|tune|ten|tin',
    ], whys: [
      'The moon shines at night. It has “oo”.',
      'Glue sticks things. It has “ue”.',
      'Wind blew the hat. It has “ew”.',
      'You eat with a spoon. It has “oo”.',
      'A tune is music. The “e” helps “u”.',
    ], also: { title: 'Words that belong together', steps: ['Food, zoo and room share “oo”.', 'New, grew and flew end in “ew”.', 'Blue, true and clue end in “ue”.'] } },
    { id: 'oy-ow', ask: 'Which word fits?', quiet: true, tip: '“oy” and “oi” say one sound. “ow” and “ou” another.', lines: [
      'The __ kicked the ball.|boy|bay|buy',
      'I heard a loud __.|noise|nose|nice',
      'The __ gave us milk.|cow|coy|key',
      'We live in a big __.|house|horse|hose',
      'The baby has a new __.|toy|tie|toe',
    ], whys: [
      'A boy can kick a ball. It has “oy”.',
      'A noise is something you hear. It has “oi”.',
      'Milk comes from a cow. It has “ow”.',
      'You can live in a house. It has “ou”.',
      'A baby plays with a toy. It has “oy”.',
    ], also: { title: 'Words that belong together', steps: ['Joy and enjoy share “oy”.', 'Coin, oil and soil share “oi”.', 'Now, how and town share “ow”.'] } },
    { id: 'r-vowels', ask: 'Which word fits?', quiet: true, tip: 'Listen for “ar”, “or” or “ir”. Then blend.', lines: [
      'We went to town in the __.|car|cur|core',
      'The __ sat in its nest.|bird|bard|board',
      'I put on a clean __.|shirt|short|shark',
      'We ate __ from the cob.|corn|car|cone',
      'The __ gave us eggs to take home.|farmer|former|firmer',
    ], whys: [
      'You can ride in a car. It has “ar”.',
      'A bird sits in a nest. It has “ir”.',
      'You wear a shirt. It has “ir”.',
      'Corn grows on a cob. It has “or”.',
      'A farmer keeps hens. It starts like farm.',
    ], also: { title: 'Words that belong together', steps: ['Star, park and dark share “ar”.', 'Girl, first and third share “ir”.', 'For, fork and born share “or”.'] } },
    { id: 'meaning', ask: '', quiet: true, tip: 'Find the two-letter team. Say its sound, then blend.', lines: [
      'Which one can you eat?|toast|toad|coast',
      'Which one is an animal?|goat|gate|coat',
      'Which one is part of your body?|arm|farm|aim',
      'Which one can you wear?|skirt|shark|skip',
      'Which one is a colour?|brown|brain|broom',
    ], whys: [
      'Toast is cooked bread, so you can eat it.',
      'A goat is an animal. A gate is not.',
      'Your arm is part of you.',
      'You can wear a skirt.',
      'Brown is a colour, like mud.',
    ], also: { title: 'Words that belong together', steps: ['Coat, boat and road share “oa”.', 'Farm, car and star share “ar”.', 'Girl, bird and dirt share “ir”.'] } },
  ],
};
