import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Join sentences and move phrases */
export const COMBINE_Y4: BankSkill = {
  id: 'combine-y4',
  help: { title: 'You can join ideas and move parts around', steps: ['Keep the meaning the same.', 'A phrase that says when or where can often go first or last.'] },
  types: [
    { id: 'join-phrase', ask: '', sound: true, tip: 'One sentence can turn into a few words inside the other.', lines: [
      '“Tama swam. It was morning.” Which one joins them?|In the morning, Tama swam.|Tama swam in, morning.|Tama swam it was morning.',
      '“We sang. We were in the van.” Which one joins them?|In the van, we sang.|We sang in, the van.|We sang we were in the van.',
      '“Ana read. It was after tea.” Which one joins them?|After tea, Ana read.|Ana read after, tea.|Ana read it was after tea.',
      '“The cat slept. It was on my bed.” Which one joins them?|The cat slept on my bed.|The cat slept it on my bed.|The cat on slept my bed.',
      '“Leo waved. He was at the gate.” Which one joins them?|At the gate, Leo waved.|Leo waved he was at the gate.|At Leo, the gate waved.',
    ] },
    { id: 'same-meaning', ask: '', tip: 'Check who did what. That must not change.', lines: [
      '“We ate on the grass.” Which one means the same?|On the grass, we ate.|We grew on the grass.|We ate the grass.',
      '“Mia hid behind the shed.” Which one means the same?|Behind the shed, Mia hid.|Mia hid the shed behind her.|Mia was behind in the shed.',
      '“The dog barked all night.” Which one means the same?|All night, the dog barked.|The dog barked at the night.|At night, all the dogs barked.',
      '“Ben fed the eel with bread.” Which one means the same?|With bread, Ben fed the eel.|Ben fed bread with the eel.|The eel fed Ben with bread.',
      '“Koro fishes from the wharf.” Which one means the same?|From the wharf, Koro fishes.|Koro fishes for the wharf.|The wharf fishes from Koro.',
    ] },
    { id: 'add-inside', ask: '', sound: true, tip: 'Put the new words together, next to the part they tell about.', lines: [
      'Add “with a net” to “Leo caught a crab.” Which one works?|With a net, Leo caught a crab.|Leo with, a net caught a crab.|Leo caught a with a net crab.',
      'Add “near the dock” to “We saw a seal.” Which one works?|Near the dock, we saw a seal.|We near the dock saw, a seal.|We saw a near the dock seal.',
      'Add “before lunch” to “I did my jobs.” Which one works?|Before lunch, I did my jobs.|I did before, lunch my jobs.|I did my before lunch jobs.',
      'Add “in her cap” to “The girl ran.” Which one works?|The girl in her cap ran.|The in her cap girl ran.|The girl in, her cap ran.',
      'Add “of red roses” to “Dad grew a bush.” Which one works?|Dad grew a bush of red roses.|Dad grew of red roses a bush.|Dad of red roses grew a bush.',
    ] },
    { id: 'describing-word', ask: '', tip: 'The describing word can move in front of the thing.', lines: [
      '“I found a shell. It was pink.” Which one joins them?|I found a pink shell.|I found a shell pink.|I pink found a shell.',
      '“We have a puppy. It is tiny.” Which one joins them?|We have a tiny puppy.|We tiny have a puppy.|We have tiny a puppy.',
      '“Aroha climbed a hill. It was steep.” Which one joins them?|Aroha climbed a steep hill.|Steep Aroha climbed a hill.|Aroha climbed steep a hill.',
      '“The soup is in the pot. The soup is hot.” Which one joins them?|The hot soup is in the pot.|The soup is in the hot pot.|Hot is the soup pot in the.',
      '“Sam flew a kite. The kite was long.” Which one joins them?|Sam flew a long kite.|Long Sam flew a kite.|Sam flew a kite for long.',
    ] },
    { id: 'can-move', ask: 'Which words can move to the front?', tip: 'Move each choice to the start and read it out.', lines: [
      '“Mia read in bed.”|in bed|read in|read',
      '“We fed the ducks after school.”|after school|the ducks after|fed the',
      '“Tama ran along the beach.”|along the beach|ran along|ran',
      '“I practise drums on Fridays.”|on Fridays|drums on|practise drums',
      '“The kererū sat on the branch.”|on the branch|sat on|sat',
    ] },
    { id: 'best-joiner', ask: 'Which word joins the two sentences best?', tip: 'Think how the second idea follows the first.', lines: [
      '“I was cold. I put on a hat.”|so|but|or',
      '“Ben is small. Ben is very fast.”|but|so|or',
      '“I stayed inside. I had a cough.”|because|but|or',
      '“Read the map. You will get lost.”|or|so|until',
      '“We waited. The bus came.”|until|or|unless',
    ] },
    { id: 'odd-meaning', ask: 'Which one means something different?', tip: 'Two say the same thing in a new order. Find the other one.', lines: [
      'About owls|Owls hunt the night.|At night, owls hunt.|Owls hunt at night.',
      'About a walk|The park walked to us.|We walked to the park.|To the park, we walked.',
      'About the rain|After school, it rained.|Before school, it rained.|It rained before school.',
      'About a pie|The pie baked Nana.|With care, Nana baked a pie.|Nana baked a pie with care.',
      'About a game|Inside, we lost the game.|We played a game outside.|Outside, we played a game.',
    ] },
    { id: 'who-has-it', ask: '', tip: 'A phrase usually tells about the words right next to it.', lines: [
      'Which one says the dog was in the basket?|The dog in the basket barked.|The dog barked at the basket.|The dog sat beside the basket.',
      'Which one says the girl had a torch?|The girl with a torch saw me.|I saw the girl with my torch.|With my torch, I saw a girl.',
      'Which one says the man was on the roof?|The man on the roof waved.|The man waved at the roof.|On the road, the man waved.',
      'Which one says the boy had the spots?|The boy with spots fed a cow.|The boy fed a cow with spots.|The cow with spots saw a boy.',
      'Which one says the bird was in the tree?|The bird in the tree saw us.|From the tree, we saw a bird.|We saw a bird by the tree.',
    ] },
  ],
};
