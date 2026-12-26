import type { BankSkill } from '../bank';

/** RS.Y4.CMP.TXT.P1: How the text is organised */
export const STRUCTURE_Y4: BankSkill = {
  id: 'structure-y4',
  help: { title: 'See how it is built', steps: ['Ask what each part does.', 'Look for signal words like but, because, first and next.', 'Think how that helps the writer.'] },
  texts: {
    gulls: 'Every lunchtime, gulls ripped open our school bins. Wrappers blew all over the field, and nobody wanted to sit there. The student council had an idea. They asked for bins with heavy lids. Now the gulls stay away and the grass is clean.',
    hoops: 'Netball and basketball both have two teams and two hoops. In basketball, you can run while you bounce the ball. In netball, you must stop, then pass or shoot. A basketball hoop has a board behind it, but a netball hoop does not.',
    dog: 'Washing a Dog ¶ First, get a tub, a towel and some dog shampoo. ¶ 1. Fill the tub with warm water. ¶ 2. Wet the dog all over. ¶ 3. Rub in the shampoo. ¶ 4. Rinse it all out. ¶ 5. Stand back! Your dog will shake.',
    river: 'Heavy rain fell in the hills all night. Because of this, the river rose and turned brown. It was not safe to swim. As a result, our class could not have its river day. We went to the climbing wall instead.',
    school: 'In 1926, our school had one room and twelve children. By 1960, there were six rooms and a hall. In 1998, families raised money and built a pool. Today, 400 children learn here, and that first room is our library.',
    purr: 'Why do cats purr? Often it is because they feel safe and happy. ¶ Do they purr at other times? Yes. A cat may purr when it is hurt or scared. ¶ How can you tell? Look at its ears and tail as well.',
    library: 'Our library should be open at lunchtime. For a start, some children need a quiet place to sit. Also, there is nowhere to go when it rains. Most of all, more time with books helps us read better. Please open the doors!',
    wharenui: 'Many wharenui are built to stand for the body of an ancestor. The long beam along the top of the roof is the backbone. The rafters are the ribs. At the front, the sloping boards are arms, held out to welcome people.',
    kakapo: 'Kākāpō can’t fly, so stoats and cats could catch them easily. In time, very few were left. To save them, workers moved the birds to islands with no stoats or cats. People also watch over the nests. Now there are many more kākāpō.',
    flat: 'Dear Nana, ¶ Our new flat is not like our old house. The house had a big lawn, but the flat has a tiny balcony. The house was quiet, but here we hear buses all night. One thing is the same. My bed is still by the window! ¶ Love, Eva',
  },
  types: [
    { id: 'name-it', ask: '', tip: 'Ask what the first part does, then what the next part does.', lines: [
      'gulls: How is this text organised?|a problem and an answer|two things compared|a list of steps',
      'hoops: How is this text organised?|two things compared|a problem and an answer|events in time order',
      'river: How is this text organised?|a cause and what it led to|steps to follow|two things compared',
      'purr: How is this text organised?|questions and answers|events in time order|a list of steps',
      'library: How is this text organised?|an opinion with reasons|questions and answers|events in time order',
    ] },
    { id: 'signal-words', ask: '', tip: 'Signal words join ideas and show how they fit together.', lines: [
      'hoops: Which word shows that the two games are the same in some way?|“both”|“but”|“must”',
      'river: Which words show that one thing made another happen?|“As a result”|“in the hills”|“all night”',
      'school: Which words show that time has moved on?|“By 1960”|“one room”|“and a hall”',
      'library: Which words show you the strongest reason?|“Most of all”|“For a start”|“Also”',
      'flat: Which word shows a difference between the two homes?|“but”|“same”|“still”',
    ] },
    { id: 'why-this-way', ask: '', tip: 'Think how it would be to read it another way.', lines: [
      'hoops: Why does the writer put the two games side by side?|to show how they compare|to show which came first|to show how to win',
      'dog: Why are the steps numbered?|so you do them in order|so you can pick just one|so you know how long it takes',
      'school: Why does the writer use dates in order?|to show how the school grew|to show which year was best|to show when the school shuts',
      'purr: Why does the writer start each part with a question?|to show what the part answers|to test the reader at the end|to show the writer is unsure',
      'wharenui: Why does the writer go through the building part by part?|to show what each part means|to show how to build one|to show which part is oldest',
    ] },
    { id: 'job-of-a-part', ask: '', tip: 'Ask what would be missing if that part was gone.', lines: [
      'gulls: What does the last sentence do?|shows that the idea worked|tells us about the problem|gives a new problem',
      'dog: What is the job of the part before step 1?|to tell you what you need|to tell you how it ends|to tell you why dogs get dirty',
      'library: What does the first sentence do?|gives the writer’s opinion|gives the first reason|tells a story about a library',
      'wharenui: What does the first sentence do?|gives the main idea|gives one small detail|asks a question',
      'kakapo: What do the first two sentences do?|tell us the problem|tell us the answer|tell us how it ended',
    ] },
    { id: 'what-could-be-added', ask: '', tip: 'Pick what suits the way the text is built.', lines: [
      'dog: What would fit best as step 6?|Rub the dog with the towel.|Dogs come in many sizes.|I think dogs are the best pet.',
      'school: Which new part would fit between 1960 and 1998?|In 1975, a field was added.|In 1930, a bell was bought.|In 2010, a gym was built.',
      'purr: What would fit best as the next part?|a new question and its answer|a list of cat names|a story about a lost cat',
      'library: What would fit best before “Please open the doors!”?|one more reason|a list of the best books|a map of the school',
      'wharenui: What would fit best as the next part?|what the posts stand for|what we ate for lunch there|how to book a visit',
    ] },
    { id: 'same-shape', ask: '', tip: 'Forget the topic. Think about how the text is built.', lines: [
      'gulls: Which text would be organised in the same way?|“How We Fixed Our Leaky Tent”|“Cats and Dogs”|“My Week at Camp”',
      'river: Which text would be organised in the same way?|“What the Big Storm Did”|“Apples or Pears?”|“How to Tie a Knot”',
      'wharenui: Which text would be organised in the same way?|“The Parts of a Waka”|“The Day We Got Lost”|“Why We Need a Pool”',
      'kakapo: Which text would be organised in the same way?|“Saving Our Dirty Stream”|“Steps to a Good Kick”|“Trains and Buses”',
      'flat: Which text would be organised in the same way?|“City Life and Farm Life”|“How to Pack a Box”|“What Made the Lights Go Out”',
    ] },
    { id: 'find-the-piece', ask: '', tip: 'Use how it is organised to find the part you need.', lines: [
      'gulls: What was the answer to the problem?|heavy lids|fewer lunches|a clean field',
      'hoops: Which of these is a difference?|the board behind the hoop|the number of teams|the number of hoops',
      'river: What was the first cause of it all?|the rain in the hills|the brown river|the climbing wall',
      'kakapo: Which of these was part of the answer?|moving the birds|catching the birds|teaching the birds to fly',
      'flat: What is the same in both homes?|where Eva’s bed is|how much noise there is|the space outside',
    ] },
    { id: 'title', ask: '', tip: 'Pick the title that hints at how the text is built.', lines: [
      'dog: Which other title would suit this text?|“Five Steps to a Clean Dog”|“Why Dogs Hate Baths”|“Big Dogs and Small Dogs”',
      'school: Which title would suit this text?|“Our School Through the Years”|“Two Schools Compared”|“How to Build a School Pool”',
      'purr: Which title would suit this text?|“Your Cat Questions Answered”|“How to Teach a Cat to Purr”|“Cats Through the Years”',
      'kakapo: Which title would suit this text?|“Bringing Kākāpō Back”|“A Day in a Kākāpō’s Life”|“Stoats and Cats Compared”',
      'flat: Which title would suit this letter?|“Then and Now”|“Five Steps to a New Home”|“Why I Can’t Sleep”',
    ] },
  ],
};
