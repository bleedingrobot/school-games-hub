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
    ], whys: [
      '“happy” is a feeling. The other words tell when or who with.',
      '“thrilled” means very excited, which is a feeling inside.',
      '“scared” tells how someone felt inside when it went dark.',
      '“upset” tells how the team felt inside about losing.',
      '“glad” means happy, so it shows a feeling.',
    ] },
    { id: 'add-where', ask: '', tip: 'Where words name a place.', lines: [
      '“I lost my tooth.” Which words add where?|in the car|last night|with a yell',
      '“We had a picnic.” Which words add where?|under a tree|at noon|with Mia',
      '“Ben found a coin.” Which words add where?|on the path|this morning|with a grin',
      '“The kids played tag.” Which words add where?|at the park|after school|in a hurry',
      '“I saw a big crab.” Which words add where?|by the rocks|on Monday|with my mum',
    ], whys: [
      '“in the car” names a place where the tooth came out.',
      '“under a tree” names the spot where the picnic was.',
      '“on the path” names the place where the coin was.',
      '“at the park” names the place where the game was.',
      '“by the rocks” names the spot where the crab was.',
    ] },
    { id: 'add-who', ask: '', tip: 'Who words name a person or people.', lines: [
      '“We flew a kite.” Which words add who was there?|with Koro|after tea|on the hill',
      '“I made a card.” Which words add who it was for?|for my aunty|before school|at the table',
      '“We walked to the shop.” Which words add who came?|with Ana and Sam|in the rain|to get bread',
      '“A song was sung.” Which words add who sang?|by our class|at assembly|very loudly',
      '“I shared my lunch.” Which words add who got some?|with Priya|under a tree|at noon',
    ], whys: [
      'Koro is a person, so those words say who was there.',
      '“my aunty” is the person the card was made for.',
      'Ana and Sam are the people who came along.',
      '“our class” is the group of people who did the singing.',
      'Priya is the person who was given some lunch.',
    ] },
    { id: 'add-when', ask: '', tip: 'When words tell the time or the day.', lines: [
      '“We saw a rainbow.” Which words add when?|after the storm|over the hill|with Dad',
      '“I fed the hens.” Which words add when?|before school|in the yard|with a bucket',
      '“Leo rode a pony.” Which words add when?|last summer|on the farm|with a helmet',
      '“The whānau had a hāngī.” Which words add when?|on Saturday|at the marae|with friends',
      '“I heard a ruru.” Which words add when?|late at night|in the bush|near our tent',
    ], whys: [
      '“after the storm” tells the time the rainbow was seen.',
      '“before school” tells what time of day the hens were fed.',
      '“last summer” tells the time of year the ride happened.',
      '“on Saturday” names the day of the hāngī.',
      '“late at night” tells the time the ruru was heard.',
    ] },
    { id: 'what-tells', ask: 'What do these words tell you?', tip: 'Ask: is it a person, a time, a place or a feeling?', lines: [
      '“in the garden”|where|when|who',
      '“early this morning”|when|where|how someone felt',
      '“Hana and her brother”|who|when|where',
      '“feeling very proud”|how someone felt|where|who',
      '“at the swimming pool”|where|who|when',
    ], whys: [
      'A garden is a place, so the words say where.',
      '“morning” is a time of day, so the words say when.',
      'Hana and her brother are people, so the words say who.',
      '“proud” is something you feel inside.',
      'A swimming pool is a place, so the words say where.',
    ] },
    { id: 'feeling-fits', ask: 'Which feeling fits?', tip: 'Think how you would feel if it happened to you.', lines: [
      'Tama got a puppy. Tama felt __.|excited|bored|cross',
      'Mei could not find her mum at the shop. Mei felt __.|worried|proud|sleepy',
      'Ben ran all day. At bedtime Ben felt __.|tired|jealous|surprised',
      'Ana swam a whole length at last. Ana felt __.|proud|lonely|grumpy',
      'Sione’s best friend moved away. Sione felt __.|sad|silly|cheerful',
    ], whys: [
      'A new puppy is something to look forward to and enjoy, so Tama felt excited.',
      'Not being able to find Mum is scary, so Mei would be worried.',
      'Running all day uses up your energy, so by bedtime you feel tired.',
      'Ana did something hard “at last”, and that makes you feel proud.',
      'Losing a best friend to a move makes people feel sad.',
    ] },
    { id: 'add-thought', ask: '', tip: 'A thought is what someone says inside their head.', lines: [
      '“Leo looked up at the tall slide.” Which one adds a thought?|He wondered if he could do it.|He was wearing a red hat.|It was made of wood.',
      '“Mia saw a box with her name on it.” Which one adds a thought?|She hoped it was a book.|The box was square.|She sat by the door.',
      '“Ben stood by the deep pool.” Which one adds a thought?|He thought it looked cold.|The pool was long.|He had blue togs.',
      '“Aroha heard a noise in the shed.” Which one adds a thought?|She wondered what it was.|The shed was green.|She held a torch.',
      '“Priya saw the new girl alone.” Which one adds a thought?|Maybe she needs a friend.|She had a yellow bag.|The bell rang at nine.',
    ], whys: [
      '“He wondered” shows what was going on inside Leo’s head.',
      '“She hoped” shows what Mia was thinking. The others tell what you can see.',
      '“He thought” tells what was in Ben’s head.',
      '“She wondered” shows Aroha asking herself a question inside.',
      '“Maybe she needs a friend” is what Priya is thinking. It is not something you can see.',
    ] },
    { id: 'all-three', ask: 'Which one tells who, when and where?', tip: 'Check each one for all three things.', lines: [
      'About swimming|Ana swam at the pool today.|Ana swam very fast today.|Ana swam at the big pool.',
      'About baking|At noon, Dad baked at home.|Dad baked a big yummy cake.|At noon, a cake was baked.',
      'About digging|Sam dug at the beach today.|Sam dug a very deep hole.|Sam dug at the sandy beach.',
      'About reading|Mum read in bed last night.|Mum read a long, funny book.|Last night, Mum read a lot.',
      'About singing|We sang at school on Friday.|We sang a song on Friday.|We sang loudly at school.',
    ], whys: [
      'It has Ana for who, today for when and the pool for where.',
      'It has Dad for who, noon for when and home for where.',
      'It has Sam for who, today for when and the beach for where.',
      'It has Mum for who, last night for when and bed for where.',
      'It has “We” for who, Friday for when and school for where.',
    ] },
  ],
};
