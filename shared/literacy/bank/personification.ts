import type { BankSkill, BankType } from './bank';

const WHAT = { ask: 'What is this?' } satisfies Partial<BankType>;
const PERSON = 'personification|a simile|a metaphor';
const SIMILE = 'a simile|a metaphor|personification';
const METAPHOR = 'a metaphor|a simile|personification';

export const PERSONIFICATION: BankSkill = {
  id: 'personification',
  help: { title: 'Simile, metaphor or personification?', steps: ['A simile says something is like, or as, something else.', 'A metaphor says something is something else.', 'Personification makes a thing act like a person.'] },
  types: [
    { id: 'person-weather', ...WHAT, tip: 'Is the weather or sky doing something a person does?', lines: [
      `“The wind whispered in the trees.”|${PERSON}`, `“The sun smiled down on us.”|${PERSON}`, `“The rain tapped on my window.”|${PERSON}`,
      `“The clouds chased each other.”|${PERSON}`, `“The thunder grumbled all night.”|${PERSON}`, `“The moon peeped over the hill.”|${PERSON}`,
    ] },
    { id: 'person-things', ...WHAT, tip: 'Can this thing really do that, or only a person?', lines: [
      `“My alarm clock yelled at me.”|${PERSON}`, `“The old gate groaned.”|${PERSON}`, `“The kettle sang in the kitchen.”|${PERSON}`,
      `“The flowers danced in the garden.”|${PERSON}`, `“The last cookie called my name.”|${PERSON}`, `“The car coughed and then stopped.”|${PERSON}`,
    ] },
    { id: 'like', ...WHAT, tip: 'Find the word that joins the two things. What does it tell you?', lines: [
      `“The lake was like glass.”|${SIMILE}`, `“He swims like a fish.”|${SIMILE}`, `“Her smile was like sunshine.”|${SIMILE}`,
      `“The snow fell like feathers.”|${SIMILE}`, `“The puppy’s fur felt like silk.”|${SIMILE}`, `“The stars shone like diamonds.”|${SIMILE}`,
    ] },
    { id: 'as-as', ...WHAT, tip: 'Look for the word as used twice. What are the two things doing?', lines: [
      `“The pillow was as soft as a cloud.”|${SIMILE}`, `“Dad is as strong as an ox.”|${SIMILE}`, `“The ice was as smooth as butter.”|${SIMILE}`,
      `“My feet were as cold as ice blocks.”|${SIMILE}`, `“The baby was as quiet as a mouse.”|${SIMILE}`, `“The bag was as light as a feather.”|${SIMILE}`,
    ] },
    { id: 'meta-people', ...WHAT, tip: 'Is a person said to be something else, with no joining word?', lines: [
      `“My little brother is a tornado.”|${METAPHOR}`, `“Our goalie is a brick wall.”|${METAPHOR}`, `“Nana is a walking library.”|${METAPHOR}`,
      `“Mia is a busy bee today.”|${METAPHOR}`, `“Dad is a bear in the mornings.”|${METAPHOR}`, `“My friend Ana is a shining star.”|${METAPHOR}`,
    ] },
    { id: 'meta-things', ...WHAT, tip: 'Is one thing said to really be another thing?', lines: [
      `“The classroom was a zoo.”|${METAPHOR}`, `“The moon was a silver coin.”|${METAPHOR}`, `“The road was a long black ribbon.”|${METAPHOR}`,
      `“The hot car was an oven.”|${METAPHOR}`, `“Snow is a white blanket.”|${METAPHOR}`, `“The city lights were a sea of gold.”|${METAPHOR}`,
    ] },
    { id: 'pick', ask: '', tip: 'Check for like or as, for something that is something else, or for a thing acting like a person.', lines: [
      'Which one is a simile?|The cat ran like the wind.|The cat is a rocket.|The wind chased the cat.',
      'Which one is a metaphor?|The pool was a warm bath.|The pool was like a bath.|The pool called to us.',
      'Which one is personification?|The leaves waved goodbye.|The leaves were like stars.|The leaves were gold coins.',
      'Which one is a simile?|Jo is as brave as a lion.|Jo is a lion.|Jo has a red bag.',
      'Which one is a metaphor?|The baby is an angel.|The baby sleeps like a log.|The baby has tiny toes.',
      'Which one is personification?|The waves clapped for us.|The waves were like hills.|The waves were very big.',
    ] },
    { id: 'compared', ask: 'What is it compared to?', tip: 'Find the thing being talked about. What picture does the writer give it?', lines: [
      '“The sun was a golden ball.”|a golden ball|the sky|a warm day',
      '“Ben ran like a cheetah.”|a cheetah|a race|a track',
      '“The fog was a grey blanket.”|a grey blanket|a cold morning|a tall hill',
      '“Her eyes sparkled like jewels.”|jewels|glasses|tears',
      '“The hill was as steep as a ladder.”|a ladder|a path|a mountain bike',
      '“The library was a treasure chest.”|a treasure chest|a quiet room|a pile of books',
    ] },
  ],
};
