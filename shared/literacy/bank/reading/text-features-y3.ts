import type { BankSkill } from '../bank';

/** RS.Y3.CMP.TXT.P1: How texts are put together */
export const TEXT_FEATURES_Y3: BankSkill = {
  id: 'text-features-y3',
  help: { title: 'Look at how it is made', steps: ['Look at headings, lists, numbers and lines.', 'Ask how each part helps the reader.', 'Look for words that make you feel or do something.'] },
  texts: {
    sticks: 'Fruit Sticks ¶ You will need: ¶ 1 banana ¶ 1 orange ¶ 2 sticks ¶ What to do: ¶ 1. Peel the fruit. ¶ 2. Cut it up. ¶ 3. Push the bits onto the sticks.',
    ball: 'Dear Room 5, ¶ Our ball went over your fence at lunch. Please may we have it back? It is our only one. We will kick more gently next time. ¶ From Room 6',
    smoky: 'Lost! ¶ Small grey cat called Smoky ¶ Last seen in Tōtara Street ¶ He is shy, and we miss him so much. ¶ Please look in your shed. ¶ Ring Mere at number 12.',
    weka: 'Weka ¶ Where they live ¶ Weka live in bush and near some beaches. ¶ What they eat ¶ They eat bugs, fruit and eggs. ¶ How they move ¶ They can’t fly, but they run fast.',
    ranger: 'Ask the Ranger ¶ Q: Can I feed bread to the ducks? ¶ A: Please don’t. It is not good for them. ¶ Q: What can I give them? ¶ A: Try a few peas or oats.',
    fair: 'School Fair ¶ Saturday, 10 am to 2 pm ¶ Wild rides! Yummy pies! Silly hats! ¶ Meet us on the top field. ¶ Don’t miss out. Bring the whole family!',
    mud: 'STOP! ¶ Deep mud ahead. ¶ Do not climb this fence. ¶ Please use the wooden path. It is safe and dry. ¶ Thank you from the park team',
    diary: 'Tuesday ¶ Today I held a gecko! Its feet felt sticky. I can’t stop smiling. ¶ Wednesday ¶ It rained all day. We stayed in and I was so bored.',
    frost: 'Crunch, crunch, ¶ frosty grass. ¶ Crackle, crackle, ¶ ice like glass. ¶ Puff, puff, ¶ my breath is steam. ¶ Up comes the sun ¶ and makes it gleam.',
    contents: 'Contents ¶ What is a volcano? 2 ¶ Volcanoes in New Zealand 5 ¶ Staying safe 9 ¶ What the hard words mean 12',
  },
  types: [
    { id: 'name-it', ask: '', tip: 'Look at where it is and what it does.', lines: [
      'sticks: What do we call the part under “You will need”?|a list|a poem|a letter',
      'ball: What do we call the words “Dear Room 5”?|the greeting|the heading|the ending',
      'weka: What do we call the words “What they eat”?|a heading|a greeting|a step',
      'diary: What kind of text is this?|a diary|a fact book|a recipe',
      'contents: What do we call this kind of page?|a contents page|a cover|a story page',
    ] },
    { id: 'why-there', ask: '', tip: 'Ask how it helps the person reading.', lines: [
      'sticks: Why do the steps have numbers?|to show the order|to show how many to make|to show the cost',
      'smoky: Why is “Lost!” at the very top?|so people notice it|to say who wrote it|because it is the cat’s name',
      'weka: Why does this text have small headings?|to say what each part is about|to show the order of steps|to show who wrote each part',
      'ranger: Why do some lines start with Q?|to show it is a question|to show it is the answer|to show it is a rule',
      'mud: Why is “STOP!” in big letters?|to make people notice|to show it is a name|to show it is a joke',
    ] },
    { id: 'find-it', ask: '', tip: 'Use the headings and lines to look in the right place.', lines: [
      'smoky: Which line would help you know where to start looking?|the line with a street name|the line that says he is shy|the line that says “Lost!”',
      'weka: Which heading would you look under to find out about fruit?|What they eat|Where they live|How they move',
      'fair: Which line tells you when to come?|the second line|the third line|the last line',
      'diary: Where would you look to find out about the gecko?|under Tuesday|under Wednesday|under both days',
      'contents: You want to know what a hard word means. Which page?|12|9|5',
    ] },
    { id: 'purpose', ask: '', tip: 'Ask what the writer wants to happen.', lines: [
      'ball: What is this letter for?|to ask for something back|to say thank you|to ask someone to play',
      'smoky: What is this poster for?|to help find a pet|to sell a pet|to tell facts about cats',
      'ranger: What is this text for?|to help people feed ducks well|to tell a story about a duck|to sell peas and oats',
      'fair: What is this text for?|to get people to come|to thank people for coming|to tell how the fair went',
      'mud: What is this sign for?|to keep people safe|to tell a story about mud|to ask for help with a fence',
    ] },
    { id: 'set-out', ask: '', tip: 'Look at the shape of the whole text.', lines: [
      'sticks: How is this text set out?|a list, then steps|questions, then answers|one day, then the next',
      'ranger: How is this text set out?|in questions and answers|in steps with numbers|as a letter',
      'diary: How is this text set out?|day by day|step by step|in rhyming lines',
      'frost: How is this text set out?|in short lines that rhyme|in steps to follow|under headings',
      'contents: How is this text set out?|parts with page numbers|steps in order|days of the week',
    ] },
    { id: 'words', ask: '', tip: 'Read the words aloud. What do they do to you?', lines: [
      'ball: Which words make this letter polite?|“Please may we”|“over your fence”|“our only one”',
      'fair: Which words make the fair sound fun?|“Wild rides!”|“10 am to 2 pm”|“on the top field”',
      'mud: Which words tell you what not to do?|“climb this fence”|“use the wooden path”|“safe and dry”',
      'diary: Which words show that the writer was happy?|“can’t stop smiling”|“so bored”|“stayed in”',
      'frost: Which word from the poem is a sound?|“Crackle”|“frosty”|“glass”',
    ] },
    { id: 'feel-and-do', ask: '', tip: 'Think about how the words make you feel, or what they ask.', lines: [
      'smoky: How does “we miss him so much” make a reader feel?|sorry for the family|cross with the cat|scared of the cat',
      'ranger: What does the ranger want people to do?|stop giving bread|stop feeding ducks peas|bake bread for ducks',
      'fair: How does the writer want you to feel about the fair?|excited|worried|calm',
      'mud: What does the sign want you to do?|take the path|go over the fence|wait for the park team',
      'frost: How does the poem make the morning feel?|cold and bright|hot and sticky|dark and stormy',
    ] },
    { id: 'parts', ask: '', tip: 'Look at the start, the middle and the end.', lines: [
      'sticks: What comes before the steps?|the things you need|the way to eat it|a letter to the cook',
      'ball: Where does the letter tell you who wrote it?|at the end|at the start|in the middle',
      'weka: What comes under each small heading?|facts|steps|questions',
      'frost: What is the same about lines 1, 3 and 5?|A word is said twice.|They end in a rhyme.|They ask a question.',
      'contents: What do the numbers tell you?|which page to turn to|how many volcanoes there are|how old each volcano is',
    ] },
  ],
};
