import type { BankSkill } from '../bank';

/** RS.Y1.CMP.VOC.P1: New words in a story, Year 1 */
export const STORY_WORDS_Y1: BankSkill = {
  id: 'story-words-y1',
  help: { title: 'Work out a new word', steps: ['Listen to the words near it.', 'What is going on in the story?', 'Pick the meaning that fits.'] },
  texts: {
    koro: 'Koro was famished. He had missed breakfast and lunch. He gobbled three pies, one after the other. They were gone in no time!',
    pumpkin: 'The pumpkin was colossal. It took six people to lift it. They put it in the wheelbarrow, and Aunty held the handles and pushed it home.',
    shawl: 'Nan’s old shawl was tattered. It had holes all over it. She still put it round her shoulders to keep warm.',
    hare: 'Tortoise dawdled to the pond. He stopped to look at every flower. Hare was impatient. “Hurry up!” she said, and she tapped her foot.',
    hut: 'The hut was dark, so Dad lit the lantern and held it up. Now we could see. Thump! I was petrified. I hid behind Dad and shook.',
    gull: 'A gull snatched Ben’s chip right out of his hand and flew off. Ben was furious. His face went red. “That was mine!” he yelled.',
    chest: 'Mere found a chest under the bed. She lifted the lid and looked inside. It was full of glittering beads. They shone like stars.',
    ice: 'The icy path was treacherous. Two people had fallen over. Dad shuffled along. His feet never left the ground.',
    lamb: 'The lamb was timid. She hid behind her mum if people came near. One day a dog barked. The lamb bolted! No one could catch her.',
    burrow: 'The rabbits went down into their burrow, deep under the grass. Outside, it was cold. In there it was snug. They curled up and slept.',
  },
  readTexts: true,
  types: [
    { id: 'feel-words', ask: '', tip: 'Think what the person did, and how that feels.', lines: [
      'koro: What does “famished” mean?|very hungry|very sleepy|very old',
      'hare: What does “impatient” mean?|sick of waiting|glad to wait|good at waiting',
      'hut: What does “petrified” mean?|very scared|very happy|very cold',
      'gull: What does “furious” mean?|very cross|very hungry|very shy',
      'lamb: What does “timid” mean?|shy|noisy|hungry',
    ] },
    { id: 'action-words', ask: '', tip: 'Act it out in your head.', lines: [
      'koro: What does “gobbled” mean?|ate fast|cooked|gave away',
      'hare: What does “dawdled” mean?|went slowly|ran fast|swam',
      'gull: What does “snatched” mean?|grabbed|dropped|cooked',
      'ice: What does “shuffled” mean?|slid his feet|took big jumps|ran very fast',
      'lamb: What does “bolted” mean?|ran off fast|lay down|ate some grass',
    ] },
    { id: 'describing-words', ask: '', tip: 'Make a picture of it in your head.', lines: [
      'pumpkin: What does “colossal” mean?|very big|very sweet|very old',
      'shawl: What does “tattered” mean?|full of holes|clean and new|soft and blue',
      'chest: What does “glittering” mean?|shiny|broken|heavy',
      'ice: What does “treacherous” mean?|not safe|very pretty|very long',
      'burrow: What does “snug” mean?|warm and cosy|cold and wet|big and noisy',
    ] },
    { id: 'thing-words', ask: '', tip: 'Think where it is and what it is used for.', lines: [
      'pumpkin: What is a “wheelbarrow”?|a cart you push|a small house|a big spoon',
      'shawl: What is a “shawl”?|a warm wrap|a pair of shoes|a kind of bed',
      'hut: What is a “lantern”?|a kind of light|a kind of door|a kind of hat',
      'chest: What is the “chest” in this story?|a big box|part of your body|a soft rug',
      'burrow: What is a “burrow”?|a rabbit’s home|a rabbit’s lunch|a rabbit’s ear',
    ] },
    { id: 'clue', ask: '', tip: 'Which part of the story helps with the new word?', lines: [
      'pumpkin: What shows that it was colossal?|Six people lifted it.|It went home.|Aunty was there.',
      'hare: What shows that Hare was impatient?|She tapped her foot.|She saw the pond.|She liked flowers.',
      'hut: What shows that the child was petrified?|The child shook.|The child could see.|Dad had a light.',
      'gull: What shows that Ben was furious?|His face went red.|He had a chip.|The gull flew off.',
      'lamb: What shows that the lamb was timid?|She hid from people.|She had a mum.|She heard a dog.',
    ] },
    { id: 'opposite', ask: '', tip: 'First work out the word, then flip it round.', lines: [
      'koro: What is the opposite of “famished”?|full|hungry|fast',
      'shawl: What is the opposite of “tattered”?|new|old|ripped',
      'hut: What is the opposite of “petrified”?|brave|scared|dark',
      'ice: What is the opposite of “treacherous”?|safe|icy|slippery',
      'lamb: What is the opposite of “timid”?|bold|shy|little',
    ] },
    { id: 'another', ask: '', tip: 'Work out the word, then try it on each one.', lines: [
      'pumpkin: What else could be colossal?|a whale|a mouse|a pea',
      'gull: What could make someone furious?|a broken toy|a nice hug|a good nap',
      'chest: What else could be glittering?|the sea in sunshine|mud on a boot|an old brown sock',
      'ice: What else could be treacherous?|a slippery cliff|a soft bed|a warm bath',
      'burrow: What else could be snug?|a bed with blankets|a cold wet tent|a windy hill',
    ] },
    { id: 'in-the-story', ask: '', tip: 'Listen for the new word, then think what it goes with.', lines: [
      'koro: What did Koro gobble?|pies|eggs|chips',
      'shawl: What was tattered?|the shawl|Nan’s shoes|Nan’s bed',
      'hare: Who dawdled?|Tortoise|Hare|Tortoise and Hare',
      'chest: What was glittering?|the beads|the lid|the bed',
      'burrow: Where was it snug?|under the grass|on the grass|up in a tree',
    ] },
  ],
};
