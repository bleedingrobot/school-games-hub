import type { BankSkill } from '../bank';

/** RS.Y4.CMP.STR.P2: Working out what isn’t said */
export const INFERENCE_Y4: BankSkill = {
  id: 'inference-y4',
  help: { title: 'Be a detective', steps: ['Find the clues in the text.', 'Think about what you already know.', 'Pick the answer that fits all the clues.'] },
  texts: {
    beach: 'Nani shook the sand from her towel and packed up the chilly bin. The sky had turned orange, and most of the cars had gone. “One more swim?” asked Ravi. Nani pointed at his blue lips and handed him a jersey.',
    puddle: 'When Mum came in, the football was under the table and the flowers were on the floor in a puddle. Tāne and Mia were both staring at the ceiling. “It was like that when we got here,” said Tāne. Mia’s ears went red.',
    paw: 'Biscuit hid under the chair when the door opened. “His turn,” said the woman in the green coat. Leo lifted him up onto the cold table. She looked at his sore paw, then got out a bandage and a small treat.',
    torches: 'Aroha filled every pot and jug with water. Koro found the torches and put new batteries in them. Outside, the trees were already bending, and next door’s rubbish bin rolled past the gate. “Bring the cat inside,” said Koro.',
    copy: 'Everyone was whispering. Sela found the last copy on the shelf and hugged it. She had waited three weeks for it. At the desk, the man scanned her card. “Back by the tenth, please,” he said. She was reading before she reached the door.',
    race: 'Finn crossed the line and bent over, puffing. Two runners were already drinking from the tap. Dad held up three fingers and grinned. Last year, he had held up nine.',
    parcel: 'Dear Gran, ¶ Thank you for the parcel. It fits, just! The sleeves are a bit short, but I’ve worn it every day because it is so snowy here. Everyone at school asks who knitted it. I tell them you are the best. ¶ Love, Beni',
    street: 'The stars were out, but nobody in the street was asleep. Kids in pyjamas ran between the letterboxes. “Ten, nine, eight …” shouted everyone. Dad held a pot lid in one hand and a spoon in the other, ready.',
    frost: 'The rooster had only just started. Frost crunched under Pita’s gumboots, and he could see his breath. In the shed, the cows were already lined up. “Hello, ladies,” he yawned, and he switched on the machines.',
    bench: 'Kiri looked at her watch, then down the empty road. The bench was wet, so she stood, though the sky was blue now. Her spelling test was first thing today. At last, something big came round the corner, and she put out her arm.',
  },
  types: [
    { id: 'where', ask: '', tip: 'Look for things you would only see or do in one place.', lines: [
      'beach: Where are Nani and Ravi?|at the beach|at a playground|at a swimming pool',
      'paw: Where has Leo taken Biscuit?|to the vet|to a pet shop|to a dog show',
      'copy: Where is Sela?|in a library|in a bookshop|in a classroom',
      'frost: Where is Pita?|in a milking shed|in a horse stable|in a hen house',
      'bench: Where is Kiri standing?|at a bus stop|at the school gate|at a train station',
    ] },
    { id: 'when', ask: '', tip: 'Look at the sky, the weather and what people are doing.', lines: [
      'beach: When does this happen?|as the sun goes down|as the sun comes up|in the middle of the day',
      'parcel: What time of year is it where Beni lives?|winter|summer|spring',
      'street: Which night is it most likely to be?|New Year’s Eve|the night before school|the last night of camp',
      'frost: When does this happen?|early on a cold day|late on a cold day|early on a hot day',
      'bench: When does this happen?|before school|after school|at lunchtime',
    ] },
    { id: 'feeling', ask: '', tip: 'Look at what the person does, and think when you would do that.', lines: [
      'puddle: How does Mia feel?|guilty|proud|bored',
      'paw: How does Biscuit feel when the door opens?|scared|excited|sleepy',
      'copy: How does Sela feel about the book?|thrilled to get it|worried it is too long|cross about the wait',
      'race: How does Dad feel about Finn’s race?|proud|let down|worried',
      'street: How do the people in the street feel?|excited|sleepy|annoyed',
    ] },
    { id: 'what-happened', ask: '', tip: 'Put the clues together to see what must be true.', lines: [
      'puddle: What happened before Mum came in?|The ball hit a vase.|The roof leaked.|Mum dropped the flowers.',
      'torches: What has Koro most likely just heard?|a storm warning|a knock at the gate|a cat stuck in a tree',
      'race: How did Finn do in this race?|He came third.|He came ninth.|He came first.',
      'parcel: What was in the parcel?|a jersey|a scarf|a blanket',
      'bench: What had happened not long before?|It had rained.|The sun had gone down.|Kiri had sat the test.',
    ] },
    { id: 'why', ask: '', tip: 'Ask what the person knows or wants.', lines: [
      'beach: Why doesn’t Nani want Ravi to swim again?|He is too cold.|He has no towel.|The waves are too big.',
      'puddle: Why do Tāne and Mia stare at the ceiling?|so they don’t look at Mum|so they can find the leak|so they can see the ball',
      'torches: Why does Koro get the torches ready?|The power might go off.|They are going camping.|The cat is lost outside.',
      'race: Why does Dad hold up three fingers?|to show Finn’s place|to ask for three more laps|to count the people drinking',
      'street: Why does Dad have a pot lid?|to make a loud noise|to cook a late dinner|to tidy the kitchen',
    ] },
    { id: 'who', ask: '', tip: 'Look at what the person does and says.', lines: [
      'paw: Who is Biscuit?|Leo’s pet|Leo’s brother|Leo’s toy',
      'copy: Who is the man at the desk?|a librarian|a teacher|a shopkeeper',
      'parcel: Who made the thing in the parcel?|Gran|Beni|a friend at school',
      'frost: What is Pita’s job?|dairy farmer|sheep shearer|truck driver',
      'bench: Who is Kiri?|a school pupil|a bus driver|a teacher',
    ] },
    { id: 'next', ask: '', tip: 'Follow the clues one step further.', lines: [
      'beach: What will Nani and Ravi most likely do next?|go home|have a swim|unpack their lunch',
      'paw: What will the woman most likely do next?|wrap up Biscuit’s paw|sell Leo a treat|send Leo back to wait',
      'torches: What is most likely to happen next?|The wind will get worse.|The cat will run away.|The neighbours will visit.',
      'street: What will most likely happen in a few seconds?|Everyone will cheer.|Everyone will go to bed.|Dad will serve dinner.',
      'frost: What will Pita most likely do next?|milk the cows|feed the rooster|go back to bed',
    ] },
    { id: 'which-clue', ask: '', tip: 'Test each clue. Does it really show that?', lines: [
      'puddle: Which clue shows that Tāne’s story isn’t true?|Mia’s ears went red.|Mum came in.|There was a puddle.',
      'torches: Which clue shows how strong the wind is?|the rolling rubbish bin|the pots full of water|the torch batteries',
      'copy: Which words show that Sela must give the book back?|“Back by the tenth”|“the last copy”|“She had waited”',
      'race: Which clue shows that Finn didn’t win?|two runners drinking|Finn puffing|Dad grinning',
      'parcel: Which clue shows that Beni has grown?|the short sleeves|the snowy weather|the friends at school',
    ] },
  ],
};
