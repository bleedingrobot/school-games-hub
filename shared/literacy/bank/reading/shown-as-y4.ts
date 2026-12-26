import type { BankSkill } from '../bank';

/** RS.Y4.CRA.CTX.P1: How someone is shown */
export const SHOWN_AS_Y4: BankSkill = {
  id: 'shown-as-y4',
  help: { title: 'See what the writer wants you to see', steps: ['Find the words about the person or place.', 'Ask if they sound good, bad, funny or sad.', 'Pick the word that matches.'] },
  texts: {
    driver: 'Mr Tamihana knows every name on the bus. He waits if your shoelace is undone, and he toots twice at your house on your birthday. When the road is icy, he drives so softly that you could balance an egg on your knee.',
    house: 'The house at number 12 leaned to one side, as if it was listening. Weeds held the gate shut. One curtain moved, though the window was closed. ¶ “Just think, our own place at last!” said Dad, and he held up the key.',
    sea: 'The sea was in a bad mood. It slapped the wharf and snatched Ollie’s hat. By lunch it had calmed down. It rolled up the sand and laid the hat at his feet, as if to say sorry.',
    cafe: 'Café review ¶ The sign says “Fast and friendly”. We waited forty minutes. The soup was cold, the table wobbled, and the waiter sighed when I asked for a spoon. The cat on the step was the only one who came to say hello.',
    nan: 'Nan Ruby is eighty-one. She beat me up the hill, then did a cartwheel at the top. “Keep up, slowcoach!” she called. Her friends were at home with a cup of tea. Nan was already looking for the next hill.',
    pukeko: 'The pūkeko walked across the school field as if he had paid for it. He looked over all our lunches. He chose a crust, left a muddy footprint on my book, and strolled away without a thank you.',
    creek: 'Kahu thought Rata Creek was the dullest place on earth. One street, one shop, no pool. Then the girl at the shop showed him the swing bridge, the glow-worms and the best place to see eels. He got home late, with wet shoes and a grin.',
    jonty: 'Jonty said he wasn’t scared of anything. He said it on the way to the cave, and again at the way in. Inside, a drip landed on his neck. He squeaked and grabbed his little sister’s hand. “It’s only water,” she said.',
    lake: 'Come to Pine Lake! Wake up to birdsong. Float on water like glass. Toast marshmallows under a million stars. Our cabins are snug, our paths are flat, and nobody is ever in a hurry.',
    truck: 'Everyone laughed at Dad’s old truck. It coughed, it rattled, and one door was tied on with rope. Then the river came over the road, and the shiny cars got stuck. The old truck coughed, rattled, and towed them out, one by one.',
  },
  types: [
    { id: 'who-is-shown', ask: '', tip: 'Look at what they do and say.', lines: [
      'driver: How does the writer want you to see Mr Tamihana?|as kind|as strict|as forgetful',
      'nan: How does the writer want you to see Nan Ruby?|as full of energy|as old and tired|as lonely and sad',
      'pukeko: How does the writer want you to see the pūkeko?|as a cheeky guest|as a frightened guest|as a polite guest',
      'creek: How does the writer show the girl at the shop?|as friendly|as bossy|as bored',
      'jonty: How does the writer show the little sister?|as calm|as scared|as mean',
    ] },
    { id: 'place-or-thing', ask: '', tip: 'Which feeling do the words give you?', lines: [
      'house: How does the writer want you to see the house at first?|as spooky|as cosy|as grand',
      'sea: How does the writer show the sea at the start?|like a cross person|like a sleepy pet|like a helpful friend',
      'cafe: How does the writer show the café?|as badly run|as fast and friendly|as quiet and cosy',
      'lake: How does the writer want you to see Pine Lake?|as peaceful|as wild and stormy|as busy',
      'truck: How does the writer show the truck at the start?|as worn out|as shiny|as powerful',
    ] },
    { id: 'which-words', ask: '', tip: 'Try each one. Which gives you that feeling?', lines: [
      'driver: Which words make Mr Tamihana seem like a careful driver?|“drives so softly”|“toots twice”|“knows every name”',
      'house: Which words make the house seem alive?|“as if it was listening”|“at number 12”|“the window was closed”',
      'sea: Which word makes the sea seem like a thief?|“snatched”|“rolled”|“laid”',
      'pukeko: Which words show the pūkeko acting like the owner?|“as if he had paid for it”|“a muddy footprint”|“across the school field”',
      'lake: Which words make the lake sound calm?|“water like glass”|“a million stars”|“our paths are flat”',
    ] },
    { id: 'what-it-shows', ask: '', tip: 'What sort of person would do that?', lines: [
      'driver: How does Mr Tamihana seem when he waits for a shoelace?|patient|lazy|cross',
      'cafe: How does the waiter seem when asked for a spoon?|fed up|eager to help|embarrassed',
      'nan: How does Nan seem when she looks for the next hill?|keen for more|lost|ready to go home',
      'pukeko: How does the pūkeko seem as he leaves?|sure of himself|scared of people|sorry for the mess',
      'jonty: How does Jonty seem when he grabs his sister’s hand?|frightened|helpful|bossy',
    ] },
    { id: 'does-not-fit', ask: '', tip: 'Two words match the text. Find the one that doesn’t.', lines: [
      'driver: Which word does not fit Mr Tamihana?|grumpy|caring|careful',
      'sea: Which word does not fit the sea at the start?|gentle|rough|angry',
      'nan: Which word does not fit Nan Ruby?|frail|lively|playful',
      'pukeko: Which word does not fit the pūkeko?|shy|bold|rude',
      'lake: Which word does not fit Pine Lake?|rushed|restful|quiet',
    ] },
    { id: 'by-the-end', ask: '', tip: 'Compare the start with the end.', lines: [
      'house: How does the house seem after Dad speaks?|like a new home|like a haunted house|like a shop',
      'sea: How does the sea seem by the end?|gentle|furious|greedy',
      'creek: How does Rata Creek seem by the end?|full of surprises|full of people|dull and empty',
      'jonty: How does Jonty seem by the end?|less brave than he said|braver than he said|cross with his sister',
      'truck: How does the truck seem by the end?|like a hero|like a joke|like a danger',
    ] },
    { id: 'who-thinks-what', ask: '', tip: 'Whose eyes are you looking through?', lines: [
      'house: How does Dad see the house?|as a dream come true|as a scary place|as a waste of money',
      'cafe: How does the writer feel about the café?|let down|delighted|scared',
      'creek: How does Kahu see Rata Creek at first?|as boring|as exciting|as dangerous',
      'lake: How does the writer want you to feel about Pine Lake?|keen to stay there|bored by the quiet|nervous about going',
      'truck: How do people see the truck at first?|as a joke|as a treasure|as a danger',
    ] },
    { id: 'side-by-side', ask: '', tip: 'Put the two next to each other and look for the difference.', lines: [
      'cafe: Who seems the friendliest at the café?|the cat|the waiter|the writer',
      'nan: How does Nan seem next to her friends?|more active|more tired|more worried',
      'creek: Kahu thought Rata Creek was dull. How does the girl see it?|as more fun|as more dull|as more scary',
      'jonty: How does Jonty seem next to his sister?|jumpier|braver|calmer',
      'truck: How does the old truck seem next to the shiny cars?|stronger|newer|weaker',
    ] },
  ],
};
