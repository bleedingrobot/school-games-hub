import type { BankSkill } from '../bank';

/** RS.Y6.CMP.STR.P2: Proving an inference */
export const EVIDENCE_Y6: BankSkill = {
  id: 'evidence-y6',
  help: { title: 'Prove it', steps: ['Work out what the writer hints at.', 'Look back for the exact words that made you think so.', 'Ask: would these words prove it to someone who disagrees?'] },
  texts: {
    cake: '“It’s fine, really,” said Tama, sliding the lopsided cake behind the chip bowls. He had been up since five. When Nan cut a slice and closed her eyes, he stopped breathing. “Who made this?” she asked. “I want the recipe.” Tama found that he was suddenly standing very straight.',
    dog: 'The bowl by the back door was still full of dog biscuits. Mia shook the lead and called again. Down the drive, the gate swung in the wind, its latch hanging loose. “I was only getting the mail,” said Dad quietly. Mia was already pulling on her gumboots.',
    bus: 'My new shoes squeak on the school bus floor. ¶ I know nobody. I count the doors. ¶ Someone shifts a bag and pats the seat. ¶ I look up slowly from my feet. ¶ By the bridge we are laughing, by the gate we are three, ¶ and tomorrow I’ll save a seat beside me.',
    note: 'A notice on a shop window: ¶ To the boy in the green hoodie: the twenty dollars you handed in belonged to Mrs Faleolo at number 6. It was her bus money for the month. She has left something for you behind the counter. It is wrapped, it is still warm, and it smells like banana.',
    camp: 'Dear Koro, ¶ Camp is great! The food is fine and I have only rung Mum four times. The bunks are quite high. I can hear the sea at night. It sounds just like the sea at your place, so I listen to it for a long time. How many sleeps until Friday? ¶ Love, Ari',
    burrow: 'Day 12. Rain again, and the tent has a new puddle. Nobody minds. At 4 a.m. the camera by the burrow clicked, and there it was: one small, fluffy shape, poking out its beak. We have waited three seasons for this. Hemi danced around the stove in his socks. We will not go near. We will only watch.',
    match: 'The hooter went. Sina untied her clean boots, then tied them again. Across the field, the others were piled on top of Jade in a muddy, cheering heap. “Great kick, Jade!” Sina called, and she meant it. She looked at the bench where she had sat all afternoon. Next Saturday, she thought, and went to help pick up the cones.',
    curtains: 'Mr Patel’s curtains were still shut at noon. Two newspapers lay on the path and the cat was crying at the door. Ruby did not ride on. She leaned her bike on the fence and ran to fetch her aunty. An hour later, the doctor drove away smiling, and Mr Patel had soup, a blanket and a very happy cat.',
  },
  types: [
    { id: 'infer-feeling', ask: '', tip: 'Look at what the person does, not only at what they say.', lines: [
      'cake: How does Tama feel about his cake at first?|unsure that it is good enough|certain that Nan will love it|cross that nobody helped him',
      'bus: How does the speaker feel as the bus ride begins?|shy|bored|cross',
      'camp: How does Ari really feel at camp?|homesick|angry with Koro|too busy to miss anyone',
      'burrow: How does the team feel about what the camera caught?|thrilled|worried|let down',
      'match: How does Sina feel about her own part in the game?|disappointed|worn out from playing|proud of her kick',
    ] },
    { id: 'proof-feeling', ask: '', tip: 'Test each set of words: does it show the feeling, or only tell you a fact?', lines: [
      'cake: Which words best show that Tama feels proud by the end?|standing very straight|up since five|closed her eyes',
      'dog: Which words best show that Dad feels bad?|said Dad quietly|hanging loose|shook the lead',
      'bus: Which words best show that the speaker is happier by the end?|we are laughing|I count the doors|My new shoes squeak',
      'note: Which words best show that Mrs Faleolo is thankful?|left something for you|her bus money|at number 6',
      'burrow: Which words best show that bad weather has not spoiled the mood?|Nobody minds|Rain again|a new puddle',
    ] },
    { id: 'infer-happened', ask: '', tip: 'Join two or three clues to work out what the writer hasn’t told you.', lines: [
      'dog: What has most likely happened?|The dog has got out.|Dad has lost the mail.|The dog is too ill to eat.',
      'note: What did the boy do before this notice was written?|He found some money.|He lost his bus fare.|He baked for Mrs Faleolo.',
      'burrow: What did the camera most likely catch?|a chick looking out|Hemi beside the stove|a bird building a nest',
      'match: What most likely happened just before the hooter?|Jade scored.|Jade was hurt.|Sina came off the bench.',
      'curtains: Why were Mr Patel’s curtains shut at noon?|He was unwell.|He had gone away.|He was looking for his cat.',
    ] },
    { id: 'proof-happened', ask: '', tip: 'Choose the words that point to this event and nothing else.', lines: [
      'cake: Which words best show that Tama began baking early?|up since five|sliding the lopsided cake|I want the recipe',
      'dog: Which words best show that Dad was the last one through the gate?|I was only getting the mail|swung in the wind|called again',
      'note: Which words best show that the boy gave the money back?|you handed in|her bus money|It is wrapped',
      'match: Which words best show that Sina never got to play?|the bench where she had sat|tied them again|piled on top of Jade',
      'curtains: Which words best show that Mr Patel had not been outside for a while?|Two newspapers|a very happy cat|the doctor drove away',
    ] },
    { id: 'infer-person', ask: '', tip: 'What a person does is a clue to what they are like.', lines: [
      'bus: What is the person with the bag like?|friendly|forgetful|bossy',
      'note: What is the boy in the green hoodie like?|honest|careless with money|good at baking',
      'camp: What is Ari trying to do in this letter?|put on a brave face|make Koro feel guilty|get a lower bunk',
      'match: What sort of teammate is Sina?|glad when others do well|jealous of the best player|quick to give up',
      'curtains: What does the story show about Ruby?|She notices small things.|She is scared of doctors.|She is in a hurry to get home.',
    ] },
    { id: 'proof-person', ask: '', tip: 'Find the action or words that only this kind of person would choose.', lines: [
      'cake: Which words best show that Nan thinks the baker did well?|I want the recipe|Who made this?|cut a slice',
      'camp: Which words best show that Koro’s home is special to Ari?|so I listen to it|The bunks are quite high|The food is fine',
      'burrow: Which words best show that the team puts the bird first?|We will not go near|danced around the stove|the tent has a new puddle',
      'match: Which words best show that Sina’s praise is real?|she meant it|piled on top of Jade|untied her clean boots',
      'curtains: Which words best show that Ruby cares about others?|ran to fetch her aunty|leaned her bike on the fence|still shut at noon',
    ] },
    { id: 'where-when', ask: '', tip: 'Look for small details of time and place, then join them up.', lines: [
      'dog: Where had Dad been just before this?|at the letterbox|at the shops|in bed',
      'bus: When does this poem most likely take place?|on a first day|on the last day of term|on a class trip',
      'camp: Where does Koro most likely live?|near the beach|at the camp|next door to Ari',
      'burrow: What was it like outside when the camera clicked?|dark|bright|hot',
      'curtains: When does Ruby stop at the house?|in the middle of the day|just before school|as it gets dark',
    ] },
    { id: 'why-proof', ask: '', tip: 'Say it to yourself: “This clue proves it because …”', lines: [
      'cake: Why does hiding the cake behind the bowls help to show how Tama feels?|He hopes it won’t be seen.|He is saving it for later.|He wants to eat it alone.',
      'dog: Mia pulls on her gumboots. What does this help to prove?|She plans to search outside.|She is about to feed the dog.|She is cross with Dad.',
      'bus: Why is “I count the doors” a clue that the speaker feels alone?|There is no one to talk to.|The doors are all shut.|The bus is nearly there.',
      'note: Why does “still warm” help us to work out what the gift is?|It hints at home baking.|It shows that it is a jacket.|It proves that it was costly.',
      'camp: Why is “only rung Mum four times” a clue to Ari’s feelings?|Four calls is a lot.|Mum never picks up.|Ari’s phone is broken.',
    ] },
  ],
};
