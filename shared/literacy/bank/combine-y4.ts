import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Join sentences and move phrases */
export const COMBINE_Y4: BankSkill = {
  id: 'combine-y4',
  help: { title: 'You can join ideas and move parts around', steps: ['Keep the meaning the same.', 'A group of words that says when or where can often go first or last.'] },
  types: [
    { id: 'join-phrase', ask: '', sound: true, tip: 'Turn one sentence into a few words that say when or where. Add them to the other one.', lines: [
      '“Tama swam. It was morning.” Which one joins them?|In the morning, Tama swam.|Tama swam in, morning.|Tama swam it was morning.',
      '“We sang. We were in the van.” Which one joins them?|In the van, we sang.|We sang in, the van.|We sang we were in the van.',
      '“Ana read. It was after tea.” Which one joins them?|After tea, Ana read.|Ana read after, tea.|Ana read it was after tea.',
      '“The cat slept. It was on my bed.” Which one joins them?|The cat slept on my bed.|The cat slept it on my bed.|The cat on slept my bed.',
      '“Leo waved. He was at the gate.” Which one joins them?|At the gate, Leo waved.|Leo waved he was at the gate.|At Leo, the gate waved.',
    ], whys: [
      '“In the morning” says when. It goes first, with a comma, and then “Tama swam” follows.',
      '“In the van” says where we sang, and those three words stay together.',
      '“After tea” says when Ana read, and those words stay together.',
      '“On my bed” says where the cat slept, so it can go straight after “slept”.',
      '“At the gate” says where Leo waved. Leo is still the one waving.',
    ] },
    { id: 'same-meaning', ask: '', tip: 'Check who did what, and when or where. Watch small words like at, for and from.', lines: [
      '“We ate on the grass.” Which one means the same?|On the grass, we ate.|We grew on the grass.|We ate the grass.',
      '“Mia hid behind the shed.” Which one means the same?|Behind the shed, Mia hid.|Mia hid the shed behind her.|Mia was behind in the shed.',
      '“The dog barked all night.” Which one means the same?|All night, the dog barked.|The dog barked at the night.|At night, all the dogs barked.',
      '“Ben fed the eel with bread.” Which one means the same?|With bread, Ben fed the eel.|Ben fed bread with the eel.|The eel fed Ben with bread.',
      '“Koro fishes from the wharf.” Which one means the same?|From the wharf, Koro fishes.|Koro fishes for the wharf.|The wharf fishes from Koro.',
    ], whys: [
      'We still eat, and it is still on the grass. Only the place words moved to the front.',
      'Mia still hides, and still behind the shed. The place words just moved.',
      'One dog still barks, all night long. Only the time words moved.',
      'Ben still does the feeding and the bread is still the food. “With bread” just moved.',
      'Koro still fishes, and the wharf is still the place he fishes from.',
    ] },
    { id: 'add-inside', ask: '', sound: true, tip: 'Put the new words together, next to the part they tell about.', lines: [
      'Add “with a net” to “Leo caught a crab.” Which one works?|With a net, Leo caught a crab.|Leo with, a net caught a crab.|Leo caught a with a net crab.',
      'Add “near the dock” to “We saw a seal.” Which one works?|Near the dock, we saw a seal.|We near the dock saw, a seal.|We saw a near the dock seal.',
      'Add “before lunch” to “I did my jobs.” Which one works?|Before lunch, I did my jobs.|I did before, lunch my jobs.|I did my before lunch jobs.',
      'Add “in her cap” to “The girl ran.” Which one works?|The girl in her cap ran.|The in her cap girl ran.|The girl in, her cap ran.',
      'Add “of red roses” to “Dad grew a bush.” Which one works?|Dad grew a bush of red roses.|Dad grew of red roses a bush.|Dad of red roses grew a bush.',
    ], why: 'The new words stay together and sit where they make sense, so the sentence still reads well.' },
    { id: 'describing-word', ask: '', tip: 'The describing word can move in front of the thing it tells about. Check which thing that was.', lines: [
      '“I found a shell. It was pink.” Which one joins them?|I found a pink shell.|I found a shell pink.|I pink found a shell.',
      '“We have a puppy. It is tiny.” Which one joins them?|We have a tiny puppy.|We tiny have a puppy.|We have tiny a puppy.',
      '“Aroha climbed a hill. It was steep.” Which one joins them?|Aroha climbed a steep hill.|Steep Aroha climbed a hill.|Aroha climbed steep a hill.',
      '“The soup is in the pot. The soup is hot.” Which one joins them?|The hot soup is in the pot.|The soup is in the hot pot.|Hot is the soup pot in the.',
      '“Sam flew a kite. The kite was long.” Which one joins them?|Sam flew a long kite.|Long Sam flew a kite.|Sam flew a kite for long.',
    ], whys: [
      'The shell was pink, so “pink” goes just before “shell”.',
      'The puppy is tiny, so “tiny” goes just before “puppy”.',
      'The hill was steep, not Aroha, so “steep” goes just before “hill”.',
      'It is the soup that is hot, not the pot, so “hot” goes just before “soup”.',
      'The kite was long, not Sam, so “long” goes just before “kite”.',
    ] },
    { id: 'can-move', ask: 'Which words can move to the front?', tip: 'Move each choice to the start and read it out.', lines: [
      '“Mia read in bed.”|in bed|read in|read',
      '“We fed the ducks after school.”|after school|the ducks after|fed the',
      '“Tama ran along the beach.”|along the beach|ran along|ran',
      '“I practise drums on Fridays.”|on Fridays|drums on|practise drums',
      '“The kererū sat on the branch.”|on the branch|sat on|sat',
    ], whys: [
      '“In bed” says where, and “In bed, Mia read.” still makes sense.',
      '“After school” says when, and “After school, we fed the ducks.” sounds right.',
      '“Along the beach” says where, and it can start the sentence as one group.',
      '“On Fridays” says when, so it can start the sentence: “On Fridays, I practise drums.”',
      '“On the branch” says where, and “On the branch, the kererū sat.” still makes sense.',
    ] },
    { id: 'best-joiner', ask: 'Which word joins the two sentences best?', tip: '“so” gives a result, “but” a surprise and “because” a reason. “or” warns, and “until” means up to then.', lines: [
      '“I was cold. I put on a hat.”|so|but|or',
      '“Ben is small. Ben is very fast.”|but|so|or',
      '“I stayed inside. I had a cough.”|because|but|or',
      '“Read the map. You will get lost.”|or|so|until',
      '“We waited. The bus came.”|until|or|unless',
    ], whys: [
      'Putting on a hat is what happened because of the cold, and “so” shows that.',
      'Being small and very fast is a bit of a surprise, and “but” shows that.',
      'The cough is the reason for staying inside, and “because” gives a reason.',
      'This is a warning. If you don’t read the map, you will get lost, and “or” shows that.',
      'The waiting went on up to the time the bus came, and “until” shows that.',
    ] },
    { id: 'odd-meaning', ask: 'Which one means something different?', tip: 'Two say the same thing in a new order. Find the other one.', lines: [
      'About owls|Owls hunt the night.|At night, owls hunt.|Owls hunt at night.',
      'About a walk|The park walked to us.|We walked to the park.|To the park, we walked.',
      'About the rain|After school, it rained.|Before school, it rained.|It rained before school.',
      'About a pie|The pie baked Nana.|With care, Nana baked a pie.|Nana baked a pie with care.',
      'About a game|Inside, we lost the game.|We played a game outside.|Outside, we played a game.',
    ], whys: [
      'Hunting the night means chasing the night itself. The others say owls hunt at night.',
      'A park cannot walk. The other two say that we walked to the park.',
      'After school is a different time from before school.',
      'A pie cannot bake Nana. Nana is the one who does the baking.',
      'Losing a game inside is not the same as playing a game outside.',
    ] },
    { id: 'who-has-it', ask: '', tip: 'A group of words usually tells about the words right next to it.', lines: [
      'Which one says the dog was in the basket?|The dog in the basket barked.|The dog barked at the basket.|The dog sat beside the basket.',
      'Which one says the girl had a torch?|The girl with a torch saw me.|By torchlight, I saw the girl.|With my torch, I saw a girl.',
      'Which one says the man was on the roof?|The man on the roof waved.|The man waved at the roof.|On the road, the man waved.',
      'Which one says the boy had the spots?|The boy with spots fed a cow.|The boy fed a cow with spots.|The cow with spots saw a boy.',
      'Which one says the bird was in the tree?|The bird in the tree saw us.|From the tree, we saw a bird.|We saw a bird by the tree.',
    ], whys: [
      '“In the basket” comes right after “The dog”, so the dog is in the basket.',
      '“With a torch” comes right after “The girl”, so she is the one holding it.',
      '“On the roof” comes right after “The man”, so that is where he was.',
      '“With spots” comes right after “The boy”, so the spots are his.',
      '“In the tree” comes right after “The bird”, so the bird was up there.',
    ] },
  ],
};
