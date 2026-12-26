import type { BankSkill } from './bank';

export const PARAGRAPH_PARTS: BankSkill = {
  id: 'paragraph-parts',
  help: { title: 'A paragraph sticks to one main idea', steps: ['The main idea says what it is all about.', 'The other sentences tell more about it.', 'A last sentence rounds it off.'] },
  types: [
    { id: 'main-idea', ask: '', tip: 'Which sentence do all the others tell you more about?', lines: [
      '“Kererū help the forest. They eat fruit. They drop the seeds.” Which sentence tells you the main idea?|Kererū help the forest.|They eat fruit.|They drop the seeds.',
      '“My dog is clever. He can sit. He can shake hands.” Which sentence tells you the main idea?|My dog is clever.|He can sit.|He can shake hands.',
      '“Winter is cosy. We light the fire. We drink soup.” Which sentence tells you the main idea?|Winter is cosy.|We light the fire.|We drink soup.',
      '“We help at home. I set the table. Ben feeds the cat.” Which sentence tells you the main idea?|We help at home.|I set the table.|Ben feeds the cat.',
      '“The beach is fun. We build forts. We jump waves.” Which sentence tells you the main idea?|The beach is fun.|We build forts.|We jump waves.',
    ] },
    { id: 'not-belong', ask: '', tip: 'What is most of it about? One sentence wanders off.', lines: [
      '“Bees are busy. They visit flowers. My bike is red. They make honey.” Which sentence does not belong?|My bike is red.|They visit flowers.|They make honey.',
      '“I love to bake. I mix the flour. Fish can swim. I ice the cakes.” Which sentence does not belong?|Fish can swim.|I mix the flour.|I ice the cakes.',
      '“Our hens are funny. They chase bugs. I have new socks. They flap.” Which sentence does not belong?|I have new socks.|They chase bugs.|They flap.',
      '“Rugby is my sport. I pass the ball. Nan likes tea. I score tries.” Which sentence does not belong?|Nan likes tea.|I pass the ball.|I score tries.',
      '“The night sky is pretty. Stars twinkle. The moon glows. I ate toast.” Which sentence does not belong?|I ate toast.|Stars twinkle.|The moon glows.',
    ] },
    { id: 'last', ask: 'Which is the best last sentence?', tip: 'A good ending rounds off the whole idea, not one small part.', lines: [
      '“Our zoo trip was fun. We saw lions. We fed the giraffes.”|It was a great day.|First, we got on a bus.|Lions have big teeth.',
      '“Camping was the best. We slept in a tent. We cooked outside.”|I want to go again!|First, we packed the car.|Tents have poles.',
      '“My garden is growing. The beans are tall. The peas are sweet.”|I am proud of my garden.|First, I dug the soil.|Some peas are frozen.',
      '“Sports day was exciting. We ran races. We threw beanbags.”|What a brilliant day!|To begin, we lined up.|Beanbags are small.',
      '“I like my library. It has comfy seats. It has lots of books.”|It is my favourite place.|First, I open the door.|Some seats are blue.',
    ] },
    { id: 'first', ask: 'Which is the best first sentence?', tip: 'The first sentence should fit every sentence that follows.', lines: [
      '“__ They have soft fur. They purr. They love naps.”|Cats make lovely pets.|Some cats are black.|My cat naps on my bed.',
      '“__ We pack rolls. We take fruit. We bring a rug.”|A picnic needs planning.|I like green apples.|Our rug has red stripes.',
      '“__ First wash the leaves. Then chop a carrot. Then mix them.”|You can make a salad.|Carrots are orange.|I washed my hands.',
      '“__ It has a slide. It has swings. It has a long flying fox.”|Our playground is awesome.|The swings are blue.|I fell off a swing once.',
      '“__ They swim fast. They leap high. They click to each other.”|Dolphins are amazing.|Dolphins click.|I saw a boat.',
    ] },
    { id: 'detail', ask: 'Which sentence fits next?', tip: 'The next sentence should say more about the same idea.', lines: [
      '“Tūī are noisy birds. They click and cough.”|They also whistle.|My shoes are wet.|We had toast today.',
      '“My nana is a great cook. She makes yummy pies.”|Her soup is tasty too.|The bus was late.|Dogs like to run.',
      '“Our class has jobs. Mia waters the plants.”|Sione stacks the chairs.|The moon is far away.|I have a loose tooth.',
      '“Snails are slow. They slide along on one foot.”|A short trip takes ages.|Planes fly fast.|My hat is new.',
      '“Kites need wind. A breeze lifts them up.”|With no wind, they drop.|Cake is sweet.|Frogs can jump.',
    ] },
    { id: 'job', ask: '', tip: 'Is it the big idea, one small fact about it, or a way to finish?', lines: [
      '“Trees are useful. They give shade. They give us fruit.” What is “Trees are useful”?|main idea|one detail|an ending',
      '“Swimming keeps you fit. You kick hard. You stretch your arms.” What is “You kick hard”?|one detail|main idea|an ending',
      '“Our market is busy. People sell kūmara. I love going there.” What is “I love going there”?|an ending|main idea|one detail',
      '“Ducks love water. They paddle. They dip for food.” What is “They dip for food”?|one detail|main idea|an ending',
      '“Reading is fun. You meet new friends. You visit new places.” What is “Reading is fun”?|main idea|one detail|an ending',
      '“Our hut is great. It has a flag. We will be back soon!” What is “We will be back soon”?|an ending|main idea|one detail',
    ] },
    { id: 'about', ask: 'What is this paragraph about?', tip: 'Pick the idea that covers every sentence, not just one.', lines: [
      '“You brush them. You floss them. A dentist checks them.”|looking after teeth|buying a hairbrush|going to school',
      '“It has a long neck. It eats leaves. Its tongue is dark.”|a giraffe|a tree|a tongue twister',
      '“Pack a towel. Take your togs. Don’t forget goggles.”|getting ready to swim|washing the dishes|a day in the snow',
      '“The seed splits. A root grows down. A shoot pushes up.”|how a plant starts|how to dig a hole|why we eat fruit',
      '“We dug a pit. We heated stones. We lifted out the kai.”|a hāngī|a sandpit|a rock hunt',
    ] },
    { id: 'order', ask: 'Which sentence comes first?', tip: 'Think about what has to happen before the other things can.', lines: [
      'These are steps for toast.|Put bread in the toaster.|Spread on the butter.|Eat the warm toast.',
      'These are steps for a letter.|Write your letter.|Seal the envelope.|Post it in the box.',
      'These are steps for a seed.|Dig a little hole.|Pat the soil down.|Watch the shoot come up.',
      'These are steps for a swim.|Put on your togs.|Jump into the pool.|Dry off with a towel.',
      'These are steps for a tent.|Unroll the tent.|Climb inside the tent.|Fall asleep in the tent.',
    ] },
  ],
};
