import type { BankSkill } from '../bank';

/** RS.Y4.CMP.STR.P3: The best summary */
export const SUMMARY_Y4: BankSkill = {
  id: 'summary-y4',
  help: { title: 'Keep the big parts', steps: ['Ask who or what the text is about.', 'Find the main things that happen, in order.', 'Leave out the little extras.'] },
  texts: {
    penguins: 'Each spring, kororā come ashore at night to nest. Last year their path crossed a busy road, and drivers couldn’t see them. Room 6 wrote to the council. Now a tunnel runs under the road, and the penguins walk safely to their nests.',
    pancakes: 'Jai wanted to make breakfast for Mum. He tipped in too much milk, and the batter was as thin as water. He added flour, a spoonful at a time, until it was thick. The pancakes were a funny shape, but Mum ate four.',
    rats: 'Rats were eating the eggs in the bush behind our school. Mr Tau showed Year 6 how to set traps, and they checked them each Friday. By summer, there were few rats left. Now the pīwakawaka chicks are hatching again.',
    pepper: 'Pepper the cat didn’t come home on Monday. Ana put up posters and knocked on every door. On Thursday, a man heard mewing in his shed. The door had blown shut! Pepper was thin but well, and she slept on Ana’s bed all day.',
    butter: 'Half fill a jar with cream and screw the lid on tight. Shake it until a lump forms and thin milk splashes around it. Tip the milk out. Rinse the lump in cold water and stir in a little salt. Your butter is ready to spread on toast.',
    kite: 'My kite went up, my kite went high, ¶ a small red fish in a big blue sky. ¶ The string went snap. It swam away. ¶ I think it’s swimming still today.',
    waka: 'Long ago, people sailed to Aotearoa from islands in the Pacific. They had no maps. They steered by the stars, the swells and the birds. Today crews still learn these skills, and they sail big double-hulled waka across the ocean.',
    worms: 'Dear Room 4, ¶ All term you have put your lunch scraps in the worm farm. The worms have turned them into rich black food for the soil. We dug it into the garden, and the silverbeet has doubled in size. Please keep the scraps coming! ¶ From the Garden Club',
    losa: 'Every Saturday, Losa sat on the side while her cousins jumped in the pool. Then the coach gave her a kickboard. In week one she floated. In week three she let go of the board. Today she jumped in first, and her cousins cheered.',
    bike: 'Grandad’s bike sat in the shed for thirty years. Nīkau scrubbed off the rust, and Aunty Jo found two tyres at the dump shop. The seat was missing, so they used one from an old trike. On Sunday, Grandad rode his bike to the dairy and back.',
  },
  types: [
    { id: 'best-summary', ask: '', tip: 'A good summary covers the whole text, not just one part.', lines: [
      'penguins: Which is the best summary?|A tunnel made penguins safe.|Penguins nest every spring.|Room 6 wrote a good letter.',
      'pancakes: Which is the best summary?|Jai fixed his mix and fed Mum.|Jai put in too much milk.|Mum was hungry for breakfast.',
      'rats: Which is the best summary?|Traps helped birds come back.|Mr Tau taught Year 6 one day.|Rats like to eat birds’ eggs.',
      'pepper: Which is the best summary?|Pepper was lost, then found.|Ana put up lots of posters.|A shed door blew shut.',
      'waka: Which is the best summary?|Old sea skills are still used.|Long ago, nobody had a map.|Some waka have two hulls.',
    ] },
    { id: 'keep-it', ask: '', tip: 'Would the text still make sense without it?', lines: [
      'penguins: Which detail must a summary keep?|The birds had to cross a road.|The letter came from Room 6.|The birds come out at night.',
      'rats: Which detail must a summary keep?|There are fewer rats now.|Mr Tau showed them how.|The checks were on Fridays.',
      'worms: Which detail must a summary keep?|Worms turned scraps to food.|The soil food was black.|The club wrote to Room 4.',
      'losa: Which detail must a summary keep?|She learned bit by bit.|Lessons were on Saturdays.|Her cousins cheered.',
      'kite: Which detail must a summary keep?|The string snapped.|The kite was small.|The sky was blue.',
    ] },
    { id: 'leave-out', ask: '', tip: 'Look for a small extra that doesn’t change the story.', lines: [
      'pancakes: Which detail could a summary leave out?|the shape of the pancakes|the batter being too thin|the extra flour',
      'pepper: Which detail could a summary leave out?|where Pepper slept later|where Pepper was found|that Pepper went missing',
      'butter: Which part could a summary leave out?|what to spread it on|when to stop shaking|what to put in the jar',
      'worms: Which detail could a summary leave out?|the colour of the soil food|where the scraps went|how the plants changed',
      'bike: Which detail could a summary leave out?|which shop Grandad rode to|that the bike was old|that the bike was mended',
    ] },
    { id: 'right-order', ask: '', tip: 'Go back to the text and check what came first.', lines: [
      'penguins: Which has the events in the right order?|letter, tunnel, safe birds|tunnel, letter, safe birds|safe birds, letter, tunnel',
      'rats: Which has the events in the right order?|eggs eaten, traps, chicks|traps, eggs eaten, chicks|chicks, traps, eggs eaten',
      'butter: Which has the steps in the right order?|shake, tip, rinse|rinse, shake, tip|shake, rinse, tip',
      'kite: Which has the events in the right order?|flew, snapped, got away|snapped, flew, got away|flew, got away, snapped',
      'losa: Which has the events in the right order?|sat out, floated, jumped in|floated, sat out, jumped in|sat out, jumped in, floated',
    ] },
    { id: 'missing-part', ask: '', tip: 'Read the short summary, then find the big gap.', lines: [
      'pancakes: “The batter was thin. Mum ate four pancakes.” Which key part is missing?|Jai added flour.|Jai got out the milk.|The pancakes looked funny.',
      'pepper: “Pepper went missing. Now she is home.” Which key part is missing?|how she was found|where she sleeps|how thin she was',
      'butter: “Put cream in a jar. Tip out the milk.” Which key step goes in between?|Shake the jar.|Rinse the lump.|Stir in some salt.',
      'worms: “Room 4 gave scraps. The plants grew.” Which key part is missing?|what the worms did|who wrote the letter|which plants grew',
      'losa: “Losa sat out. Now she jumps in first.” Which key part is missing?|how she learned|who cheered for her|which day it was',
    ] },
    { id: 'wrong-summary', ask: '', tip: 'Check each part of the summary against the text.', lines: [
      'pancakes: Which summary gets something wrong?|More milk fixed the batter.|Jai made breakfast for Mum.|Jai fixed his thin batter.',
      'pepper: Which summary gets something wrong?|Ana found Pepper in a shed.|Pepper got shut in a shed.|A man heard Ana’s lost cat.',
      'kite: Which summary gets something wrong?|A fish broke the kite string.|The kite broke free.|The kite flew high, then left.',
      'waka: Which summary gets something wrong?|Maps led sailors here.|Stars helped sailors steer.|Crews still learn old skills.',
      'bike: Which summary gets something wrong?|Grandad bought a new bike.|An old bike was mended.|Two people helped Grandad.',
    ] },
    { id: 'shows-message', ask: '', tip: 'Pick the detail that does the job, not just any detail.', lines: [
      'penguins: Which detail shows that the class made a difference?|A tunnel was made.|Drivers couldn’t see.|The birds nest in spring.',
      'waka: Which detail shows that the old skills have lasted?|Crews still learn them.|People had no maps.|People came from islands.',
      'worms: Which detail shows that the scraps are helping?|The silverbeet has doubled.|The soil food is black.|The scraps came all term.',
      'losa: Which detail shows that Losa isn’t scared any more?|She jumped in first.|She got a kickboard.|Her cousins jumped in.',
      'bike: Which detail shows that the hard work paid off?|Grandad rode the bike.|The seat was missing.|The tyres were at the shop.',
    ] },
    { id: 'best-title', ask: '', tip: 'A good title fits the whole text.', lines: [
      'rats: Which title fits best?|Bringing Back the Birds|Fridays with Mr Tau|How Rats Find Food',
      'butter: Which title fits best?|Shake Up Some Butter|The Best Toast in Town|How to Wash a Jar',
      'kite: Which title fits best?|The Kite That Got Away|My Pet Fish|How to Fly a Kite',
      'waka: Which title fits best?|Finding the Way by Stars|Birds of the Pacific|How to Read a Map',
      'bike: Which title fits best?|Grandad Rides Again|A Trip to the Dump Shop|The Lost Trike',
    ] },
  ],
};
