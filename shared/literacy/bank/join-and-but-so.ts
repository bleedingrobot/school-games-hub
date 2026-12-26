import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Join two sentences: and, but, so */
export const JOIN_AND_BUT_SO: BankSkill = {
  id: 'join-and-but-so',
  help: { title: 'Join with and, but or so', steps: ['and adds one more thing.', 'but shows something different or a surprise.', 'so tells what happened next because of it.'] },
  types: [
    { id: 'what-happened', ask: '', tip: 'Which joining word shows that one thing made the other happen?', lines: [
      '“It rained. We got wet.” Which one shows what the rain did?|It rained, so we got wet.|It rained, but we got wet.|It rained, or we got wet.',
      '“It was sunny. We got hot.” Which one shows what being sunny did?|It was sunny, so we got hot.|It was sunny, but we got hot.|It was sunny, or we got hot.',
      '“I was tired. I had a nap.” Which one shows why I had a nap?|I was tired, so I had a nap.|I was tired, or I had a nap.|I was tired, but I had a nap.',
      '“The bell rang. We went inside.” Which one shows what the bell did?|The bell rang, so we went in.|The bell rang, or we went in.|The bell rang, but we went in.',
      '“Ben was cold. He ran.” Which one shows why Ben ran?|Ben was cold, so he ran.|Ben was cold, or he ran.|Ben was cold, but he ran.',
    ] },
    { id: 'add-and', ask: 'Which word joins them?', tip: 'This one just adds one more thing.', lines: [
      'Ben has a dog __ a cat.|and|but|so',
      'I put on my socks __ my shoes.|and|but|so',
      'Mia can hop __ skip.|and|but|so',
      'We saw a tūī __ a fantail.|and|but|so',
      'Dad washed the car __ the van.|and|but|so',
    ] },
    { id: 'pick-so', ask: 'Which word joins them?', tip: 'The second part happens because of the first.', lines: [
      'It was very hot, __ we went for a swim.|so|but|or',
      'It was raining, __ we stayed inside.|so|but|or',
      'The baby was asleep, __ we were quiet.|so|but|or',
      'Sione was cold, __ he put on a jersey.|so|but|or',
      'It was dark, __ Mum turned on the light.|so|but|or',
    ] },
    { id: 'pick-but', ask: 'Which word joins them?', tip: 'The second part is different from what you might expect.', lines: [
      'I like apples, __ I do not like pears.|but|so|or',
      'We looked for the cat, __ we did not find it.|but|so|or',
      'Ana ran fast, __ she did not win.|but|so|or',
      'The box is small, __ it is very heavy.|but|so|or',
      'I called my dog, __ he did not come.|but|so|or',
    ] },
    { id: 'join-them', ask: '', tip: 'Read each one aloud. Which one sounds like a proper sentence?', lines: [
      '“I was cold. I had no coat.” Which one joins them?|I was cold and had no coat.|I was no coat and cold.|I was cold had no coat.',
      '“Leo can swim. He can dive.” Which one joins them?|Leo can swim and dive.|Leo can swim he dive.|Leo and swim can dive.',
      '“It was hot. We swam.” Which one joins them?|It was hot, so we swam.|It was hot we so swam.|It was hot swam we so.',
      '“I can run. I can’t fly.” Which one joins them?|I can run, but I can’t fly.|I can run but fly I can’t.|I can but run I can’t fly.',
      '“Priya sang. Tama danced.” Which one joins them?|Priya sang and Tama danced.|Priya sang Tama and danced.|Priya and sang Tama danced.',
    ] },
    { id: 'end-so', ask: 'Which ending makes sense?', tip: 'Ask what would happen next because of the first part.', lines: [
      'I was hungry, so __.|I ate a banana|I was very full|my shoes are red',
      'It was raining, so __.|we took a coat|the grass was dry|fish can swim',
      'My hands were dirty, so __.|I washed them|I got them dirty|the sky is blue',
      'The road was busy, so __.|we waited to cross|we shut our eyes|bread is soft',
      'The cup was full, so __.|I carried it slowly|I added lots more|it had nothing in it',
    ] },
    { id: 'end-but', ask: 'Which ending makes sense?', tip: 'After but comes something that gets in the way or is a surprise.', lines: [
      'I wanted to play outside, but __.|it was pouring|the sun was out|I like to play',
      'Hana tried to lift the rock, but __.|it was too heavy|it was very light|she picked it up',
      'We went to the shop, but __.|it was closed|we walked there|the shop sells food',
      'I looked for my hat, but __.|I could not find it|I wanted my hat|it is a hat',
      'The puppy is little, but __.|his bark is loud|he is very small|he is a baby dog',
    ] },
    { id: 'joined-one', ask: '', tip: 'Look for two whole ideas with a joining word between them.', lines: [
      'Which one is two sentences joined into one?|I sat, and Mum stood.|I sat on the mat.|My mum and I.',
      'Which one joins two whole ideas?|I swam, but Ben did not.|I swam in the blue sea.|The sea and the sand.',
      'Which one has two whole ideas in it?|It was late, so we left.|It was very, very late.|Late at night and dark.',
      'Which one is made from two sentences?|Mei drew and I painted.|Mei drew a big red bus.|Mei and her best friend.',
      'Which one tells two things that two people did?|Tama dug, and Ana raked.|Tama dug a deep hole.|Tama, Ana and a rake.',
    ] },
  ],
};
