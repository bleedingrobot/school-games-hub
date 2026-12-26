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
    ], whys: [
      'A cracking egg means a chick is coming out.',
      'Dogs like to chase a ball and get it.',
      'A cat often climbs a tree to get away.',
      'A bird flies off when a cat creeps close.',
      'Dogs dig holes, often to bury a bone.',
    ] },
    { id: 'weather', ask: 'What might happen next?', tip: 'Think what people and things do in that weather.', lines: [
      'Dark clouds came. Drip, drip, drip!|[a girl under an umbrella]|[a sandcastle]|[children in a pool]',
      'The sun came out. It shone on the snowman all day.|[a melted snowman]|[a cake in the oven]|[a big ball of snow]',
      'It was cold outside. Mia wanted to go out and play.|[a girl puts on a coat]|[children in a pool]|[a flat balloon]',
      'It was a hot day. The children put on their togs.|[children in a pool]|[a big ball of snow]|[a girl puts on a coat]',
      'The wind blew hard. Tama ran up the hill with his kite.|[a boy flies a kite]|[a boy asleep in bed]|[a cake with candles]',
    ], whys: [
      'Drips mean rain, and an umbrella keeps you dry.',
      'Warm sun makes snow melt.',
      'When it is cold, you put on a coat.',
      'Togs are for swimming, and a pool cools you down.',
      'A strong wind is just right for a kite.',
    ] },
    { id: 'uh-oh', ask: 'What might happen next?', tip: 'Think about what could go wrong.', lines: [
      'The cup was on the edge of the table. The cat bumped it.|[a broken cup]|[a tall flower]|[a boy flies a kite]',
      'Tama ran too fast. He fell and cut his knee.|[a boy with a plaster]|[a cake with candles]|[a bird flies away]',
      'The balloon got bigger and bigger. It touched a pin.|[a popped balloon]|[a whole apple]|[a muddy dog]',
      'Mia reached for the salt. Her arm hit her glass.|[a spilt drink]|[a boy flies a kite]|[a snowman]',
      'Tama tripped with his ice cream in his hand.|[ice cream on the ground]|[a sandcastle]|[a cake in the oven]',
    ], whys: [
      'A cup that falls off a table can break.',
      'A cut knee needs a plaster.',
      'A sharp pin makes a balloon pop.',
      'A glass that gets hit can tip over.',
      'If you trip, your ice cream can drop.',
    ] },
    { id: 'home', ask: 'What might happen next?', tip: 'Think about what you do at home.', lines: [
      'Tama yawned. He got into his bed.|[a boy asleep in bed]|[a boy flies a kite]|[children on a bus]',
      'Tama had his tea. Soon it was time for bed.|[a boy brushes his teeth]|[filling a bucket]|[a big ball of snow]',
      'Tama was very hungry. He got out the bread.|[a boy eats a sandwich]|[a boy with a plaster]|[a flat balloon]',
      'Mia found her new book. She sat down in her chair.|[a girl reads a book]|[a girl under an umbrella]|[a girl puts on a coat]',
      'It was Mia’s birthday. Nana gave her a big box.|[a girl opens a present]|[a sandcastle]|[a fire engine]',
    ], whys: [
      'He is yawning and in bed, so he will sleep.',
      'People brush their teeth before bed.',
      'He is hungry and has bread to eat.',
      'She has a book and sits down to read it.',
      'You open a birthday box to see inside.',
    ] },
    { id: 'grow', ask: 'What might happen next?', tip: 'Think about how things grow and change.', lines: [
      'The seed was in the soil. Mia gave it water every day.|[a small shoot]|[a popped balloon]|[a fire engine]',
      'The small shoot got more sun and more rain.|[a tall flower]|[a broken cup]|[a muddy dog]',
      'The caterpillar ate and ate. Then it hung under a twig.|[a chrysalis]|[a sandcastle]|[a whole apple]',
      'The chrysalis started to shake and open.|[a butterfly]|[a cat up a tree]|[a snowman]',
      'The hen sat on her egg to keep it warm.|[an egg with a crack]|[a cake in the oven]|[a flat balloon]',
    ], whys: [
      'A watered seed sends up a small shoot.',
      'Sun and rain help a shoot grow into a flower.',
      'A caterpillar turns into a chrysalis.',
      'A butterfly comes out of a chrysalis.',
      'A warm egg will crack as the chick grows.',
    ] },
    { id: 'make', ask: 'What might happen next?', tip: 'Think what they are doing. How will it look next?', lines: [
      'Mia mixed the eggs, the milk and the flour.|[a cake in the oven]|[a boy with a plaster]|[a bird flies away]',
      'Tama put sand in his bucket. He tipped it over.|[a sandcastle]|[a dog in the bath]|[a girl reads a book]',
      'Tama made one big ball of snow. He put a small one on top.|[a snowman]|[children in a pool]|[a spilt drink]',
      'Mia put one more block on top. The tower went wobble!|[blocks all over the floor]|[a tall flower]|[an egg in a nest]',
      'Mia had a flat balloon. She blew and blew.|[a big round balloon]|[a bitten apple]|[a hole in the garden]',
    ], whys: [
      'Eggs, milk and flour can make a cake.',
      'A tipped bucket of sand makes a castle shape.',
      'Two balls of snow stacked up make a snowman.',
      'A wobbling tower is about to fall down.',
      'Blowing air in makes a balloon big and round.',
    ] },
    { id: 'out', ask: 'What might happen next?', tip: 'Think what is going on now. What will it lead to?', lines: [
      'The children stood at the bus stop. A bus came.|[children on a bus]|[a cake in the oven]|[a boy asleep in bed]',
      'There was smoke at the old house. Dad rang for help.|[a fire engine]|[a girl opens a present]|[a snowman]',
      'Tama’s sandcastle was by the sea. A big wave came.|[a wave on the sandcastle]|[a cat up a tree]|[a spilt drink]',
      'Tama had an ice cream. The top began to tip.|[ice cream on the ground]|[a boy flies a kite]|[a chrysalis]',
      'The dog jumped in the mud. He rolled and rolled.|[a muddy dog]|[a boy flies a kite]|[a girl reads a book]',
    ], whys: [
      'People wait at bus stops to get on.',
      'Smoke can mean fire, so a fire engine comes.',
      'A big wave will wash over the sand.',
      'If the top tips, it will fall down.',
      'Rolling in mud makes a dog muddy.',
    ] },
    { id: 'after', ask: 'What might happen next?', tip: 'Picture it like a film. What comes next?', lines: [
      'The dog was muddy. Dad filled the bath.|[a dog in the bath]|[a flat balloon]|[a cat up a tree]',
      'The dog got out of the bath. Dad had a towel.|[a clean dog in a towel]|[a muddy dog]|[a popped balloon]',
      'Mia had a red apple. She opened her mouth wide.|[a bitten apple]|[a small shoot]|[a fire engine]',
      'The cake was baked. It was Tama’s birthday!|[a cake with candles]|[mixing in a bowl]|[a broken cup]',
      'Tama bit the apple. He ate and ate.|[an apple core]|[a whole apple]|[a sandcastle]',
    ], whys: [
      'The bath is filled to wash the muddy dog.',
      'The towel dries the dog after his bath.',
      'She opens wide to bite the apple.',
      'A birthday cake gets candles.',
      'When you eat it all, only the core is left.',
    ] },
  ],
};
