import type { BankSkill } from '../bank';

/** RS.6M.CMP.STR.P2: What might happen next? */
export const WHAT_NEXT_6M: BankSkill = {
  id: 'what-next-6m',
  help: { title: 'Think ahead', steps: ['What is happening now?', 'What do you know about that?', 'What could come next?'] },
  types: [
    { id: 'animals', ask: 'What might happen next?', tip: 'Think about what animals do.', lines: [
      'The egg began to crack.|[a chick by its shell]|[a cake with candles]|[a sandcastle]',
      'Mia threw the ball. The dog ran after it.|[a dog with a ball]|[a cat up a tree]|[a boy asleep in bed]',
      'A big dog barked at the cat. The cat ran to a tree.|[a cat up a tree]|[a girl reads a book]|[a dog in the bath]',
      'The bird saw the cat creep up to the fence.|[a bird flies away]|[a snowman]|[a boy brushes his teeth]',
      'The dog had a bone. He started to dig.|[a hole in the garden]|[children in a pool]|[a broken cup]',
    ] },
    { id: 'weather', ask: 'What might happen next?', tip: 'Think about what the weather does.', lines: [
      'Dark clouds came. Drip, drip, drip!|[a girl under an umbrella]|[a sandcastle]|[children in a pool]',
      'The sun came out. It shone on the snowman all day.|[a melted snowman]|[a cake in the oven]|[a big ball of snow]',
      'It was cold outside. Mia wanted to go out and play.|[a girl puts on a coat]|[children in a pool]|[a flat balloon]',
      'It was a hot day. The children put on their togs.|[children in a pool]|[a big ball of snow]|[a girl puts on a coat]',
      'The wind blew hard. Tama ran up the hill with his kite.|[a boy flies a kite]|[a boy asleep in bed]|[a cake with candles]',
    ] },
    { id: 'uh-oh', ask: 'What might happen next?', tip: 'Think about what could go wrong.', lines: [
      'The cup was on the edge of the table. The cat bumped it.|[a broken cup]|[a tall flower]|[a boy flies a kite]',
      'Tama ran too fast. He fell and cut his knee.|[a boy with a plaster]|[a cake with candles]|[a bird flies away]',
      'The balloon got bigger and bigger. It touched a pin.|[a popped balloon]|[a whole apple]|[a muddy dog]',
      'Mia reached for the salt. Her arm hit her glass.|[a spilt drink]|[a boy flies a kite]|[a snowman]',
      'Tama tripped with his ice cream in his hand.|[ice cream on the ground]|[a sandcastle]|[a cake in the oven]',
    ] },
    { id: 'home', ask: 'What might happen next?', tip: 'Think about what you do at home.', lines: [
      'Tama yawned. He got into his bed.|[a boy asleep in bed]|[a boy flies a kite]|[children on a bus]',
      'Tama had his tea. Soon it was time for bed.|[a boy brushes his teeth]|[filling a bucket]|[a big ball of snow]',
      'Tama was very hungry. He got out the bread.|[a boy eats a sandwich]|[a boy with a plaster]|[a flat balloon]',
      'Mia found her new book. She sat down in her chair.|[a girl reads a book]|[a girl under an umbrella]|[a girl puts on a coat]',
      'It was Mia’s birthday. Nana gave her a big box.|[a girl opens a present]|[a sandcastle]|[a fire engine]',
    ] },
    { id: 'grow', ask: 'What might happen next?', tip: 'Think about how things grow and change.', lines: [
      'The seed was in the soil. Mia gave it water every day.|[a small shoot]|[a popped balloon]|[a fire engine]',
      'The small shoot got more sun and more rain.|[a tall flower]|[a broken cup]|[a muddy dog]',
      'The caterpillar ate and ate. Then it hung under a twig.|[a chrysalis]|[a sandcastle]|[a whole apple]',
      'The chrysalis started to shake and open.|[a butterfly]|[a cat up a tree]|[a snowman]',
      'The hen sat on her egg to keep it warm.|[an egg with a crack]|[a cake in the oven]|[a flat balloon]',
    ] },
    { id: 'make', ask: 'What might happen next?', tip: 'Think about what they are making.', lines: [
      'Mia mixed the eggs, the milk and the flour.|[a cake in the oven]|[a boy with a plaster]|[a bird flies away]',
      'Tama put sand in his bucket. He tipped it over.|[a sandcastle]|[a dog in the bath]|[a girl reads a book]',
      'Tama made one big ball of snow. He put a small one on top.|[a snowman]|[children in a pool]|[a spilt drink]',
      'Mia put one more block on top. The tower went wobble!|[blocks all over the floor]|[a tall flower]|[an egg in a nest]',
      'Mia had a flat balloon. She blew and blew.|[a big round balloon]|[a bitten apple]|[a hole in the garden]',
    ] },
    { id: 'out', ask: 'What might happen next?', tip: 'Think about where they are.', lines: [
      'The children stood at the bus stop. A bus came.|[children on a bus]|[a cake in the oven]|[a boy asleep in bed]',
      'There was smoke at the old house. Dad rang for help.|[a fire engine]|[a girl opens a present]|[a snowman]',
      'Tama’s sandcastle was by the sea. A big wave came.|[a wave on the sandcastle]|[a cat up a tree]|[a spilt drink]',
      'Tama had an ice cream. The top began to tip.|[ice cream on the ground]|[a boy flies a kite]|[a chrysalis]',
      'The dog jumped in the mud. He rolled and rolled.|[a muddy dog]|[a boy flies a kite]|[a girl reads a book]',
    ] },
    { id: 'after', ask: 'What might happen next?', tip: 'Think about what comes after that.', lines: [
      'The dog was muddy. Dad filled the bath.|[a dog in the bath]|[a flat balloon]|[a cat up a tree]',
      'The dog got out of the bath. Dad had a towel.|[a clean dog in a towel]|[a muddy dog]|[a popped balloon]',
      'Mia had a red apple. She opened her mouth wide.|[a bitten apple]|[a small shoot]|[a fire engine]',
      'The cake was baked. It was Tama’s birthday!|[a cake with candles]|[mixing in a bowl]|[a broken cup]',
      'Tama bit the apple. He ate and ate.|[an apple core]|[a whole apple]|[a sandcastle]',
    ] },
  ],
};
