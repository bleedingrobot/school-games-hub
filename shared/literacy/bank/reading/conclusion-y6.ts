import type { BankSkill } from '../bank';

/** RS.Y6.CMP.STR.P4: The bigger idea */
export const CONCLUSION_Y6: BankSkill = {
  id: 'conclusion-y6',
  help: { title: 'From details to a big idea', steps: ['Notice what matters most in the whole text.', 'Ask what it says about life, not only about this story.', 'Check that the details back you up.'] },
  texts: {
    bridge: 'Each family in the valley gave what it could: planks, nails, a day of digging, a pot of stew. It took a year. When the footbridge opened, the mayor asked whose name should go on the sign. The children painted the answer on one long board. It was so long that it became the handrail.',
    snail: 'A young kākā teased a snail for being slow. “I can cross this valley in one minute,” she said. “What did you see on the way?” asked the snail. The kākā thought hard. “Green,” she said at last. The snail told her about dew, a spider’s door and a fern uncurling. The next day, the kākā walked.',
    lights: 'At night, bright lights can confuse young seabirds. They fly towards the glow instead of the sea, and some land on roads. In some towns, people switch off lights that they don’t need when the chicks are leaving their nests. It takes one second. A flick of a switch, and more birds reach the water.',
    medal: 'Old Mr Lal kept his medal in a drawer with the string and the spare keys. On the wall, in his best frame, hung a crooked drawing of a bus. “My first passengers drew that,” he said. “They were five years old. One of them drives my old bus now.”',
    totara: 'Grandad planted a tōtara, thin as a broom. ¶ “You’ll never sit in its shade,” the neighbours said. ¶ “No,” said Grandad, and he watered it. ¶ He watered it in the summers when I was small. ¶ Today my daughter tied a swing ¶ to its lowest, strongest branch.',
    plane: 'Nia’s first paper plane dropped like a stone. She wrote down why. The second flew in circles. She wrote down why. Her brother laughed at the pile of wrecks. Plane nineteen sailed over his head, over the hedge and out of sight. “What’s your secret?” he asked. Nia held up her notebook.',
    jacket: 'The shop wanted sixty dollars for a new jacket. My aunty fixed my old one for the price of a zip. Now I have a red jacket with a bright blue zip, and three people have asked me where I bought it. I expect that plenty of newer jackets are in the rubbish by now. Mine is still going to parties.',
    omar: 'When Omar joined our class, he couldn’t follow our game. We said the rules again, louder. That didn’t help. Then Grace drew them in the dirt with a stick: a circle, a line, an arrow. Omar grinned, rubbed out the arrow and drew a better one. We have played his way ever since.',
  },
  types: [
    { id: 'big-idea', ask: '', tip: 'Choose the idea that fits the whole text and could be true in other places too.', lines: [
      'bridge: What bigger idea does the whole story show?|Small gifts can add up.|Leaders deserve the credit.|Slow work is poor work.',
      'lights: What bigger idea does the whole text show?|Small acts can help nature.|Birds belong in big towns.|Towns need brighter lights.',
      'totara: What bigger idea does the whole poem show?|Some gifts are for the future.|Neighbours give good advice.|Children grow up too quickly.',
      'jacket: What bigger idea does the whole text show?|Mending can beat buying new.|New things last the longest.|A high price means quality.',
      'omar: What bigger idea does the whole story show?|Words aren’t the only way.|A loud voice is a clear voice.|Good rules never change.',
    ] },
    { id: 'proof', ask: '', tip: 'Find the detail that would convince someone who wasn’t sure.', lines: [
      'snail: “If you rush, you miss things.” Which words best support this idea?|Green|teased a snail|in one minute',
      'medal: “People matter more than prizes.” Which detail best supports this idea?|where the drawing hangs|how old the passengers were|how crooked the drawing is',
      'plane: “Mistakes can teach us.” Which words best support this idea?|She wrote down why|dropped like a stone|over the hedge',
      'jacket: “Old things can still be admired.” Which detail best supports this idea?|People ask where it’s from.|A new one is sixty dollars.|Aunty had to buy a zip.',
      'omar: “A newcomer can teach the group.” Which detail best supports this idea?|They still play Omar’s way.|They said the rules louder.|Grace drew with a stick.',
    ] },
    { id: 'purpose', ask: '', tip: 'Ask what the writer hopes you will think, feel or do afterwards.', lines: [
      'snail: Why did the writer most likely tell this story?|to make us slow down and look|to explain how a snail moves|to prove that kākā are clever',
      'lights: Why was this text most likely written?|to get people to switch off|to sell better streetlights|to explain how chicks fly',
      'totara: Why might the poet have written this?|to honour a patient man|to show how to plant a tree|to complain about neighbours',
      'plane: Why does the writer tell us about the planes that failed?|to show how Nia learned|to show that Nia was careless|to make her brother look kind',
      'jacket: What does the writer most want readers to do?|think before throwing away|pay more for a warm jacket|go to more parties',
    ] },
    { id: 'ending', ask: '', tip: 'Read the last sentence again. What does it add to everything before it?', lines: [
      'bridge: What does the ending suggest about the bridge?|It belongs to everyone.|It was the mayor’s gift.|It was built too quickly.',
      'snail: Why does the kākā walk the next day?|She wants to see more.|She has hurt her wing.|She wants to race the snail.',
      'medal: Why does the last sentence matter so much to Mr Lal?|A child followed in his path.|He wants his old job back.|The bus has been repaired.',
      'totara: What does the swing show us at the end?|Grandad’s care paid off.|The tree never grew.|Grandad had wanted a swing.',
      'omar: What does the ending suggest about Omar now?|He is part of the group.|He still can’t follow.|He has left the class.',
    ] },
    { id: 'title', ask: '', tip: 'A good title points to the big idea, not to one small detail.', lines: [
      'bridge: Which title best fits the bigger idea?|Built by All of Us|The Mayor’s Big Day|How to Paint a Board',
      'lights: Which title best fits the bigger idea?|Lights Off, Wings Safe|Bright Nights in Town|Why Roads Need Lights',
      'medal: Which title best fits the bigger idea?|Worth More Than Gold|The Missing Keys|How to Frame a Picture',
      'plane: Which title best fits the bigger idea?|Nineteen Tries|Over the Hedge|The Boy Who Laughed',
      'omar: Which title best fits the bigger idea?|Drawn Together|The Loudest Class|Lost in the Dirt',
    ] },
    { id: 'stands-for', ask: '', tip: 'Ask why the writer chose this object and what it reminds us of.', lines: [
      'bridge: What does the long board stand for?|everyone who helped|the cost of the bridge|the power of the mayor',
      'medal: What does the crooked drawing stand for in Mr Lal’s life?|the children he drove|the prizes he won|the art he loved to make',
      'totara: What does the thin young tree stand for at the start?|hope for later years|a quarrel next door|a job half done',
      'plane: What does the notebook stand for at the end?|learning from each try|a love of drawing|anger at a brother',
      'jacket: What does the blue zip come to stand for?|a second life|money badly spent|a mistake by the shop',
    ] },
    { id: 'too-far', ask: '', tip: 'Check each idea against the text. Which one can’t it prove?', lines: [
      'snail: Which idea goes further than the text does?|The kākā will stop flying.|A slow trip can show you more.|Being fast has a downside.',
      'lights: Which idea goes further than the text does?|Seabirds are safe from lights.|Not all lights are needed.|Lights can confuse birds.',
      'medal: Which idea goes further than the text does?|He wishes he had no medal.|He never lost the drawing.|The drawing matters to him.',
      'jacket: Which idea goes further than the text does?|No one should buy clothes.|A repair can save money.|A mended jacket can look good.',
      'omar: Which idea goes further than the text does?|Grace is the best at drawing.|Saying it louder never helped.|New people can bring ideas.',
    ] },
    { id: 'same-idea', ask: '', tip: 'Forget the topic. Look for the same lesson in a new place.', lines: [
      'bridge: Which of these shows the same bigger idea?|a meal where all bring a dish|a prize for the best cook|a cook who works alone',
      'snail: Which of these shows the same bigger idea?|walking so you can look around|taking the fastest bus|reading only the last page',
      'lights: Which of these shows the same bigger idea?|slowing the car for ducklings|buying a stronger torch|staying up late for a film',
      'totara: Which of these shows the same bigger idea?|saving photos for grandkids|picking the first ripe plum|asking neighbours for help',
      'plane: Which of these shows the same bigger idea?|fixing a recipe that flopped|buying a cake for the fair|hiding a drawing that failed',
    ] },
  ],
};
