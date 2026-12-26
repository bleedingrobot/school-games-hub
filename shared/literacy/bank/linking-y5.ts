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
    ] },
    { id: 'in-addition', ask: 'Which linking words fit?', tip: 'The writer already has one reason and now gives one more.', lines: [
      'A pool is fun. __, it keeps us fit.|In addition|Although|Instead',
      'We should recycle. It cuts rubbish. __, it saves materials.|In addition|Otherwise|Unless',
      'Camp is great. We learn skills. __, we make new friends.|In addition|Instead|Although',
      'Bikes are cheap to run. __, they make no smoke.|In addition|Or else|Until',
      'Our library needs beanbags. They are comfy. __, they are easy to move.|In addition|Otherwise|Even if',
    ] },
    { id: 'because', ask: 'Which word fits?', tip: 'The last part tells why the writer thinks so.', lines: [
      'We need more bins __ litter blows into the creek.|because|unless|although',
      'Kids should learn to swim __ we live near the sea.|because|or|but',
      'I think hats matter __ the sun can burn us.|because|although|unless',
      'Lunch should be longer __ some of us eat slowly.|because|until|although',
      'Our class wants a worm farm __ it uses food scraps.|because|unless|before',
    ] },
    { id: 'result', ask: 'Which linking words fit?', tip: 'The second sentence is what happens because of the first.', lines: [
      'The path has no lights. __, people trip at night.|As a result|For instance|In contrast',
      'We planted flax by the stream. __, the bank is stronger.|As a result|Even so|On the other hand',
      'The tap was left running. __, the tank ran low.|As a result|For instance|However',
      'Few people use the old bench. __, it is covered in moss.|As a result|However|In contrast',
      'Our team trained every week. __, we got much faster.|As a result|Even so|For instance',
    ] },
    { id: 'however', ask: 'Which linking word fits?', tip: 'The writer is turning to the other side of the argument.', lines: [
      'Screens can help us learn. __, too much can tire our eyes.|However|Therefore|Likewise',
      'Some say homework is dull. __, I think it helps.|However|Therefore|Similarly',
      'Cats make lovely pets. __, they can hunt native birds.|However|So|Likewise',
      'Buses cost money. __, they cut traffic jams.|However|So|Likewise',
      'A dog would be fun. __, it needs a walk every day.|However|So|Likewise',
    ] },
    { id: 'order', ask: 'Which linking word fits?', tip: 'Is this the opening reason, the next one, or the last word on it?', lines: [
      'We need a veggie patch. __, it gives us fresh food.|Firstly|However|Instead',
      'I have given two reasons. __, a garden makes the school look bright.|Finally|Firstly|Instead',
      'Firstly, sport is fun. __, it builds teamwork.|Secondly|Instead|Otherwise',
      'I have given three reasons. __, we need a shade sail.|In conclusion|For instance|Secondly',
      'There are two good reasons. The __ is that it saves money.|first|however|because',
    ] },
    { id: 'follow', ask: 'Which sentence can follow?', tip: 'Read the linking words first. What kind of sentence do they promise?', lines: [
      'Gardens help wildlife. For instance, __.|bees visit the flowers|digging is hard work|we own a red spade',
      'Sport keeps us well. In addition, __.|it helps us make friends|it can be tiring|some people skip it',
      'We should wear helmets because __.|they protect our heads|mine is blue and white|bikes have two wheels',
      'The hall roof leaks. As a result, __.|the floor gets wet|the roof is made of tin|it was built long ago',
      'Zoos can teach us a lot. However, __.|some animals need more space|we learn animal facts|signs tell us about them',
    ] },
    { id: 'job', ask: 'What job do the linking words do?', tip: 'Look at what comes after them in the sentence.', lines: [
      '“For instance, we could plant herbs.”|gives an example|sums it all up|shows the other side',
      '“In addition, it is free.”|adds a reason|gives an example|shows the other side',
      '“However, it may be noisy.”|shows the other side|adds a reason|gives an example',
      '“As a result, the grass died.”|shows what that led to|gives an example|shows the other side',
      '“In conclusion, we need a new bin.”|sums it all up|gives an example|starts the first reason',
    ] },
  ],
};
