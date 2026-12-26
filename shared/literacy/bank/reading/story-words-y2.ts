import type { BankSkill } from '../bank';

/** RS.Y2.CMP.VOC.P1: New words in a story, Year 2 */
export const STORY_WORDS_Y2: BankSkill = {
  id: 'story-words-y2',
  help: { title: 'Use the words around it', steps: ['Listen to the whole sentence.', 'Is it a thing, an action or what it’s like?', 'Try each meaning in its place.'] },
  texts: {
    net: 'Tāmati hauled the net up out of the sea. It was so heavy that his arms ached. The net was brimming with fish. There was no room for even one more!',
    vase: '“That vase is fragile,” said Grandma. “One bump and it will crack.” Ollie carried it gingerly, one slow step at a time. Then he tripped. Smash! It was in smithereens all over the floor.',
    gale: 'The gale blew Dad’s hat across the road. It bent the trees and tipped over our tent. We put it up three times. “Let’s call it a day,” said Mum. So we packed up and went home.',
    race: 'Fetu and his cousin were neck and neck. No one could tell who was in front! Then Fetu sprinted. He had never gone so fast. He won, and he put the shiny trophy up on his shelf.',
    sums: '“This one is a piece of cake!” said Jaya. She did the sum in two seconds. She waved her hand about eagerly. “Pick me! Pick me!” she said.',
    palace: 'The palace was immense. You could walk all day and not see every room. We ran down the hall. “No running!” said the guard sternly. He did not smile. We halted, and stood very still.',
    loft: 'We climbed the ladder to the loft, right under the roof. It was filthy. My hands went black with dust. I rummaged in box after box until I found my old train.',
    secret: '“It’s a surprise for Mum,” said Ana. “Don’t let the cat out of the bag!” Ben said he wouldn’t. But when Mum came in, he blurted, “We got you a kite!” Oops! He put his hand over his mouth.',
    heron: 'The heron stood motionless in the creek. Not one feather stirred. A fish came by. Swiftly, before it could turn, the heron had it! At dusk the bird flew to its roost in a tall tree and slept.',
    coach: 'It was raining cats and dogs. The field was one big puddle. “No game today,” said Coach. We sat glumly on the bench with our heads down. We had waited all week to play.',
  },
  readTexts: true,
  types: [
    { id: 'action-words', ask: '', tip: 'Think what the person’s body is doing.', lines: [
      'net: What does “hauled” mean?|pulled hard|let go of|looked for',
      'race: What does “sprinted” mean?|ran very fast|fell over|slowed down',
      'palace: What does “halted” mean?|stopped|ran on|laughed',
      'loft: What does “rummaged” mean?|hunted about|sat down|tidied up',
      'secret: What does “blurted” mean?|said without thinking|kept quiet|asked in a whisper',
    ] },
    { id: 'describing-words', ask: '', tip: 'Listen to the next sentence for help.', lines: [
      'net: What does “brimming” mean?|very full|very old|full of holes',
      'vase: What does “fragile” mean?|easy to break|heavy to lift|nice to look at',
      'palace: What does “immense” mean?|very big|very cold|very old',
      'loft: What does “filthy” mean?|very dirty|very dark|very high up',
      'heron: What does “motionless” mean?|very still|very hungry|very wet',
    ] },
    { id: 'thing-words', ask: '', tip: 'Think where it is and what it does.', lines: [
      'vase: What are “smithereens”?|tiny pieces|pretty flowers|big puddles',
      'gale: What is a “gale”?|a strong wind|a big truck|a tall tree',
      'race: What is a “trophy”?|a winner’s prize|a running shoe|a kind of race',
      'loft: What is a “loft”?|a space up high|a hole underground|a kind of train',
      'heron: What is a “roost”?|a place to sleep|a place to swim|a kind of fish',
    ] },
    { id: 'how-words', ask: '', tip: 'Think how it was done: fast, slowly, with a smile?', lines: [
      'vase: How do you carry something “gingerly”?|with great care|in a big rush|with one finger',
      'sums: What does “eagerly” mean?|really wanting to|not wanting to|in a sleepy way',
      'palace: What does “sternly” mean?|in a serious way|in a funny way|in a kind way',
      'heron: What does “swiftly” mean?|very quickly|very loudly|very sadly',
      'coach: What does “glumly” mean?|sadly|happily|noisily',
    ] },
    { id: 'phrases', ask: '', tip: 'The words mean something new when they go together.', lines: [
      'gale: What does “call it a day” mean here?|stop for now|ring someone up|start again',
      'race: What does “neck and neck” mean?|side by side|far apart|very tired',
      'sums: What does “a piece of cake” mean here?|very easy|good to eat|very hard',
      'secret: What is “let the cat out of the bag”?|tell the secret|lose a pet|open the present',
      'coach: What does “raining cats and dogs” mean?|raining very hard|pets are outside|raining a little',
    ] },
    { id: 'clue', ask: '', tip: 'Which part would help someone who didn’t know the word?', lines: [
      'net: What helps you work out “brimming”?|no room for more|out of the sea|his arms ached',
      'gale: What helps you work out “gale”?|It bent the trees.|Mum packed up.|They had a tent.',
      'sums: What helps you with “a piece of cake”?|It took two seconds.|She likes cake.|She waved her hand.',
      'secret: Which part shows you what Ana meant?|It’s a surprise.|Mum came in.|Ben said he wouldn’t.',
      'coach: What helps you work out “glumly”?|Our heads were down.|We had a bench.|Coach was there.',
    ] },
    { id: 'kind-of-word', ask: '', tip: 'Listen to where the word sits in its sentence.', lines: [
      'net: What does the word “hauled” tell you?|what Tāmati did|where Tāmati was|how Tāmati felt',
      'gale: What does the word “gale” tell us about?|the weather|a person|a place',
      'loft: What does the word “filthy” tell you?|what it is like|who is in it|how to get there',
      'secret: What does the word “blurted” tell you?|how Ben spoke|how Ben looked|where Ben was',
      'heron: What does the word “swiftly” tell you?|how it was done|where it was done|who did it',
    ] },
    { id: 'another', ask: '', tip: 'Work out what it means first, then try it out.', lines: [
      'vase: What else is fragile?|an egg|a brick|a spoon',
      'race: When might you sprint?|if you are late|if you are sleepy|if you are sore',
      'sums: What is a piece of cake for a fish?|swimming|walking|flying a kite',
      'palace: What else is immense?|a mountain|a marble|a teapot',
      'coach: When might you sit glumly?|when you lose|when you win|when you laugh',
    ] },
  ],
};
