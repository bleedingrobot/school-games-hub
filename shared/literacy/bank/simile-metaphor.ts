import type { BankSkill } from './bank';

export const SIMILE_METAPHOR: BankSkill = {
  id: 'simile-metaphor',
  help: { title: 'Similes and metaphors compare things', steps: ['A simile uses like or as.', 'A metaphor says one thing is another thing.', 'Both help you picture it.'] },
  types: [
    { id: 'pick-simile', ask: '', tip: 'Look for like or as used to compare two different things.', lines: [
      'Which one is a simile?|as quick as a fantail|a quick fantail|the fantail is quick',
      'Which one is a simile?|white like snow|very white snow|the snow is white',
      'Which one is a simile?|as brave as a lion|a brave lion|the lion is brave',
      'Which one is a simile?|loud like a drum|a very loud drum|the drum is loud',
      'Which one is a simile?|as light as a feather|a light feather|the feather fell',
      'Which one is a simile?|as cold as ice|icy cold drinks|the ice is cold',
    ] },
    { id: 'pick-metaphor', ask: '', tip: 'A metaphor says it is that thing, without like or as.', lines: [
      'Which one is a metaphor?|The moon is a silver coin.|The moon is like a coin.|The moon is bright.',
      'Which one is a metaphor?|Our room is a beehive.|Our room is like a hive.|Our room is busy.',
      'Which one is a metaphor?|The snow is a white rug.|The snow is like a rug.|The snow is deep.',
      'Which one is a metaphor?|My brother is a monkey.|He climbs like a monkey.|My brother can climb.',
      'Which one is a metaphor?|The stars are tiny lamps.|The stars shine like lamps.|The stars are far away.',
      'Which one is a metaphor?|My feet are ice blocks.|My feet are as cold as ice.|My feet are very cold.',
    ] },
    { id: 'compared-simile', ask: '', tip: 'Find like or as. What comes after it?', lines: [
      '“Her smile was as bright as the sun.” What is her smile compared to?|the sun|a lamp|a star',
      '“The puppy’s fur is as soft as silk.” What is the fur compared to?|silk|wool|a cloud',
      '“The waves roared like lions.” What are the waves compared to?|lions|bears|thunder',
      '“Tama swims like a dolphin.” What is Tama compared to?|a dolphin|a fish|a seal',
      '“The clouds looked like candyfloss.” What are the clouds compared to?|candyfloss|cotton wool|sheep',
      '“Nan’s hug is as warm as toast.” What is the hug compared to?|toast|a blanket|soup',
    ] },
    { id: 'compared-metaphor', ask: '', tip: 'What does the sentence say the first thing is?', lines: [
      '“The moon is a silver coin.” What is the moon compared to?|a coin|a ball|a plate',
      '“The road was a black ribbon.” What is the road compared to?|a ribbon|a snake|a river',
      '“Dad is a big teddy bear.” What is Dad compared to?|a teddy bear|a giant|a pillow',
      '“The sun is a golden ball.” What is the sun compared to?|a ball|a coin|a lamp',
      '“The lake was a shiny mirror.” What is the lake compared to?|a mirror|a window|a plate',
    ] },
    { id: 'name-it', ask: 'What is this?', tip: 'Is it “like” something or “as” something, or does it say it “is” that thing?', lines: [
      '“The snow was like a soft blanket.”|a simile|a metaphor',
      '“The snow was a soft blanket.”|a metaphor|a simile',
      '“My sister is as busy as a bee.”|a simile|a metaphor',
      '“The classroom was a zoo.”|a metaphor|a simile',
      '“The kite danced like a butterfly.”|a simile|a metaphor',
      '“Grandad’s shed is a treasure chest.”|a metaphor|a simile',
    ] },
    { id: 'finish', ask: 'Which word finishes the simile?', tip: 'Which thing is well known for being like that?', lines: [
      'as cold as __|ice|soup|toast',
      'as slow as a __|snail|rocket|hare',
      'as light as a __|feather|brick|truck',
      'as busy as a __|bee|log|rock',
      'as quiet as a __|mouse|drum|siren',
      'as flat as a __|pancake|ball|hill',
    ] },
    { id: 'meaning-simile', ask: 'What does this mean?', tip: 'Think about what the second thing is like.', lines: [
      '“Sione ran like the wind.”|He ran very fast|He got very cold|He ran in a storm',
      '“Ana slept like a log.”|She slept very deeply|She slept on wood|She slept outside',
      '“The twins are like two peas in a pod.”|They look much the same|They like eating peas|They are small and green',
      '“The bath was like ice.”|It was very cold|It was very slippery|It was frozen solid',
      '“Rua was as still as a statue.”|Rua did not move|Rua was made of stone|Rua stood in a park',
    ] },
    { id: 'meaning-metaphor', ask: 'What does this mean?', tip: 'It is not really that thing. What do the two share?', lines: [
      '“Mia is a fish in the water.”|She swims well|She has scales|She eats worms',
      '“Our hall was an oven.”|It was very hot|It was used for baking|It was shaped like a box',
      '“Koro is a walking library.”|He knows many things|He carries lots of books|He works in a library',
      '“The baby is a little angel.”|The baby is very good|The baby has wings|The baby can fly',
      '“My bag is a brick today.”|It is very heavy|It is red and square|It is made of clay',
    ] },
  ],
};
