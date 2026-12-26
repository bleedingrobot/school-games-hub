import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: Sights, sounds and smells */
export const SENSES: BankSkill = {
  id: 'senses',
  help: { title: 'Which sense does it wake up?', steps: ['Ask if you would see it, hear it, smell it, taste it or feel it.', 'Good detail words help the reader feel they are there.'] },
  types: [
    { id: 'pick-sense', ask: '', tip: 'Think about which part of your body would notice each one.', lines: [
      'Which one helps you smell the scene?|warm, buttery toast|a loud bang|a tall blue door',
      'Which one helps you hear the scene?|buzzing bees|a purple hat|a soft pillow',
      'Which one helps you taste the scene?|a sour lemon slice|a high wooden fence|a ringing bell',
      'Which one helps you see the scene?|a striped red kite|a distant whistle|a sweet aroma',
      'Which one helps you feel the touch of something?|rough, scratchy bark|a yellow raincoat|a barking seal',
    ], whys: [
      'Your nose can smell warm toast. A bang is heard and a door is seen.',
      'Buzzing is a sound, so your ears pick it up.',
      'A lemon is food, and “sour” is something your tongue notices.',
      '“striped” and “red” are things your eyes can see.',
      '“rough” and “scratchy” are how bark feels on your skin.',
    ] },
    { id: 'name-sense', ask: 'Which sense is this for?', tip: 'Picture yourself there. Are you using your ears, eyes, nose, tongue or skin?', lines: [
      '“The gravel crunched.”|hearing|taste|smell',
      '“The sand burned my toes.”|touch|hearing|smell',
      '“Silver stars dotted the dark sky.”|sight|taste|touch',
      '“The bread oven gave off a yeasty whiff.”|smell|hearing|sight',
      '“The pickle was salty and tangy.”|taste|hearing|touch',
    ], whys: [
      '“crunched” is a sound, so your ears notice it.',
      '“burned my toes” is a feeling on your skin.',
      'Seeing silver stars in a dark sky is a job for your eyes.',
      'A “whiff” is something your nose picks up.',
      '“salty and tangy” are flavours on your tongue.',
    ] },
    { id: 'sense-word', ask: 'Which word fits?', tip: 'Read the whole sentence and check which sense it is asking for.', lines: [
      'The dry leaves __ loudly under my boots.|crackled|glowed|smelled',
      'The lamp __ softly, so we could see.|glowed|barked|tasted',
      'The wet seaweed felt __ on my fingers.|slimy|noisy|yellow',
      'The lemon juice tasted very __.|sour|tall|loud',
      'The bell on the gate gave a loud __.|clang|stripe|shadow',
    ], whys: [
      'Dry leaves make a sharp, snapping sound when you step on them.',
      'A lamp gives light, and soft light helps us see.',
      'Your fingers feel things, and wet seaweed feels slippery.',
      '“tasted” asks for a flavour, and lemon juice has a sharp one.',
      '“loud” shows it is a sound, and a bell makes a ringing noise.',
    ] },
    { id: 'which-line', ask: '', tip: 'Find the sense the question names, then test each sentence.', lines: [
      'Which sentence is about touch?|The wool was itchy.|The wool was white.|The sheep bleated.',
      'Which sentence is about sound?|The kettle hissed.|The kettle was red.|The kettle was warm.',
      'Which sentence is about sight?|The waves were green.|The waves roared.|The air smelled salty.',
      'Which sentence is about smell?|The shed stank of fish.|The shed door squeaked.|The shed had a tin roof.',
      'Which sentence is about taste?|The plum was juicy and tart.|The plum was round and dark.|The plum fell with a thud.',
    ], whys: [
      '“itchy” is how the wool feels on your skin.',
      '“hissed” is a sound that your ears hear.',
      '“green” is a colour that your eyes see.',
      '“stank” is about what your nose notices.',
      '“juicy and tart” is how the plum tastes in your mouth.',
    ] },
    { id: 'odd-sense', ask: '', tip: 'Two of them use the same sense. Find the one that does not.', lines: [
      'Which one is not about sound?|a shiny coin|a squeaky hinge|a rumbling truck',
      'Which one is not about sight?|a minty flavour|a bright orange sun|a tiny spotted egg',
      'Which one is not about touch?|a booming drum|a prickly thistle|a smooth stone',
      'Which one is not about smell?|a clicking pen|smoky campfire air|fresh cut grass',
      'Which one is not about taste?|a flashing light|sweet ripe mango|bitter green leaves',
    ], whys: [
      'A shiny coin is something you see. The others make noises.',
      '“minty flavour” is something you taste, not see.',
      'A booming drum is heard. The others are about how things feel.',
      'A click is a sound. The others have strong smells.',
      'A flashing light is seen. The others are flavours.',
    ] },
    { id: 'missing-sense', ask: 'Which sense is not used?', tip: 'Check the three choices one at a time. The choice with no words for it is your answer.', lines: [
      'The red bus honked its horn.|smell|sight|hearing',
      'We saw steam and sniffed the spicy soup.|hearing|sight|smell',
      'The cat purred and felt soft on my lap.|taste|hearing|touch',
      'I licked the cold, sweet ice block.|hearing|taste|touch',
      'Waves crashed and the air smelled salty.|touch|hearing|smell',
    ], whys: [
      'The bus is seen as red and heard honking. Nothing is smelled.',
      'We saw steam and sniffed soup, but no sound is mentioned.',
      'The purr is heard and the softness is felt. Nothing is tasted.',
      'You licked and felt something cold and sweet, but no sound is mentioned.',
      'Waves are heard and the air is smelled. Nothing is felt on the skin.',
    ] },
    { id: 'show-it', ask: '', tip: 'Picture yourself there. Which sentence gives a clue you could see, hear, feel or smell?', lines: [
      'Which one shows that it is cold?|My breath made white puffs.|I put my bag on the hook.|The clock said nine.',
      'Which one shows that it is hot?|The tar stuck to my jandals.|The road went past a farm.|We walked in a line.',
      'Which one shows that it is windy?|Hats flew off down the field.|The field had two goals.|We sat on the bench.',
      'Which one shows that soup is cooking?|A rich, oniony smell drifted.|The pot lived in a cupboard.|Dad set out three spoons.',
      'Which one shows the room is noisy?|I had to shout to be heard.|I had to sit near the door.|I found my blue folder.',
    ], whys: [
      'Your breath only makes white puffs in cold air.',
      'Tar gets soft and sticky in strong heat.',
      'Hats only fly down a field when a strong wind pushes them.',
      'A rich, oniony smell shows that food is cooking.',
      'Having to shout shows there is lots of noise around you.',
    ] },
    { id: 'best-detail', ask: 'Which gives the clearest picture?', tip: 'Look for the choice with words you can see, hear or feel.', lines: [
      'You are writing about a dog after a swim.|dripping, muddy fur|a nice dog|it was a dog',
      'You are writing about a campfire.|orange flames that popped|a good fire|there was a fire',
      'You are writing about a fish and chip shop.|sizzling oil and vinegar fumes|a shop with food|a place in town',
      'You are writing about a beach at night.|cool sand and hissing surf|a fine beach|it was night time',
      'You are writing about an old gate.|flaky paint, a groaning hinge|an old sort of gate|it was a gate',
    ], whys: [
      '“dripping” and “muddy” let you see and feel the wet dog.',
      '“orange flames” and “popped” give you a sight and a sound.',
      '“sizzling” and “vinegar fumes” let you hear and smell the shop.',
      '“cool sand” and “hissing surf” give a feeling and a sound.',
      '“flaky paint” and “groaning hinge” let you see and hear the gate.',
    ] },
  ],
};
