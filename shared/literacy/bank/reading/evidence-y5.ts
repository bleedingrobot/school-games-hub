import type { BankSkill } from '../bank';

/** RS.Y5.CMP.STR.P2: Joining clues */
export const EVIDENCE_Y5: BankSkill = {
  id: 'evidence-y5',
  help: { title: 'Prove it with the text', steps: ['Work out what the writer is hinting at.', 'Go back and find the words that show it.', 'Ask if those words prove it, or are just nearby.'] },
  texts: {
    moving: 'There were pale squares on the walls where the pictures used to be. Fetu’s voice echoed. He ran his hand down the door frame, past ten years of pencil lines with his name beside them. Outside, the truck tooted. “Coming,” he said, and he didn’t move.',
    icing: 'Everyone stopped talking when Priya walked in. Dad stepped in front of the fridge. Lani pushed something shiny under a cushion. “Nothing!” said Dad, though Priya hadn’t asked. There was icing on his elbow.',
    tank: 'The grass crackled under our feet. The tank made a hollow sound when Mum knocked on it. We tipped our washing water on the beans, and nobody had run a bath for weeks. Then Sione held out his hand and looked up. We all looked up.',
    shoes: 'Ngaire read her first line to her shoes. The microphone squeaked. Then she saw Koro in the back row, saying every word along with her. Her chin came up. By the last line, even the people outside the hall could hear.',
    fish: 'Uncle Rob held his hands a metre apart. “It was this big,” he said, “but it got away.” The chilly bin had only ice in it. Kere looked at the packet of fish fingers on the bench, then at Uncle Rob, and tried not to laugh.',
    uniform: 'Mum’s uniform was still warm from the dryer. She kissed us goodnight, filled her flask with coffee and picked up her torch and keys. “Be good for Nan,” she said. “I’ll see you at breakfast.”',
    ferry: 'The floor tipped, and Ella’s juice slid across the table. Through the window, the hills were getting bigger. A voice asked all drivers to go back to their cars. Jack didn’t want any juice. His face was a pale shade of green.',
    leaf: 'Dear Mother, ¶ We have been at sea for nine weeks. The biscuits are hard, and the baby is learning to walk on a sloping floor. Today a sailor scooped a green leaf out of the water. I am sending it to you. Everyone is up on deck, looking and pointing. ¶ Your Alice',
    ferns: 'Sam held the torch low, with red plastic over the light. “No talking,” whispered the ranger. Something snuffled in the ferns. It had a long beak, a round body and no tail that Sam could see. Sam forgot to breathe.',
    chess: 'Mr Lal says he only runs the chess club because there’s nothing on TV. When a piece is lost, he carves a new one. He has learned to say “your move” in four languages. Last night he drove Ioane home in the rain. “No trouble,” he grunted.',
  },
  types: [
    { id: 'feeling-proof', ask: '', tip: 'Find the words that show the feeling, not just the person.', lines: [
      'shoes: Which words show that Ngaire was nervous at first?|“to her shoes”|“Her chin came up”|“in the back row”',
      'fish: Which words show that Kere doesn’t believe Uncle Rob?|“tried not to laugh”|“on the bench”|“a metre apart”',
      'ferry: Which words show that Jack feels sick?|“a pale shade of green”|“across the table”|“getting bigger”',
      'leaf: Which words show that the people on the ship are excited?|“looking and pointing”|“The biscuits are hard”|“a sloping floor”',
      'ferns: Which words show that Sam is amazed?|“forgot to breathe”|“held the torch low”|“No talking”',
    ] },
    { id: 'place-time-proof', ask: '', tip: 'Which words could only fit that place or time?', lines: [
      'shoes: Which clue shows that Ngaire has an audience?|“in the back row”|“her first line”|“her shoes”',
      'uniform: Which words show that Mum will be out all night?|“see you at breakfast”|“still warm”|“Be good for Nan”',
      'ferry: Which clue best shows that they are on the water?|“The floor tipped”|“across the table”|“didn’t want any juice”',
      'leaf: Which words show that the ship leans and rolls?|“a sloping floor”|“nine weeks”|“up on deck”',
      'ferns: Which clue shows that it is dark?|“held the torch”|“in the ferns”|“No talking”',
    ] },
    { id: 'work-it-out', ask: '', tip: 'Pick the idea that fits every clue, not just one.', lines: [
      'moving: What can you work out about Fetu’s family?|They are leaving their home.|They are painting the walls.|They have just moved in.',
      'icing: What can you work out about Dad and Lani?|They have a surprise planned.|They are cross with Priya.|They have broken the fridge.',
      'tank: What can you work out about the weather?|It hasn’t rained for weeks.|It has rained every day.|It has been cold and frosty.',
      'uniform: What can you work out about Mum?|She works at night.|She is going camping.|She has just come home.',
      'chess: What can you work out about Mr Lal?|He cares about the club.|He would rather watch TV.|He wants to close the club.',
    ] },
    { id: 'join-the-clues', ask: '', tip: 'Think what could make both things true.', lines: [
      'moving: Join “pale squares” and “voice echoed”. What do they tell you?|The room is empty.|The house is brand new.|Fetu is shouting.',
      'tank: Join “hollow sound” and “nobody had run a bath”. What do they tell you?|Water is running out.|The tank is full.|The bath is broken.',
      'shoes: Join “chin came up” and “outside the hall could hear”. What do they tell you?|Ngaire grew confident.|Ngaire got angry.|The hall was too small.',
      'ferry: Join “getting bigger” and “back to their cars”. What do they tell you?|The ferry is nearly there.|The ferry has just left.|The ferry is turning back.',
      'leaf: Join “a green leaf” and “up on deck”. What do they tell you?|Land may be close.|The ship is in danger.|The food has run out.',
    ] },
    { id: 'no-help', ask: '', tip: 'Two clues are proof. Find the one that isn’t.', lines: [
      'tank: Which words do not help to show that it has been dry?|“held out his hand”|“The grass crackled”|“a hollow sound”',
      'fish: Which words do not help to show that Uncle Rob has no fish?|“a metre apart”|“only ice in it”|“fish fingers on the bench”',
      'uniform: Which words do not help to show that Mum is off to work?|“warm from the dryer”|“torch and keys”|“filled her flask”',
      'ferns: Which words do not help to show that the animal is a kiwi?|“No talking”|“a long beak”|“a round body”',
      'chess: Which words do not help to show that Mr Lal cares?|“nothing on TV”|“carves a new one”|“drove Ioane home”',
    ] },
    { id: 'what-it-tells-us', ask: '', tip: 'Look past the words to what they hint at.', lines: [
      'moving: What do the pencil lines on the door frame show?|how Fetu has grown|where the pictures hung|which door to paint',
      'icing: What does Dad’s “Nothing!” really tell us?|He is hiding something.|The fridge is empty.|He didn’t hear Priya.',
      'fish: What does “It was this big” most likely tell us?|He is stretching the truth.|He has the fish at home.|He needs a bigger chilly bin.',
      'uniform: What does “Be good for Nan” tell us?|Nan is minding the children.|Nan is going out with Mum.|Nan is at her own house.',
      'chess: What does the way he grunts “No trouble” tell us?|He hides his kind side.|He was cross about the rain.|He won’t help again.',
    ] },
    { id: 'writer-wants', ask: '', tip: 'The writer chose these details for a reason.', lines: [
      'icing: What does the writer want us to guess before Priya does?|A party is coming.|A cushion is torn.|A secret has been told.',
      'shoes: What does the writer want us to see about Koro?|His support made her brave.|His talking put her off.|He wanted to be on stage.',
      'leaf: What does the writer want us to feel at the end?|hopeful|bored|angry',
      'ferns: Why doesn’t the writer name the animal?|so we can work it out|because Sam saw nothing|because it is a new animal',
      'chess: How does the writer want us to see Mr Lal?|as kind under a gruff voice|as lazy and fond of TV|as cross with the children',
    ] },
    { id: 'action-proof', ask: '', tip: 'Which words show it happening, or show that it happened?', lines: [
      'moving: Which clue shows that Fetu has lived there for a long time?|the pencil lines|the pale squares|the truck outside',
      'icing: Which clue shows that Dad has been busy with a cake?|“icing on his elbow”|“stopped talking”|“something shiny”',
      'tank: Which clue hints that rain might be starting?|“held out his hand”|“knocked on it”|“tipped our washing water”',
      'fish: Which clue hints that someone planned for him to catch nothing?|“the packet of fish fingers”|“The chilly bin”|“It was this big”',
      'ferry: Which clue shows that the trip is bumpy?|“juice slid”|“getting bigger”|“all drivers”',
    ] },
  ],
};
