import type { BankSkill } from '../bank';

/** RS.6M.CMP.STR.P3: Put the story in order */
export const STORY_ORDER_6M: BankSkill = {
  id: 'story-order-6m',
  help: { title: 'First, next, last', steps: ['Listen to the whole story.', 'What came first? What came next?', 'How did it end?'] },
  texts: {
    seed: 'Mia put a seed in the soil. Soon a small shoot came up. It grew and grew into a tall flower!',
    egg: 'Hen had an egg in her nest. One day the egg went crack! Out came a fluffy chick.',
    snow: 'Tama made a big ball of snow. He made a snowman with a hat. Then the sun came out, and the snowman melted.',
    cake: 'Mia mixed the cake in a bowl. Dad put it in the oven. Then they put candles on it and sang.',
    fly: 'A caterpillar ate a leaf. It turned into a chrysalis and kept very still. Then out came a butterfly.',
    dog: 'Pip rolled in the mud. Dad put him in the bath. Then Pip sat in a warm towel, all clean.',
    sand: 'Tama filled his bucket with sand. He made a sandcastle. Then a big wave came and washed it away.',
    apple: 'Dad had a whole apple. He took a big bite. He ate and ate. At last there was just the core.',
    blocks: 'Mia had two blocks. She put more and more on top to make a tall tower. Crash! The blocks went all over the floor.',
    pop: 'Mia had a flat balloon. She blew and blew until it was big and round. Then it went pop!',
  },
  readTexts: true,
  types: [
    { id: 'first', ask: '', tip: 'Think about how the story starts.', lines: [
      'seed: Which picture comes first?|[planting a seed]|[a small shoot]|[a tall flower]',
      'egg: Which picture comes first?|[an egg in a nest]|[an egg with a crack]|[a chick by its shell]',
      'snow: Which picture comes first?|[a big ball of snow]|[a snowman]|[a melted snowman]',
      'cake: Which picture comes first?|[mixing in a bowl]|[a cake in the oven]|[a cake with candles]',
      'fly: Which picture comes first?|[a caterpillar]|[a chrysalis]|[a butterfly]',
    ] },
    { id: 'last', ask: '', tip: 'Think about how the story ends.', lines: [
      'dog: Which picture comes last?|[a clean dog in a towel]|[a muddy dog]|[a dog in the bath]',
      'sand: Which picture comes last?|[a wave on the sandcastle]|[filling a bucket]|[a sandcastle]',
      'apple: Which picture comes last?|[an apple core]|[a whole apple]|[a bitten apple]',
      'blocks: Which picture comes last?|[blocks all over the floor]|[two blocks]|[a tall tower of blocks]',
      'pop: Which picture comes last?|[a popped balloon]|[a flat balloon]|[a big round balloon]',
    ] },
    { id: 'middle', ask: '', tip: 'What came after the start but before the end?', lines: [
      'seed: Which picture goes in the middle?|[a small shoot]|[planting a seed]|[a tall flower]',
      'egg: Which picture goes in the middle?|[an egg with a crack]|[an egg in a nest]|[a chick by its shell]',
      'snow: Which picture goes in the middle?|[a snowman]|[a big ball of snow]|[a melted snowman]',
      'cake: Which picture goes in the middle?|[a cake in the oven]|[mixing in a bowl]|[a cake with candles]',
      'fly: Which picture goes in the middle?|[a chrysalis]|[a caterpillar]|[a butterfly]',
    ] },
    { id: 'after', ask: '', tip: 'Find that part of the story. What came next?', lines: [
      'seed: What came next, straight after Mia planted the seed?|[a small shoot]|[planting a seed]|[a tall flower]',
      'egg: What came next, straight after the egg went crack?|[a chick by its shell]|[an egg in a nest]|[an egg with a crack]',
      'snow: What came next, straight after the sun came out?|[a melted snowman]|[a big ball of snow]|[a snowman]',
      'cake: What came next, straight after Mia mixed the cake?|[a cake in the oven]|[mixing in a bowl]|[a cake with candles]',
      'fly: What came next, straight after the caterpillar ate the leaf?|[a chrysalis]|[a caterpillar]|[a butterfly]',
    ] },
    { id: 'before', ask: '', tip: 'Find that part of the story. What came just before it?', lines: [
      'dog: What happened just before Pip went in the bath?|[a muddy dog]|[a dog in the bath]|[a clean dog in a towel]',
      'sand: What happened just before the wave came?|[a sandcastle]|[filling a bucket]|[a wave on the sandcastle]',
      'apple: What happened just before Dad took a bite?|[a whole apple]|[a bitten apple]|[an apple core]',
      'blocks: What happened just before the crash?|[a tall tower of blocks]|[two blocks]|[blocks all over the floor]',
      'pop: What happened just before the pop?|[a big round balloon]|[a flat balloon]|[a popped balloon]',
    ] },
    { id: 'starts', ask: '', tip: 'Listen to the first part again.', lines: [
      'dog: How does the story start?|[a muddy dog]|[a dog in the bath]|[a clean dog in a towel]',
      'sand: How does the story start?|[filling a bucket]|[a sandcastle]|[a wave on the sandcastle]',
      'apple: How does the story start?|[a whole apple]|[a bitten apple]|[an apple core]',
      'blocks: How does the story start?|[two blocks]|[a tall tower of blocks]|[blocks all over the floor]',
      'pop: How does the story start?|[a flat balloon]|[a big round balloon]|[a popped balloon]',
    ] },
    { id: 'ends', ask: '', tip: 'Listen to the last part again.', lines: [
      'seed: How does the story end?|[a tall flower]|[planting a seed]|[a small shoot]',
      'egg: How does the story end?|[a chick by its shell]|[an egg in a nest]|[an egg with a crack]',
      'snow: How does the story end?|[a melted snowman]|[a big ball of snow]|[a snowman]',
      'cake: How does the story end?|[a cake with candles]|[mixing in a bowl]|[a cake in the oven]',
      'fly: How does the story end?|[a butterfly]|[a caterpillar]|[a chrysalis]',
    ] },
    { id: 'next', ask: '', tip: 'What came after the start but before the end?', lines: [
      'dog: Which picture comes second?|[a dog in the bath]|[a muddy dog]|[a clean dog in a towel]',
      'sand: Which picture comes second?|[a sandcastle]|[filling a bucket]|[a wave on the sandcastle]',
      'apple: Which picture comes second?|[a bitten apple]|[a whole apple]|[an apple core]',
      'blocks: Which picture comes second?|[a tall tower of blocks]|[two blocks]|[blocks all over the floor]',
      'pop: Which picture comes second?|[a big round balloon]|[a flat balloon]|[a popped balloon]',
    ] },
  ],
};
