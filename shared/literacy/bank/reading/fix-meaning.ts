import type { BankSkill } from '../bank';

/** RS.Y2.CMP.STR.P1: When it stops making sense */
export const FIX_MEANING: BankSkill = {
  id: 'fix-meaning',
  help: { title: 'Stop and fix it', steps: ['Ask if it makes sense.', 'If it does not, stop and read that part again.', 'Check each word and who is doing what.'] },
  texts: {
    tia: 'Tia had bare feet. Then she tied her laces.',
    ice: 'Leo got an ice block. He blew on it because it was too hot. Then he ate it on the step.',
    night: 'It was the middle of the night. The sun shone brightly, so Mia put on her sun hat.',
    cake: 'Aroha mixed flour, eggs and milk. She put the tin in the fridge to bake. Soon the cake was hot and brown.',
    swim: 'Ana put on her togs and goggles. She dived into the sandpit and swam two lengths.',
    kite: 'There was no wind at all. Ben’s kite flew high and pulled hard on its string.',
    talk: '“Can I have a turn?” asked Priya. “Soon,” said Sione. “I will have one more go. Then it is all yours.”',
    dog: 'Max the dog ran into the sea. He got wet. Then he came out and shook. Now Wiremu was wet too!',
    fish: 'Hana went fishing with Koro. She threw in her line. Soon she felt a tug. She pulled up a big fish.',
  },
  types: [
    { id: 'what-is-odd', ask: '', tip: 'Picture it in your head. What cannot happen?', lines: [
      'tia: What does not make sense?|tying her laces|having bare feet|that it is Tia',
      'ice: What does not make sense?|an ice block being hot|eating on a step|Leo having an ice block',
      'night: What does not make sense?|the sun shining then|Mia having a hat|it being night',
      'swim: What does not make sense?|swimming in sand|wearing goggles|putting on togs',
      'kite: What does not make sense?|a kite up with no wind|a kite having a string|Ben having a kite',
    ] },
    { id: 'wrong-word', ask: 'Which word does not make sense here?', tip: 'Read it again and stop at each word.', lines: [
      'cake: She put the tin in the fridge to bake.|fridge|tin|bake',
      'swim: She dived into the sandpit and swam.|sandpit|dived|swam',
      'ice: He blew on it because it was too hot.|hot|blew|because',
      'night: The sun shone, so Mia put on her hat.|sun|hat|Mia',
      'tia: Then she tied her laces.|laces|Then|she',
    ] },
    { id: 'fix-word', ask: 'Which word would fix it?', tip: 'Pick the word that fits the rest of the story.', lines: [
      'cake: She put the tin in the __ to bake.|oven|sink|cupboard',
      'swim: She dived into the __ and swam two lengths.|pool|garden|bath mat',
      'night: The __ shone brightly in the night.|moon|rain|cloud',
      'ice: He licked it slowly because it was too __.|cold|hot|loud',
      'kite: Ben’s kite flew high, as there was lots of __.|wind|mud|fog',
    ] },
    { id: 'what-to-do', ask: '', tip: 'Good readers go back and check.', lines: [
      'talk: You lose track of who is talking. What helps most?|read that part again|skip to the end|shut the book',
      'cake: The part about the fridge seems odd. What should you do?|stop and read it again|read on much faster|leave that page out',
      'fish: You do not know what a tug is. What helps most?|read the words around it|count the letters in it|skip the whole story',
      'dog: You forget why Wiremu got wet. What should you do?|go back and reread|guess and move on|look at the back cover',
      'kite: A sentence does not sound right. What is a good first step?|read it again slowly|turn two pages|stop reading for good',
    ] },
    { id: 'track-who', ask: '', tip: 'Go back and read who says or does each thing.', lines: [
      'talk: Who wants a turn?|Priya|Sione|Mum',
      'talk: Who says they will have one more go?|Sione|Priya|the teacher',
      'dog: Who shook?|Max|Wiremu|the sea',
      'fish: Who felt the tug?|Hana|Koro|the fish',
      'dog: Who got wet last?|Wiremu|Max|a fish',
    ] },
    { id: 'where-to-look', ask: 'Which part should you read again?', tip: 'Think where the story first told you that.', lines: [
      'fish: You forget who went with Hana.|the first sentence|the last sentence|the part about the tug',
      'dog: You forget how Max got wet.|the start|the very end|the part about Wiremu',
      'cake: You forget what Aroha mixed.|the first sentence|the middle sentence|the last sentence',
      'talk: You forget who asked for a turn.|the first line|the last line|the part about one go',
      'ice: You forget where Leo ate it.|the last sentence|the first sentence|the part about blowing',
    ] },
    { id: 'change-it', ask: 'Which change makes it make sense?', tip: 'Change the part that cannot happen.', lines: [
      'tia: Tia had bare feet. Then she tied her laces.|She had shoes on.|She had no toes.|She sat on the mat.',
      'night: The sun shone in the night.|It was midday.|Mia had no hat.|It was very dark.',
      'kite: The kite flew with no wind.|It was a windy day.|The kite was red.|Ben was tall.',
      'swim: Ana swam in the sandpit.|She swam at the pool.|She wore a red cap.|She swam three lengths.',
      'ice: Leo blew on the hot ice block.|He had a hot pie.|He had two ice blocks.|He sat on a chair.',
    ] },
    { id: 'odd-sentence', ask: '', tip: 'Go back to the story and check what it told you.', lines: [
      'tia: Why can Tia not tie her laces?|Her feet are bare.|She has lost her bag.|She is asleep.',
      'cake: Why is a fridge wrong for baking?|It is cold.|It is brown.|It is too small.',
      'ice: Why would Leo not need to blow on it?|It is cold already.|He is on the step.|It is all gone.',
      'swim: Why can Ana not swim there?|There is only sand.|She has no togs.|It is too deep.',
      'kite: Why would the kite not fly?|There is no wind.|It has no string.|It is too high.',
    ] },
  ],
};
