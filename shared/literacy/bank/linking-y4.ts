import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which linking word fits?' } satisfies Partial<BankType>;

export const LINKING_Y4: BankSkill = {
  id: 'linking-y4',
  help: { title: 'What job does the linking word do?', steps: ['because gives the reason.', 'but shows a problem or a surprise.', 'or gives another choice.'] },
  types: [
    { id: 'because', ...FITS, tip: 'Ask “why?” Does the last part tell you the reason?', lines: [
      'I wore a coat __ it was cold.|because|but|or',
      'We stayed inside __ it was raining.|because|but|or',
      'Tama was late __ he missed the bus.|because|but|or',
      'The plant died __ nobody watered it.|because|but|or',
      'I like summer __ we go camping.|because|but|or',
      'She was tired __ she had not slept.|because|but|or',
    ] },
    { id: 'because-first', ...FITS, tip: 'Which word tells you the reason is coming next?', lines: [
      '__ it was hot, we went for a swim.|Because|But|Or',
      '__ the road was shut, we went home.|Because|But|Or',
      '__ I was sick, I missed the trip.|Because|But|Or',
      '__ the shop was closed, we had no milk.|Because|But|Or',
      '__ the dog was muddy, Dad washed him.|Because|But|Or',
    ] },
    { id: 'but', ...FITS, tip: 'Is the last part a problem, or not what you hoped for?', lines: [
      'I wanted to swim, __ the pool was shut.|but|because|or',
      'I set my alarm, __ it did not ring.|but|because|or',
      'I saved you some cake, __ the dog ate it.|but|because|or',
      'Mum planted seeds, __ nothing grew.|but|because|or',
      'He tried to lift the box, __ it was too heavy.|but|because|or',
      'We knocked on the door, __ nobody was home.|but|because|or',
    ] },
    { id: 'but-surprise', ...FITS, tip: 'Are the two parts different from each other?', lines: [
      'The dog is small, __ his bark is loud.|but|because|or',
      'My sister likes peas, __ I do not.|but|because|or',
      'The soup smells odd, __ it tastes great.|but|because|or',
      'The car is old, __ it still goes fast.|but|because|or',
      'It was sunny, __ the wind was cold.|but|because|or',
      'The test looked hard, __ it was easy.|but|because|or',
    ] },
    { id: 'or-question', ...FITS, tip: 'Is someone being asked to choose?', lines: [
      'Do you want milk __ juice?|or|but|because',
      'Shall we walk __ take the bus?|or|but|because',
      'Is your cat black __ white?|or|but|because',
      'Would you like to read __ draw?|or|but|because',
      'Did you win __ lose?|or|but|because',
      'Is it Monday __ Tuesday today?|or|but|because',
    ] },
    { id: 'or-else', ...FITS, tip: 'Does the last part say what will go wrong if you do not do it?', lines: [
      'Hurry up, __ we will miss the bus.|or|but|so',
      'Wear a hat, __ you will get burnt.|or|but|so',
      'Shut the gate, __ the sheep will get out.|or|but|so',
      'Eat your ice cream now, __ it will melt.|or|but|so',
      'Hold on tight, __ you will fall.|or|but|so',
    ] },
    { id: 'finish', ask: 'Which ending fits?', tip: 'Look at the linking word. Does it want a reason, a problem or a choice?', lines: [
      'I was happy because __.|we won the game|I lost my lunch',
      'I was hungry, but __.|the cupboard was empty|I wanted some food',
      'We can play inside, or __.|we can go to the park|it is raining hard',
      'Ana put on boots because __.|the ground was muddy|she went barefoot',
      'The kite went up, but __.|it soon fell down|it flew very well',
      'You can have an apple, or __.|you can have a pear|apples are red',
    ] },
    { id: 'job', ask: '', tip: 'Read the part after the linking word. What is it telling you?', lines: [
      '“I stayed home because I was sick.” What does because tell you?|the reason|a choice|a surprise',
      '“Tea or coffee?” What does or give you?|a choice|a reason|a surprise',
      '“She fell, but she kept running.” What does but show?|a surprise|a reason|a choice',
      '“We cheered because our team won.” What does because tell you?|the reason|a choice|a problem',
      '“Swim or stay on the sand.” What does or give you?|a choice|a reason|a problem',
      '“I called you, but you were out.” What does but show?|a problem|a reason|a choice',
    ] },
  ],
};
