import type { BankSkill } from './bank';

/** NZC English 2026 p. 71: Linking words, Year 5 */
export const LINKING_Y5: BankSkill = {
  id: 'linking-y5',
  help: { title: 'Join your opinion to your reasons', steps: ['For instance gives an example.', 'In addition adds another reason.', 'Because and as a result link cause and effect.'] },
  types: [
    { id: 'for-instance', ask: 'Which linking words fit?', tip: 'The second sentence gives one example of the first idea.', lines: [
      'Trees help us. __, they give shade.|For instance|Until|However',
      'Pets can teach us things. __, a dog teaches patience.|For instance|Instead|Unless',
      'School gardens are useful. __, we can grow lunch there.|For instance|Otherwise|Although',
      'Reading helps you learn. __, a book can teach you about space.|For instance|Instead|Before',
      'Walking to school is good. __, it wakes up your legs.|For instance|Or else|Although',
    ], whys: [
      'Giving shade is one example of how trees help us.',
      'A dog teaching patience is one example of what pets teach.',
      'Growing lunch is one example of how gardens are useful.',
      'Learning about space is one example of how reading helps.',
      'Waking up your legs is one example of why walking is good.',
    ] },
    { id: 'in-addition', ask: 'Which linking words fit?', tip: 'The writer already has one reason and now gives one more.', lines: [
      'A pool is fun. __, it keeps us fit.|In addition|Although|Instead',
      'We should recycle. It cuts rubbish. __, it saves materials.|In addition|Otherwise|Unless',
      'Camp is great. We learn skills. __, we make new friends.|In addition|Instead|Although',
      'Bikes are cheap to run. __, they make no smoke.|In addition|Or else|Until',
      'Our library needs beanbags. They are comfy. __, they are easy to move.|In addition|Otherwise|Even if',
    ], why: 'The writer gives one more reason on the same side, so the words need to add to it.' },
    { id: 'because', ask: 'Which word fits?', tip: 'The last part tells why the writer thinks so.', lines: [
      'We need more bins __ litter blows into the creek.|because|unless|although',
      'Kids should learn to swim __ we live near the sea.|because|or|but',
      'I think hats matter __ the sun can burn us.|because|although|unless',
      'Lunch should be longer __ some of us eat slowly.|because|until|although',
      'Our class wants a worm farm __ it uses food scraps.|because|unless|before',
    ], whys: [
      'Litter blowing into the creek is why we need more bins.',
      'Living near the sea is why kids should learn to swim.',
      'The sun burning us is why hats matter.',
      'Some of us eating slowly is why lunch should be longer.',
      'Using up food scraps is why the class wants a worm farm.',
    ] },
    { id: 'result', ask: 'Which linking words fit?', tip: 'The second sentence is what happens because of the first.', lines: [
      'The path has no lights. __, people trip at night.|As a result|For instance|In contrast',
      'We planted flax by the stream. __, the bank is stronger.|As a result|Even so|On the other hand',
      'The tap was left running. __, the tank ran low.|As a result|For instance|However',
      'Few people use the old bench. __, it is covered in moss.|As a result|However|In contrast',
      'Our team trained every week. __, we got much faster.|As a result|Even so|For instance',
    ], whys: [
      'People trip because the path has no lights, so this is the result.',
      'The bank is stronger because of the flax, so this is the result.',
      'The tank ran low because the tap was left on.',
      'Moss grew because few people use the bench.',
      'The team got faster because of the training.',
    ] },
    { id: 'however', ask: 'Which linking word fits?', tip: 'Is the second sentence agreeing, or is it saying but? Find the word that works like but.', lines: [
      'Screens can help us learn. __, too much can tire our eyes.|However|Therefore|Likewise',
      'Some say homework is dull. __, I think it helps.|However|Therefore|Similarly',
      'Cats make lovely pets. __, they can hunt native birds.|However|So|Likewise',
      'Buses cost money. __, they cut traffic jams.|However|So|Likewise',
      'A dog would be fun. __, it needs a walk every day.|However|So|Likewise',
    ], whys: [
      'Screens help, but they can tire eyes. This word turns to the other side.',
      'Some call it dull, but the writer disagrees. This word shows the turn.',
      'Cats are lovely, but they hunt birds. This word turns to the bad side.',
      'Buses cost money, but they help. This word turns to the good side.',
      'A dog is fun, but it is work. This word turns to the other side.',
    ] },
    { id: 'order', ask: 'Which linking word fits?', tip: 'Is this the first reason, the next one, the last one, or a sentence that sums them all up?', lines: [
      'We need a veggie patch. __, it gives us fresh food.|Firstly|However|Instead',
      'I have given two reasons. __, a garden makes the school look bright.|Finally|Firstly|Instead',
      'Firstly, sport is fun. __, it builds teamwork.|Secondly|Instead|Otherwise',
      'I have given three reasons. __, we need a shade sail.|In conclusion|For instance|Secondly',
      'There are two good reasons. The __ is that it saves money.|first|however|because',
    ], whys: [
      'This is the first reason given for the veggie patch.',
      'Two reasons have been given, and this adds the last one.',
      '“Firstly” came before, so the next reason comes second.',
      'All three reasons are given, so this sentence sums up.',
      'There are two reasons, and this names the one that comes before the other.',
    ] },
    { id: 'follow', ask: 'Which sentence can follow?', tip: 'Read the linking words. Do they promise an example, another good point, a reason, a result or a but?', lines: [
      'Gardens help wildlife. For instance, __.|bees visit the flowers|digging is hard work|we own a red spade',
      'Sport keeps us well. In addition, __.|it helps us make friends|it can be tiring|some people skip it',
      'We should wear helmets because __.|they protect our heads|mine is blue and white|bikes have two wheels',
      'The hall roof leaks. As a result, __.|the floor gets wet|the roof is made of tin|it was built long ago',
      'Zoos can teach us a lot. However, __.|some animals need more space|we learn animal facts|signs tell us about them',
    ], whys: [
      '“For instance” needs an example, and bees are one way gardens help wildlife.',
      '“In addition” needs another good point about sport.',
      '“because” needs a reason, and keeping heads safe is why we wear helmets.',
      '“As a result” needs what happens next, and a leak makes the floor wet.',
      '“However” needs the other side, a worry about zoos.',
    ] },
    { id: 'job', ask: 'What job do the linking words do?', tip: 'Make up a sentence to go before it. Read both. What are the linking words doing between them?', lines: [
      '“For instance, we could plant herbs.”|gives an example|sums it all up|shows the other side',
      '“In addition, it is free.”|adds a reason|gives an example|shows the other side',
      '“However, it may be noisy.”|shows the other side|adds a reason|gives an example',
      '“As a result, the grass died.”|shows what that led to|gives an example|shows the other side',
      '“In conclusion, we need a new bin.”|sums it all up|gives an example|starts the first reason',
    ], whys: [
      '“For instance” shows that herbs are one example of something.',
      '“In addition” puts one more good point on top of the others.',
      '“However” works like but, turning to a problem.',
      '“As a result” says the grass died because of what came before.',
      '“In conclusion” means this is the ending that pulls it together.',
    ] },
  ],
};
