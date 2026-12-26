import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Rhymes and sound words */
export const SOUND_WORDS: BankSkill = {
  id: 'sound-words',
  help: { title: 'Fun with sounds', steps: ['Rhyming words match from the vowel sound to the end.', 'Some words start the same. Some sound like a noise.', 'A simile says one thing is like another.'] },
  types: [
    { id: 'same-start', ask: '', tip: 'Listen to the first sound of each word.', lines: [
      'Which one has words that all start the same?|Silly Sam sang.|It was very cold.|The dog ran off.',
      'Which one has lots of the same first sound?|Big blue balls bounce.|The sky is so grey.|We all went home.',
      'Which one starts every word the same way?|Tiny Tama tiptoed.|Tama ran up a hill.|He was very quiet.',
      'In which one do all the words start alike?|Five fat frogs.|Three green birds.|Two little fish.',
      'Which one has words that begin with one sound?|Mum makes muffins.|Dad bakes a cake.|We like warm bread.',
    ], whys: [
      'Silly, Sam and sang all start with a hiss.',
      'Big, blue, balls and bounce all start with “b”.',
      'Tiny, Tama and tiptoed all start with “t”.',
      'Five, fat and frogs all start with “f”.',
      'Mum, makes and muffins all start with “m”.',
    ] },
    { id: 'noise-word', ask: '', tip: 'Say each word. Which one sounds like the thing you would hear?', lines: [
      'Which word sounds like a noise?|splash|blue|river',
      'Which word copies a sound?|bang|box|red',
      'Which one is a noise word?|buzz|bee|wing',
      'Which word sounds like what you hear?|crunch|apple|green',
      'Which of these is a sound word?|pop|cup|hat',
    ], whys: [
      'Splash sounds like something hitting water.',
      'Bang sounds like a sudden loud hit.',
      'Buzz sounds like the noise a bee makes.',
      'Crunch sounds like biting something crisp.',
      'Pop sounds like a bubble bursting.',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say both words. Take off the start. Same rest?', lines: [
      'Which word rhymes with “cake”?|lake|cat|park',
      'Which word rhymes with “night”?|kite|nine|nest',
      'Which word rhymes with “sheep”?|jeep|ship|shell',
      'Which word rhymes with “rain”?|train|rat|rose',
      'Which word rhymes with “bed”?|head|bad|bid',
    ], whys: [
      'Cake and lake both end with “ake”.',
      'Night and kite end with the same sound.',
      'Sheep and jeep both end with “eep”.',
      'Rain and train both end with “ain”.',
      'Bed and head end with the same sound.',
    ] },
    { id: 'which-noise', ask: 'Which noise fits?', tip: 'Think about what you would hear.', lines: [
      'A bee goes __ past my ear.|buzz|splash|ding',
      'The door shut with a __.|bang|moo|tweet',
      'The duck said __ at the pond.|quack|woof|moo',
      'Rain went __ on the roof.|pitter patter|cock a doodle|meow meow',
      'The little bell went __.|ting|splat|growl',
    ], whys: [
      'Bees make a buzzing sound.',
      'A door shutting hard goes bang.',
      'Ducks say quack.',
      'Rain makes lots of light, quick taps.',
      'A little bell makes a high, clear sound.',
    ] },
    { id: 'rhyme-line', ask: 'Which word finishes the rhyme?', tip: 'Which choice rhymes with a word in the line?', lines: [
      'I saw a cat who wore a __.|hat|coat|scarf',
      'The little frog sat on a __.|log|rock|leaf',
      'We sat up late to see the moon, and ate our porridge with a __.|spoon|fork|ladle',
      'A fox was hiding in a __.|box|bag|bush',
      'There is a snail inside my __.|pail|cup|boot',
    ], whys: [
      'Hat rhymes with cat.',
      'Log rhymes with frog.',
      'Spoon rhymes with moon.',
      'Box rhymes with fox.',
      'Pail rhymes with snail.',
    ] },
    { id: 'simile-end', ask: 'Which word finishes it best?', tip: 'Think of something that is well known for being this way.', lines: [
      'The water was as cold as __.|ice|soup|toast',
      'The baby’s skin was as soft as __.|silk|bark|gravel',
      'He was as quiet as a __.|mouse|drum|truck',
      'The box was as heavy as a __.|boulder|feather|bubble',
      'Mei ran as fast as the __.|wind|snail|fence',
    ], whys: [
      'Ice is well known for being very cold.',
      'Silk is smooth, soft cloth.',
      'A mouse makes hardly any noise.',
      'A boulder is a huge, very heavy rock.',
      'The wind can rush along very fast.',
    ] },
    { id: 'find-simile', ask: '', tip: 'Look for one thing being compared to another with “like” or “as”.', lines: [
      'Which one says a thing is like something else?|Her eyes shone like stars.|Her eyes are dark brown.|She likes to see stars.',
      'Which one compares one thing with another?|The cloud was like a sheep.|I like to look at sheep.|The cloud was big and white.',
      'Which one is a simile?|He swims like a fish.|He likes to eat fish.|He swims after school.',
      'Which one paints a picture by comparing?|The sun is like a gold coin.|The sun is up in the sky.|I would like some sun.',
      'Which one says how warm by comparing?|My bed is as warm as toast.|My bed is by the window.|I had warm toast in bed.',
    ], whys: [
      'Her eyes are compared to stars, using “like”.',
      'The cloud is compared to a sheep, using “like”.',
      'His swimming is compared to a fish’s.',
      'The sun is compared to a gold coin.',
      'The bed’s warmth is compared to toast, using “as”.',
    ] },
    { id: 'add-start', ask: 'Which word starts like the others?', tip: 'Say the first word of the sentence and listen to how it begins.', lines: [
      'Busy Ben bought a __.|balloon|kite|drum',
      'Cool cats can __.|cook|jump|sing',
      'Lazy Leo likes __.|lemons|apples|grapes',
      'Wiggly worms went __.|west|north|home',
      'Poor Priya packed a __.|pear|sock|hat',
    ], whys: [
      'Balloon starts like Busy, Ben and bought.',
      'Cook starts like Cool, cats and can.',
      '“Lemons” starts like Lazy, Leo and likes.',
      'West starts like Wiggly, worms and went.',
      'Pear starts like Poor, Priya and packed.',
    ] },
  ],
};
