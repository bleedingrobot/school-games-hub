import type { BankSkill } from './bank';

/** NZC English 2026 p. 57: Add who, when, where and feelings */
export const ADD_DETAILS: BankSkill = {
  id: 'add-details',
  help: { title: 'Details help the reader see it', steps: ['Who was there? When and where was it?', 'How did someone feel, or what did they think?'] },
  types: [
    { id: 'add-feeling', ask: '', tip: 'A feeling tells how someone felt inside.', lines: [
      '“We went to the beach.” Which words add a feeling?|and I felt so happy|on Sunday|with my dad',
      '“I got a new bike.” Which words add a feeling?|and I was thrilled|last week|from the shop',
      '“The lights went out.” Which words add a feeling?|and I felt scared|at bedtime|in our house',
      '“My team lost the game.” Which words add a feeling?|and we were upset|on the field|after lunch',
      '“Nana came to stay.” Which words add a feeling?|and I was so glad|for two nights|with her bags',
    ] },
    { id: 'add-where', ask: '', tip: 'Where words name a place.', lines: [
      '“I lost my tooth.” Which words add where?|in the car|last night|with a yell',
      '“We had a picnic.” Which words add where?|under a tree|at noon|with Mia',
      '“Ben found a coin.” Which words add where?|on the path|this morning|with a grin',
      '“The kids played tag.” Which words add where?|at the park|after school|in a hurry',
      '“I saw a big crab.” Which words add where?|by the rocks|on Monday|with my mum',
    ] },
    { id: 'add-who', ask: '', tip: 'Who words name a person or people.', lines: [
      '“We flew a kite.” Which words add who was there?|with Koro|after tea|on the hill',
      '“I made a card.” Which words add who it was for?|for my aunty|before school|at the table',
      '“We walked to the shop.” Which words add who came?|with Ana and Sam|in the rain|to get bread',
      '“A song was sung.” Which words add who sang?|by our class|at assembly|very loudly',
      '“I shared my lunch.” Which words add who got some?|with Priya|under a tree|at noon',
    ] },
    { id: 'add-when', ask: '', tip: 'When words tell the time or the day.', lines: [
      '“We saw a rainbow.” Which words add when?|after the storm|over the hill|with Dad',
      '“I fed the hens.” Which words add when?|before school|in the yard|with a bucket',
      '“Leo rode a pony.” Which words add when?|last summer|on the farm|with a helmet',
      '“The whānau had a hāngī.” Which words add when?|on Saturday|at the marae|with friends',
      '“I heard a ruru.” Which words add when?|late at night|in the bush|near our tent',
    ] },
    { id: 'what-tells', ask: 'What do these words tell you?', tip: 'Ask: is it a person, a time, a place or a feeling?', lines: [
      '“in the garden”|where|when|who',
      '“early this morning”|when|where|how someone felt',
      '“Hana and her brother”|who|when|where',
      '“feeling very proud”|how someone felt|where|who',
      '“at the swimming pool”|where|who|when',
    ] },
    { id: 'feeling-fits', ask: 'Which feeling fits?', tip: 'Think how you would feel if it happened to you.', lines: [
      'Tama got a puppy. Tama felt __.|excited|bored|cross',
      'Mei could not find her mum at the shop. Mei felt __.|worried|proud|sleepy',
      'Ben ran all day. At bedtime Ben felt __.|tired|jealous|surprised',
      'Ana swam a whole length at last. Ana felt __.|proud|lonely|grumpy',
      'Sione’s best friend moved away. Sione felt __.|sad|silly|cheerful',
    ] },
    { id: 'add-thought', ask: '', tip: 'A thought is what someone says inside their head.', lines: [
      '“Leo looked up at the tall slide.” Which one adds a thought?|He wondered if he could do it.|He was wearing a red hat.|It was made of wood.',
      '“Mia saw a box with her name on it.” Which one adds a thought?|She hoped it was a book.|The box was square.|She sat by the door.',
      '“Ben stood by the deep pool.” Which one adds a thought?|He thought it looked cold.|The pool was long.|He had blue togs.',
      '“Aroha heard a noise in the shed.” Which one adds a thought?|She wondered what it was.|The shed was green.|She held a torch.',
      '“Priya saw the new girl alone.” Which one adds a thought?|Maybe she needs a friend.|She had a yellow bag.|The bell rang at nine.',
    ] },
    { id: 'all-three', ask: 'Which one tells who, when and where?', tip: 'Check each one for all three things.', lines: [
      'About swimming|Ana swam at the pool today.|Ana swam very fast today.|Ana swam at the big pool.',
      'About baking|At noon, Dad baked at home.|Dad baked a big yummy cake.|At noon, a cake was baked.',
      'About digging|Sam dug at the beach today.|Sam dug a very deep hole.|Sam dug at the sandy beach.',
      'About reading|Mum read in bed last night.|Mum read a long, funny book.|Last night, Mum read a lot.',
      'About singing|We sang at school on Friday.|We sang a song on Friday.|We sang loudly at school.',
    ] },
  ],
};
