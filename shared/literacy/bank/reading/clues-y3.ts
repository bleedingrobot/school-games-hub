import type { BankSkill } from '../bank';

/** RS.Y3.CMP.STR.P2: Reading the clues */
export const CLUES_Y3: BankSkill = {
  id: 'clues-y3',
  help: { title: 'Be a word detective', steps: ['Find the clues in the text.', 'Think about what you already know.', 'Put the two together.'] },
  texts: {
    chair: '“Open wide,” said Dr Lau. Finn held on tight to the big chair. A bright light shone down. “No holes at all!” said Dr Lau. “Would you like a sticker?”',
    bell: 'The bell rang. Chairs scraped. Everyone grabbed their bags and ran for the gate. Ms Tau waved from the door of Room 4. “Have a good weekend!” she said.',
    biscuit: 'Muddy paw prints went over the clean floor and up onto the couch. Under the table, Biscuit would not look at Mum. Mum sighed and picked up the mop.',
    frost: 'Aroha’s boots went crunch on the grass. Her breath made little clouds. The puddles had gone hard and white. The sun was only just coming up.',
    curtain: 'Josh’s tummy did flips. He said his words over one more time. On the other side of the curtain, he could hear people finding their seats.',
    candles: 'Seven candles glowed. Everyone sang to Mia. She shut her eyes tight and thought hard. Then she took a big, deep breath.',
    tent: 'The tent flapped. Something went snuffle, snuffle by the food box. Dad shone his torch. Two bright eyes looked back at him.',
    boxes: 'Sela helped lift the last box into the truck. Her room looked so big with no bed in it. She gave her old door one last pat.',
    window: '“Tickets, please!” said the woman in the cap. The floor rocked. Out the window, cows and trees went whizzing past. Click, clack, went the tracks.',
    boots: 'Tavita’s team jumped up and down. The other team came to shake their hands. “What a kick!” said the coach. Tavita grinned. His boots were thick with mud.',
  },
  types: [
    { id: 'where', ask: '', tip: 'Look for things you would only see or hear in that place.', lines: [
      'chair: Where is Finn?|at the dentist|at the hairdresser|at home',
      'curtain: Where is Josh?|behind a stage|in a cinema seat|in his bedroom',
      'tent: Where is Dad?|at a campsite|at a zoo|at a food shop',
      'window: Where does this happen?|on a train|on a farm|on a boat',
      'boots: Where is Tavita?|at a sports field|at a swimming pool|at a shoe shop',
    ] },
    { id: 'when', ask: '', tip: 'Look for light, dark, days and things that happen at one time.', lines: [
      'bell: When does this happen?|on Friday afternoon|on Monday morning|on Friday at lunchtime',
      'frost: When does this happen?|a winter morning|a winter night|a summer morning',
      'candles: When does this happen?|on a birthday|on a sports day|on the first day of school',
      'tent: When does this happen?|at night|at lunchtime|in the afternoon',
      'boots: When does this happen?|just after a game|just before a game|on a day with no game',
    ] },
    { id: 'feeling', ask: '', tip: 'Look at what they do and say. When do you do that?', lines: [
      'chair: How does Finn feel at the start?|worried|sleepy|bored',
      'biscuit: How does Biscuit seem to feel?|bad about the mess|proud of the mess|ready to play a game',
      'curtain: How does Josh feel?|nervous|bored|cross',
      'boxes: How does Sela feel about her old room?|She will miss it.|She never liked it.|She is scared of it.',
      'boots: How does Tavita feel?|proud|sorry|shy',
    ] },
    { id: 'just-happened', ask: '', tip: 'Think back. What must have come before this?', lines: [
      'biscuit: What had Biscuit done just before this?|come in from the mud|had a bath|gone to sleep on a mat',
      'tent: What had just happened?|An animal came near.|Dad cooked some food.|The tent fell down.',
      'boxes: What had just happened?|The house was packed up.|The new beds came.|Sela tidied her toys.',
      'window: What must the passengers have done before this?|got tickets|fed the cows|driven the train',
      'boots: What had just happened?|Tavita’s team won.|Tavita’s team lost.|Tavita lost his boots.',
    ] },
    { id: 'who', ask: '', tip: 'Look at what the person or animal does and says.', lines: [
      'chair: Who is Dr Lau?|a dentist|a vet|an eye doctor',
      'bell: Who is Ms Tau?|a teacher|a bus driver|a new pupil',
      'biscuit: Who is Biscuit?|the family pet|the baby|Mum’s friend',
      'candles: Who is turning seven?|Mia|Mia’s friend|Mia’s mum',
      'window: Who is the woman in the cap?|someone who works there|a farmer with cows|a rider who is lost',
    ] },
    { id: 'why', ask: '', tip: 'Ask what you would be doing if you did that.', lines: [
      'frost: Why were the puddles hard?|They had turned to ice.|They had dried up.|They were full of stones.',
      'curtain: Why did Josh say his words again?|so he would not forget them|so people would sit down|so his tummy would hurt',
      'candles: Why did Mia shut her eyes?|to make a wish|to go to sleep|to hide from her friends',
      'tent: Why did the animal come?|It could smell food.|It liked the torch.|It wanted to sleep.',
      'boxes: Why is there no bed in the room?|The family is moving.|The bed is broken.|The room is too small.',
    ] },
    { id: 'clue-words', ask: '', tip: 'Find the words that prove it.', lines: [
      'chair: Which words tell you that Finn’s teeth are fine?|“No holes at all!”|“Open wide”|“A bright light”',
      'bell: Which words tell you that there is no school tomorrow?|“Have a good weekend!”|“The bell rang.”|“ran for the gate”',
      'frost: Which words tell you that the air is cold?|“breath made little clouds”|“only just coming up”|“Aroha’s boots”',
      'boxes: Which words tell you that Sela is saying goodbye?|“one last pat”|“looked so big”|“into the truck”',
      'window: Which words tell you that they are going fast?|“went whizzing past”|“cows and trees”|“The floor rocked.”',
    ] },
    { id: 'next', ask: '', tip: 'Use the clues to think about what fits next.', lines: [
      'bell: What will most of the children do next?|go home|start a lesson|eat their lunch',
      'biscuit: What will Mum do next?|clean the floor|make a cake|play with Biscuit',
      'frost: What might happen to the puddles by lunchtime?|They might melt.|They might get harder.|They might turn into snow.',
      'curtain: What will Josh do next?|go out on the stage|find a seat to sit in|go home with his mum',
      'candles: What will Mia do next?|blow out the candles|light the candles|sing to her friends',
    ] },
  ],
};
