import type { BankSkill } from '../bank';

/** RS.Y1.CMP.STR.P3: What might happen next? Year 1 */
export const WHAT_NEXT_Y1: BankSkill = {
  id: 'what-next-y1',
  help: { title: 'What could come next?', steps: ['What has happened so far?', 'What do you know about that?', 'Pick what fits best.'] },
  texts: {
    toast: 'Ari put bread in the toaster. Then he went to his room to find his shoes. He forgot about the toast. Now he can smell smoke!',
    ducklings: 'Mum Duck hopped up onto the bank. Four ducklings hopped up too. The last duckling was too small. “Peep!” it cried. Mum looked back.',
    icecream: 'It was a very hot day. Tai got a big ice cream. He put it down on the seat in the sun. Then he went to play on the swings.',
    pirate: 'Maia read the last page of her library book. “I loved that pirate!” she said. “I want to read another one.”',
    tooth: 'Jack’s front tooth was very wobbly. He bit into a crunchy apple. Pop! Something small and white fell into his hand.',
    storm: 'Boom! went the storm. All the lights went out. The TV went off too. “Stay there,” said Mum. She felt her way to the drawer.',
    goal: 'The score was one all. Losa ran up with the ball. The goalie slipped over! There was no one in the way. Losa kicked it hard.',
    fish: 'Dad left a fish on the bench and went to answer the phone. Tiger the cat sniffed. The back door was open. Tiger jumped up.',
    togs: 'Eru put his togs and towel in his bag. He put his goggles on top. “Hop in the car!” called Dad.',
    sick: 'Grace did not want breakfast. Her head was hot and her tummy hurt. “Poor you,” said Mum. She picked up the phone.',
  },
  readTexts: true,
  types: [
    { id: 'do', ask: '', tip: 'Think what you would do, or what that animal would do.', lines: [
      'toast: What might Ari do next?|stop the toaster|go to sleep|look for his hat',
      'ducklings: What might Mum Duck do next?|help the last one|swim far away|go to sleep',
      'fish: What might Tiger do next?|eat the fish|cook the fish|answer the phone',
      'togs: What might Eru do when he gets there?|swim|sleep|read',
      'sick: Who might Mum ring?|the doctor|a bus driver|the pie shop',
    ] },
    { id: 'happen', ask: '', tip: 'Think what always happens to things like that.', lines: [
      'toast: What might the toast be like now?|black|wet|cold and white',
      'icecream: What might happen to the ice cream?|It will melt.|It will get bigger.|It will get colder.',
      'tooth: What might Jack’s smile have now?|a gap|a new tooth|a beard',
      'goal: What might the ball do next?|go in the goal|go flat|roll back to Losa',
      'fish: What might be gone when Dad gets back?|the fish|the phone|the bench',
    ] },
    { id: 'feel', ask: '', tip: 'Think how you would feel if it were you.', lines: [
      'ducklings: How will the last one feel next to Mum?|happy|cross|lonely',
      'icecream: How might Tai feel when he gets back?|sad|proud|sleepy',
      'pirate: How will Maia feel with a new pirate book?|happy|cross|scared',
      'goal: How might Losa’s team feel next?|happy|sad|lonely',
      'fish: How might Dad feel when he sees Tiger?|cross|proud|sleepy',
    ] },
    { id: 'say', ask: '', tip: 'Say each one in that person’s voice.', lines: [
      'ducklings: What might the last duckling say?|Wait for me!|I am first!|Go away!',
      'icecream: What might Tai say when he gets back?|Oh no, it’s runny!|Oh no, it’s raining!|Oh no, I’m late!',
      'tooth: What might Jack say next?|My tooth came out!|This apple is soft!|I lost my shoe!',
      'storm: What might Mum say at the drawer?|Here is the torch!|Here is my lunch!|Here is the dog!',
      'goal: What might the crowd shout next?|Goal!|Happy birthday!|Good night!',
    ] },
    { id: 'go', ask: '', tip: 'Think where people go for that.', lines: [
      'toast: Where might Ari run next?|to the kitchen|to the park|to bed',
      'pirate: Where might Maia go next?|to the library|to the pool|to the doctor',
      'fish: Where might Tiger take the fish?|out the door|to the shop|to Dad',
      'togs: Where might Eru and Dad go?|to the pool|to the library|to the snow',
      'sick: Where might Grace go next?|back to bed|to a party|to the swings',
    ] },
    { id: 'need', ask: '', tip: 'Think what would help the most.', lines: [
      'pirate: What might Maia look for next?|a pirate book|a pirate hat|a cook book',
      'tooth: What might Jack look in next?|a mirror|the fridge|a shoe',
      'storm: What might Mum get out of the drawer?|a torch|a spoon|a sock',
      'togs: What might Eru use when he gets out?|his towel|his pyjamas|his raincoat',
      'sick: What might help Grace feel better?|a rest|a race|a big pie',
    ] },
    { id: 'clue', ask: '', tip: 'Which part of the story helps you guess?', lines: [
      'toast: How can you tell the toast is burning?|He smells smoke.|He needs his shoes.|He likes toast.',
      'icecream: What tells you it will melt?|The day is hot.|It is very big.|Tai likes the swings.',
      'storm: What tells you it is dark now?|The lights went out.|Mum said to stay.|There is a drawer.',
      'togs: What tells you Eru might swim?|his goggles|his car seat|his dad',
      'sick: What tells you Grace might stay home?|Her tummy hurts.|Mum is up.|It is breakfast time.',
    ] },
    { id: 'not-next', ask: '', tip: 'Find the one that does not fit the story.', lines: [
      'ducklings: What would Mum Duck not do now?|leave it behind|look at it|go back for it',
      'pirate: What would Maia not say about her book?|It was boring.|It was fun.|I want more.',
      'tooth: What can’t Jack do with that tooth now?|bite with it|hold it|show it to Mum',
      'storm: What can’t they do now?|watch TV|sit in the dark|tell a story',
      'goal: What can’t the goalie do in time?|stop the ball|sit on the grass|look at Losa',
    ] },
  ],
};
