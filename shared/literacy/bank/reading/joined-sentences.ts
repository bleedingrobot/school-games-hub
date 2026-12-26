import type { BankSkill } from '../bank';

/** RS.Y1.CMP.SEN.P1: Longer sentences with and, but and so */
export const JOINED_SENTENCES: BankSkill = {
  id: 'joined-sentences',
  help: { title: 'A long sentence can have two parts', steps: ['Find and, but, so or or in the middle.', 'Read the part before it. Then read the part after it.'] },
  types: [
    { id: 'but', ask: '', tip: 'But tells you that something is different.', lines: [
      '“Tama ran to the shop, but it was shut.” What was shut?|the shop|the gate|the school',
      '“I like peas, but Dad likes corn.” Who likes corn?|Dad|me|Mum',
      '“The dog is big, but the cat is small.” Which one is small?|the cat|the dog',
      '“Mia looked for her hat, but it was gone.” What was gone?|the hat|Mia|the bag',
      '“We went to the pool, but it was too cold.” What was cold?|the pool|the car|the bed',
    ] },
    { id: 'so', ask: '', tip: 'So tells you what happened next because of it.', lines: [
      '“It was wet, so we played inside.” Why did they play inside?|It was wet.|It was late.|It was hot.',
      '“I was cold, so I got a coat.” Why did I get a coat?|I was cold.|I was hungry.|I was late.',
      '“The bus was late, so Ben walked.” What did Ben do?|walked|sat down|drove',
      '“The cup broke, so Nana swept the floor.” What broke?|the cup|the floor|the broom',
      '“The baby cried, so Mum picked him up.” Who cried?|the baby|Mum|Nana',
    ] },
    { id: 'and', ask: '', tip: 'And joins two things that both happened.', lines: [
      '“Sam made a cake and Lily made a card.” Who made the card?|Lily|Sam|Mum',
      '“The hen sat on a nest and the duck had a swim.” Which one had a swim?|the duck|the hen|the nest',
      '“Dad cut the grass and I fed the hens.” Who fed the hens?|me|Dad|Mum',
      '“The wind blew and the kite went up.” What went up?|the kite|the wind|the tree',
      '“Ari got the bat and Zoe got the ball.” What did Ari get?|the bat|the ball|the net',
    ] },
    { id: 'longer-where', ask: '', tip: 'The extra words tell you where. Find in, on, under or by.', lines: [
      '“The little frog sat on a wet log by the pond.” Where was the log?|by the pond|in a tree|on a hill',
      '“Nana put the pie on the top shelf.” Where is the pie?|on the shelf|in the oven|on the mat',
      '“The black cat hid under my big bed.” Where was the cat?|under the bed|on the bed|in a box',
      '“We saw a crab in the rock pool.” Where was the crab?|in the rock pool|on the sand|in a bucket',
      '“The kererū sat high in the tall tree.” Where was the kererū?|in the tree|on the grass|in a nest box',
    ] },
    { id: 'longer-when', ask: '', tip: 'Look for the words that tell when.', lines: [
      '“After lunch, we had a race on the field.” When was the race?|after lunch|at night|before lunch',
      '“Last night, a possum ran on our roof.” When did it run?|last night|this morning|at lunch',
      '“On Monday, Koro will plant the seeds.” When will he plant them?|on Monday|on Sunday|today',
      '“In the morning, the birds sing by my window.” When do they sing?|in the morning|at night|after tea',
      '“Before bed, I brush my teeth.” When do I brush my teeth?|before bed|before lunch|at school',
    ] },
    { id: 'longer-who', ask: '', tip: 'Find the person or animal doing it.', lines: [
      '“The old man with the red hat fed the ducks.” Who fed the ducks?|the old man|the red hat|a girl',
      '“My big brother can ride a bike with no hands.” Who can ride?|my brother|my sister|my hands',
      '“The small brown dog dug a deep hole.” Who dug the hole?|the dog|a man|a rabbit',
      '“Two girls from my class found a shell.” Who found a shell?|two girls|the teacher|two boys',
      '“The lady at the shop gave me a sticker.” Who gave out a sticker?|the lady|me|the shop',
    ] },
    { id: 'true', ask: '', tip: 'Read both parts before you pick.', lines: [
      '“Finn wanted to fish, but he had no net.” Did Finn have a net?|no|yes',
      '“The sun came out, so the mud dried.” Is the mud still wet?|no|yes',
      '“Ella can hop, but she cannot skip.” Can Ella hop?|yes|no',
      '“Jack lost a tooth and he put it in a cup.” Where is the tooth?|in a cup|in his mouth|in bed',
      '“You can have an apple or a pear.” Can you have both?|no|yes',
    ] },
    { id: 'joiner', ask: 'Which word fits?', tip: 'Say the sentence with each word. Which one makes sense?', lines: [
      'I was tired, __ I went to bed.|so|but',
      'I looked for my shoe, __ I did not find it.|but|so',
      'It was hot, __ we had a swim.|so|but',
      'The box was big, __ it was not heavy.|but|so',
      'The jar fell, __ it did not break.|but|so',
    ] },
  ],
};
