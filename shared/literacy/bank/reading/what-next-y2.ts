import type { BankSkill } from '../bank';

/** RS.Y2.CMP.STR.P2: What might happen next? Year 2 */
export const WHAT_NEXT_Y2: BankSkill = {
  id: 'what-next-y2',
  help: { title: 'Guess what comes next', steps: ['Read what the text tells you.', 'Think about what you know.', 'Pick what fits both.'] },
  texts: {
    washing: 'The sky went dark and the wind blew. Sione’s clean washing was out on the line. He put down his book and jumped up.',
    iceblock: 'Ella had a big ice block. The sun was hot. Ella stopped to pat a dog. She patted it for a long, long time.',
    tower: 'Kahu made a tall tower of blocks. It began to lean. Then his baby sister crawled up and gave it a push.',
    togs: 'Moana put on her togs and sunscreen. Dad got the car keys. “We need the bucket and spade too!” he said with a grin.',
    cat: 'The cat sat by the fridge. “Meow! Meow!” she said. Arlo looked at her bowl. There was nothing in it.',
    ducks: 'On Monday one duck was at the pond. On Tuesday there were two ducks. On Wednesday there were three. Now it is Thursday.',
    drum: 'Grandad was asleep in his chair. Tess and Nīkau crept past him. Then Nīkau bumped into the drum. BOOM!',
    newgirl: 'It was Zara’s first day at a new school. She sat alone at lunch. Then a girl came up with a ball and gave her a big smile.',
    seeds: 'Leo put seeds in a pot. Each day he gave them water. Today he saw a tiny green dot in the soil.',
    bike: 'Dad’s car would not start. The bus had gone. School was not far. Ben looked at his bike by the door.',
  },
  types: [
    { id: 'event', ask: '', tip: 'Think about what the last sentence could lead to.', lines: [
      'iceblock: What might happen next?|The ice block melts.|The ice block gets harder.|The dog gets too cold.',
      'tower: What might happen next?|The blocks fall down.|The tower gets taller.|The baby builds a tower.',
      'ducks: What might happen on Thursday?|Four ducks are there.|Two ducks are there.|No ducks are there.',
      'drum: What might happen next?|Grandad wakes up.|Tess goes to sleep.|Nīkau hides the chair.',
      'seeds: What might happen next?|A plant grows.|The seeds dry up.|The dot turns into a bug.',
    ] },
    { id: 'action', ask: '', tip: 'Think about what you would do if you were there.', lines: [
      'washing: What might Sione do next?|bring in the washing|hang out more washing|read his book again',
      'tower: What might Kahu do next?|pick up the blocks|put one more on top|push the tower too',
      'cat: What might Arlo do next?|feed the cat|wash the cat|shut the cat out',
      'newgirl: What might Zara do next?|play with the girl|take the ball home|sit by herself',
      'bike: What might Ben do next?|ride to school|wait for the bus|get in the car',
    ] },
    { id: 'say', ask: '', tip: 'Think about what is going on, then what fits.', lines: [
      'washing: What might Sione say next?|“I hope it stays dry!”|“This sun is so hot!”|“I like this book.”',
      'tower: What might Kahu say next?|“Oh no, my tower!”|“Look how tall it is!”|“Who made this tower?”',
      'cat: What might Arlo say next?|“Here is your dinner.”|“You are too full.”|“Get out of the fridge!”',
      'ducks: What might the ducks say on Thursday?|“Here comes one more!”|“Where did they all go?”|“There are just two of us.”',
      'newgirl: What might the girl say next?|“Do you want to play?”|“Can I have my ball back?”|“I want to be alone.”',
    ] },
    { id: 'feel', ask: '', tip: 'Put yourself in their place.', lines: [
      'iceblock: How might Ella feel when she looks at her ice block?|sad|proud|sleepy',
      'tower: How might Kahu feel next?|upset|proud|hungry',
      'togs: How might Moana feel in the car?|excited|scared|bored',
      'drum: How might Grandad feel next?|surprised|proud|lonely',
      'newgirl: How might Zara feel next?|happier|sadder|crosser',
    ] },
    { id: 'clue', ask: '', tip: 'Go back and find the words that helped you guess.', lines: [
      'washing: Which words help you guess that it might rain?|“The sky went dark”|“He put down his book”|“out on the line”',
      'iceblock: Which words help you guess the ice block may melt?|“The sun was hot.”|“a big ice block”|“to pat a dog”',
      'togs: Which words help you guess they may go to the beach?|“the bucket and spade”|“the car keys”|“with a grin”',
      'drum: Which word helps you guess that Grandad may wake up?|“BOOM!”|“crept”|“asleep”',
      'seeds: Which words help you guess that a plant may come up?|“a tiny green dot”|“in a pot”|“Each day”',
    ] },
    { id: 'place', ask: '', tip: 'Look for things that belong in one place.', lines: [
      'washing: Where might Sione go next?|out to the line|off to bed|to the library',
      'togs: Where might Moana and Dad go next?|to the beach|to the shops|to school',
      'ducks: Where might the next duck go?|to the pond|to the sea|to the park',
      'newgirl: Where might the two girls go next?|out to play|home to bed|to a shop',
      'bike: Where might Ben go next?|to school|to the bus stop|to the shops',
    ] },
    { id: 'need', ask: '', tip: 'Ask what would help with what comes next.', lines: [
      'iceblock: What might Ella need soon?|a cloth for her hands|a coat to keep warm|a lead for her dog',
      'togs: What might Moana need when they get there?|a towel|a raincoat|a school bag',
      'cat: What might Arlo need next?|some cat food|a cat brush|a ball for the cat',
      'seeds: What might Leo need tomorrow?|more water|more seeds|a new pot',
      'bike: What might Ben need next?|his helmet|the car keys|a bus card',
    ] },
    { id: 'what-if', ask: '', tip: 'Change one thing in the text, then think again.', lines: [
      'cat: If Arlo walks away, what might the cat do?|meow again|go to sleep, full|fill the bowl',
      'ducks: If it goes on like this, how many ducks will be there on Friday?|five|four|three',
      'drum: If Nīkau had missed the drum, what might have happened?|Grandad would sleep on.|Grandad would jump up.|The drum would go boom.',
      'seeds: If Leo stops giving water, what might happen?|The plant may dry up.|The plant may grow faster.|The pot may fill up.',
      'bike: If the car had started, what might have happened?|Dad would drive Ben.|Ben would ride his bike.|Ben would miss school.',
    ] },
  ],
};
