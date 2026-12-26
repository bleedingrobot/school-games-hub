import type { BankSkill } from '../bank';

/** RS.6M.CMP.TXT.P1: Poems and stories */
export const POEM_STORY_6M: BankSkill = {
  id: 'poem-story-6m',
  help: { title: 'Listen for the parts', steps: ['Who is in it?', 'What do they do?', 'Do any words rhyme?'] },
  texts: {
    goat: 'A goat in a coat ¶ sat down in a boat. ¶ Splash went the sea ¶ all over his coat!',
    frog: 'Hop, hop, hop, little frog. ¶ Hop, hop, hop, over the log. ¶ Hop, hop, hop, home in the fog.',
    star: 'I can see a star. ¶ It is up so far. ¶ I wave to the star ¶ from the back of the car.',
    duck: 'Duck sang to the moon. ¶ Quack, quack, quack! ¶ “Come and swim soon!” ¶ Quack, quack, quack!',
    rain: 'Drip, drop, on the tap. ¶ Drip, drop, on my cap. ¶ Drip, drop, in my lap. ¶ I go in for a nap.',
    kiwi: 'Kiwi looked for worms in the dark. Dig, dig, dig! Up came a big fat worm. “Yum!” said Kiwi.',
    hen: 'Hen sat on her eggs. She sat and sat and sat. Crack! Out came three fluffy chicks.',
    bus: 'Nana and Wiremu got on the big red bus. “Beep, beep!” it went. They got off at the beach.',
    dog: 'Pip the dog was muddy. Splash! Into the tub he went. Shake, shake! Now Dad was muddy too.',
    ant: 'Ant had a crumb. It was too heavy. “Help!” said Ant. Her sister came, and they took it home.',
  },
  readTexts: true,
  types: [
    { id: 'rhyme', ask: '', tip: 'Words that rhyme sound the same at the end.', lines: [
      'goat: Which word rhymes with “goat”?|boat|sea|down',
      'frog: Which word rhymes with “frog”?|log|hop|home',
      'star: Which word rhymes with “star”?|car|wave|back',
      'duck: Which word rhymes with “moon”?|soon|swim|sang',
      'rain: Which word rhymes with “cap”?|lap|drop|go',
    ] },
    { id: 'who', ask: '', tip: 'Listen for the names of the people or animals.', lines: [
      'goat: Who sat in the boat?|a goat|a dog|a girl',
      'duck: Who sang in this poem?|Duck|the moon|a frog',
      'bus: Who went on the bus with Nana?|Wiremu|Mum|Pip',
      'dog: Who is Pip?|a dog|a cat|a boy',
      'ant: Who helped Ant?|her sister|her mum|a bee',
    ] },
    { id: 'where', ask: '', tip: 'Listen for the place.', lines: [
      'goat: Where did the goat sit?|in a boat|in a car|on a log',
      'frog: Where is the frog going?|home|to the shop|to school',
      'star: Where is the child in this poem?|in a car|in bed|on a bus',
      'rain: Where did the first drips land?|on the tap|on a cap|in a lap',
      'bus: Where did they get off the bus?|at the beach|at the zoo|at the shop',
    ] },
    { id: 'does', ask: '', tip: 'Think about what they do or want.', lines: [
      'star: What does the child do?|waves at the star|draws the star|sings to the star',
      'duck: What does Duck want the moon to do?|swim|sing|sleep',
      'kiwi: What did Kiwi look for?|worms|eggs|leaves',
      'dog: What made Dad muddy?|Pip shook.|Dad fell over.|Dad dug a hole.',
      'ant: What did Ant want to take home?|a crumb|a leaf|an egg',
    ] },
    { id: 'ending', ask: '', tip: 'Listen again to the last part.', lines: [
      'goat: What got wet at the end?|his coat|his hat|his book',
      'kiwi: What did Kiwi say at the end?|Yum!|Help!|Oh no!',
      'hen: Who came out at the end?|chicks|ducks|frogs',
      'dog: Who was muddy too at the end?|Dad|Mum|Nana',
      'ant: How does the story end?|They go home.|They eat lunch.|They get lost.',
    ] },
    { id: 'title', ask: '', tip: 'A good name tells what it is all about.', lines: [
      'frog: Which name fits this poem?|Hop Home, Frog|Frog Has Lunch|Frog Gets a Hat',
      'star: Which name fits this poem?|My Far Star|My New Bike|The Red Car',
      'rain: Which name fits this poem?|Drip, Drop|A Hot Day|My Lost Cap',
      'hen: Which name fits this story?|Hen’s New Chicks|Hen Gets Lost|Hen and the Duck',
      'bus: Which name fits this story?|A Bus Ride|Nana Gets a Cat|The Lost Bag',
    ] },
    { id: 'again', ask: '', tip: 'Listen for a word that comes back again and again.', lines: [
      'frog: Which word do we hear the most?|hop|frog|log',
      'duck: Which word do we hear the most?|quack|moon|swim',
      'rain: Which word do we hear three times?|drip|tap|nap',
      'kiwi: Which word do we hear three times?|dig|big|dark',
      'hen: Which word do we hear the most?|sat|eggs|chicks',
    ] },
    { id: 'like', ask: '', tip: 'Listen for words that tell you what it is like.', lines: [
      'kiwi: What was the worm like?|big and fat|long and thin|small and red',
      'hen: What were the chicks like?|fluffy|muddy|sleepy',
      'bus: What was the bus like?|big and red|old and green|small and blue',
      'dog: What was Pip like at the start?|muddy|clean|sleepy',
      'ant: What was the crumb like?|heavy|hot|wet',
    ] },
  ],
};
