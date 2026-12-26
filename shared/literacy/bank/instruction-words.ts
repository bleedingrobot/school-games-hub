import type { BankSkill } from './bank';

/** NZC English 2026 p. 57: Words that give instructions */
export const INSTRUCTION_WORDS: BankSkill = {
  id: 'instruction-words',
  help: { title: 'Instructions tell you what to do', steps: ['A step often starts with a doing word, like cut or mix.', 'Numbered steps are done in order.'] },
  types: [
    { id: 'tells-you', ask: '', tip: 'Look for the one that asks you to do something.', lines: [
      'Which one tells you what to do?|Stir the mix.|I like baking.|The mix is brown.',
      'Which one is giving you a job?|Shut the gate.|The gate is old.|We have a gate.',
      'Which one is an instruction?|Fold the paper.|My paper is blue.|She folds paper.',
      'Which one asks you to do something?|Wash the pot.|The pot is big.|Dad washed pots.',
      'Which one could be a step?|Draw a circle.|A circle is round.|I drew a circle.',
    ], why: 'It tells you to do something, and starts with the doing word. The others only tell about things.' },
    { id: 'first-word-gap', ask: 'Which word fits?', tip: 'Pick the word that says what to do.', lines: [
      '“__ two eggs into the bowl.”|Crack|Yellow|Shell',
      '“__ the paper in half.”|Fold|Flat|White',
      '“__ the seeds with soil.”|Cover|Brown|Garden',
      '“__ your name at the top.”|Write|Neat|Pencil',
      '“__ the lid on tightly.”|Screw|Round|Sticky',
    ], whys: [
      'You crack eggs to get them into a bowl, so “Crack” says what to do.',
      '“Fold” is an action you can do to paper to make it half the size.',
      '“Cover” is something you do to seeds with soil.',
      '“Write” is the action that puts your name on the page.',
      '“Screw” is the action that puts a lid on tightly.',
    ] },
    { id: 'find-verb', ask: '', tip: 'Which word is the action you must do?', lines: [
      '“Cut the card with care.” Which word tells you what to do?|Cut|card|care',
      '“Now pour in the milk.” Which word tells you what to do?|pour|Now|milk',
      '“Gently shake the jar.” Which word tells you what to do?|shake|Gently|jar',
      '“Then glue on two eyes.” Which word tells you what to do?|glue|Then|eyes',
      '“Carefully lift the lid.” Which word tells you what to do?|lift|Carefully|lid',
    ], whys: [
      'Cutting is the action you do. “card” is the thing and “care” is how.',
      'Pouring is the action you do. “Now” tells when and “milk” is the thing.',
      'Shaking is the action you do. “Gently” tells how and “jar” is the thing.',
      'Gluing is the action you do. “Then” tells when and “eyes” are the things.',
      'Lifting is the action you do. “Carefully” tells how and “lid” is the thing.',
    ] },
    { id: 'clear-step', ask: '', tip: 'A good step is short and starts by saying what to do.', lines: [
      '“You could maybe shut the gate.” Which one is a clear step?|Shut the gate.|The gate is shut.|I shut the gate.',
      '“I think eggs get added now.” Which one is a clear step?|Add the eggs.|Eggs are nice.|I added eggs.',
      '“It would be good if hands got washed.” Which one is a clear step?|Wash your hands.|Hands get dirty.|My hands are clean.',
      '“The dough is something you roll.” Which one is a clear step?|Roll the dough.|The dough is soft.|He rolls dough.',
      '“Somebody might want to feed the fish.” Which one is a clear step?|Feed the fish.|Fish like food.|The fish was fed.',
    ], why: 'It starts with the doing word and says just what to do, with no extra words.' },
    { id: 'first-step', ask: 'Which step must come first?', tip: 'Think what you need to do before the others can happen.', lines: [
      'Eating a banana|Peel it.|Chew a bite.|Swallow it.',
      'Posting a letter|Write the letter.|Seal the envelope.|Drop it in the box.',
      'Having a drink of milk|Get a cup.|Drink it all up.|Wash the empty cup.',
      'Planting a bean|Dig a small hole.|Cover the bean.|Pick the new beans.',
      'Brushing your teeth|Put paste on the brush.|Brush your teeth.|Spit out the paste.',
    ], whys: [
      'You cannot bite into a banana properly until the skin is peeled off.',
      'There is nothing to seal or post until the letter is written.',
      'You need a cup before you can drink from it or wash it.',
      'A bean needs a hole to go into before you can cover it or pick beans.',
      'The paste has to be on the brush before you can brush with it.',
    ] },
    { id: 'numbered', ask: '', tip: 'Follow the numbers. They show the order.', lines: [
      '“1. Get bread. 2. Spread jam. 3. Cut it.” What do you do after you get bread?|Spread jam.|Cut it.|Get bread.',
      '“1. Wet hands. 2. Use soap. 3. Rinse.” What do you do last?|Rinse.|Use soap.|Wet hands.',
      '“1. Sit down. 2. Open the book. 3. Read.” What do you do first?|Sit down.|Read.|Open the book.',
      '“1. Draw a fish. 2. Colour it. 3. Cut it out.” What do you do just before cutting?|Colour it.|Draw a fish.|Cut it out.',
      '“1. Fill the can. 2. Water the plant. 3. Put the can away.” What is step 2?|Water the plant.|Fill the can.|Put the can away.',
    ], whys: [
      'Step 1 is getting bread, so step 2 comes next: spreading jam.',
      'Rinsing has the biggest number, 3, so it is done last.',
      'Sitting down has the number 1, so it is done first.',
      'Cutting out is step 3, so step 2, colouring, comes just before it.',
      'Step 2 is the one with the number 2 in front of it.',
    ] },
    { id: 'missing-step', ask: 'Which step goes in the middle?', tip: 'Read the step before and the step after.', lines: [
      '“1. Dig a hole. 2. … 3. Water it.”|Put the seed in.|Pick the flowers.|Eat the fruit.',
      '“1. Take off your shoes. 2. … 3. Paddle.”|Take off your socks.|Dry your feet.|Put your shoes on.',
      '“1. Get a plate. 2. … 3. Eat your sandwich.”|Put the sandwich on it.|Wash the plate.|Put the plate away.',
      '“1. Turn the tap on. 2. … 3. Turn the tap off.”|Fill your bottle.|Drink from it at lunch.|Hang up your bag.',
      '“1. Pick up a pencil. 2. … 3. Hand in your page.”|Write your story.|Take the page home.|Read the marked page.',
    ], whys: [
      'A seed goes into the hole after you dig it and before you water it.',
      'Socks come off after shoes, and before your feet go in the water.',
      'The sandwich has to be on the plate before you eat it from there.',
      'With the tap running, you fill the bottle before you turn it off.',
      'You need to write something before you hand the page in.',
    ] },
    { id: 'exact-step', ask: 'Which step is the most helpful?', tip: 'A helpful step names things clearly. Watch out for unclear words like “stuff” or “somehow”.', lines: [
      'Making a drink|Add two cups of water.|Add some of that stuff.|Do the water thing.',
      'Making a paper hat|Fold down the top corners.|Fold it a bit somewhere.|Do that to the paper.',
      'Playing a game|Roll the dice once.|Do your go somehow.|Use the thing now.',
      'Baking muffins|Fill each cup halfway.|Put some in places.|Do the cups with it.',
      'Planting a pot|Fill the pot with soil.|Get stuff in there.|Sort out the pot.',
    ], whys: [
      'It says what to add, water, and how much, two cups.',
      'It says what to do, fold down, and which part, the top corners.',
      'It says what to roll, the dice, and how many times.',
      'It says what to fill, each cup, and how far.',
      'It says what to fill, the pot, and what to put in it, soil.',
    ] },
  ],
};
