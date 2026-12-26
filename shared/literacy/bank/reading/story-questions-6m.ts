import type { BankSkill } from '../bank';

/** RS.6M.CMP.STR.P1: Questions about a story */
export const STORY_QUESTIONS_6M: BankSkill = {
  id: 'story-questions-6m',
  help: { title: 'Use what you know', steps: ['Listen to the story.', 'Think of what you know.', 'Put the two together.'] },
  texts: {
    puddle: 'Splash! Tama jumped in every puddle. “Ha ha!” he said. Water ran into his boots. Mum got a towel.',
    sand: 'Ana dug in the sand and filled her bucket. A wave came in. Dad put up the umbrella and got the sunscreen.',
    pyjamas: 'Leo put on his pyjamas and got under the blankets. The moon was up. Dad read to him. Leo’s eyes shut.',
    candles: 'Nana lit five candles. Everyone sang to Ruby. Ruby grinned, took a big breath and blew.',
    mittens: 'Nīkau rolled a big white ball. He put a small one on top and gave it a hat. His mittens were icy.',
    paw: 'Jess took her cat out of its box. It cried and held up its paw. “I can fix that,” said Doctor Kim.',
    bell: 'Ding! went the bell. Kiri hung up her bag and sat on the mat. “Good morning, Room One,” said Mr Lee.',
    truck: 'Nee-naw, nee-naw! A big red truck went by with its ladder on top. All the cars moved over.',
    list: 'Dad had a list and a trolley. Sina got the milk and apples. Beep, beep! Dad paid the man.',
    nest: '“Shh!” said Dad. He held Mei up to see the nest. Three blue eggs! The mother bird was close by. Mei smiled.',
  },
  readTexts: true,
  types: [
    { id: 'place', ask: '', tip: 'What do you see and hear there?', lines: [
      'sand: Where are Ana and Dad?|at the beach|at school|at the shop',
      'pyjamas: Where is Leo?|in bed|in the car|in the bath',
      'mittens: Where is Nīkau?|outside|in bed|in the bath',
      'bell: Where is Kiri?|at school|at the beach|at home',
      'list: Where are Dad and Sina?|at a shop|at a farm|at the park',
    ] },
    { id: 'when', ask: '', tip: 'Think about the time of day and the weather.', lines: [
      'puddle: What was the weather before this?|rainy|snowy|hot and dry',
      'sand: What is the weather like?|sunny|snowy|foggy',
      'pyjamas: When does this story happen?|at night|at lunchtime|after breakfast',
      'mittens: What is the weather like?|snowy|hot|warm and wet',
      'bell: When does this story happen?|in the morning|at dinner time|at bedtime',
    ] },
    { id: 'feeling', ask: '', tip: 'Think how you would feel.', lines: [
      'puddle: How does Tama feel?|happy|sad|cross',
      'pyjamas: How does Leo feel?|sleepy|cross|hungry',
      'candles: How does Ruby feel?|happy|scared|cross',
      'paw: How does the cat feel?|sore|happy|sleepy',
      'nest: How does Mei feel?|happy|sad|cross',
    ] },
    { id: 'who', ask: '', tip: 'Think about what they do and say.', lines: [
      'candles: Who is having a birthday?|Ruby|Nana|Dad',
      'paw: Who is Doctor Kim?|a vet|a teacher|a cook',
      'bell: Who is Mr Lee?|a teacher|a farmer|a bus driver',
      'truck: Who is in the red truck?|firefighters|children|farmers',
      'list: Who is the man Dad paid?|a shop worker|a teacher|a doctor',
    ] },
    { id: 'why', ask: '', tip: 'Think about what it is for.', lines: [
      'puddle: Why did Mum get a towel?|to dry Tama|to play a game|to make a bed',
      'sand: Why did Dad put up the umbrella?|to make shade|to stop rain|to dig a hole',
      'paw: Why did Jess take her cat there?|It was hurt.|It was hungry.|It was new.',
      'truck: Why did the cars move over?|to let it past|to have a race|to get washed',
      'nest: Why did Dad say “shh”?|A bird was near.|Mum was asleep.|Mei was cross.',
    ] },
    { id: 'doing', ask: '', tip: 'What do people do in a place like that?', lines: [
      'sand: What could Ana be making?|a sandcastle|a cake|a snowman',
      'pyjamas: What is Leo about to do?|go to sleep|go to school|have lunch',
      'candles: What day is it for Ruby?|her birthday|a school day|a rainy day',
      'bell: What is Kiri there to do?|learn|swim|sleep',
      'list: What are Dad and Sina doing?|getting food|making lunch|picking fruit',
    ] },
    { id: 'thing', ask: '', tip: 'Put the clues together and make a picture in your head.', lines: [
      'candles: What are the candles on?|a cake|a boat|a tree',
      'mittens: What did Nīkau make?|a snowman|a cake|a sandcastle',
      'truck: What is the red truck?|a fire engine|a milk truck|a bus',
      'list: What did Dad write on his list?|food to buy|names of friends|a story',
      'nest: What could be inside the eggs?|baby birds|baby cats|baby fish',
    ] },
    { id: 'need', ask: '', tip: 'What would help them?', lines: [
      'puddle: What does Tama need now?|dry socks|sunscreen|a cold drink',
      'mittens: What would warm Nīkau up?|a hot drink|an ice block|a cold swim',
      'paw: What could the cat need?|a bandage|a shoe|a hat',
      'truck: What could the truck’s crew need?|water|milk|sand toys',
      'nest: What do the eggs need?|to stay warm|to get washed|to be painted',
    ] },
  ],
};
