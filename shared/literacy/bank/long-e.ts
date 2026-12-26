import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const LONG_E: BankSkill = {
  id: 'long-e',
  help: { title: 'Long e at the end: y or ey', steps: ['Most words end in y, like happy.', 'Some words end in ey, like money.', 'Before adding s, a y often changes to ie.'] },
  types: [
    { id: 'ey-n', ...LETTERS, tip: 'Look at the letter before the gap. Think of how key ends.', lines: [
      'I saved my mon__ for a bike.|ey|y|ie',
      'A donk__ lives on the farm.|ey|y|ea',
      'The bees made sweet hon__.|ey|y|ie',
      'A monk__ swung from the branch.|ey|y|ie',
      'Smoke came out of the chimn__.|ey|y|ie',
      'It was a long journ__ to Nana’s house.|ey|y|ie',
    ] },
    { id: 'ey-other', ...LETTERS, tip: 'These words end the same way as key. Which two letters is that?', lines: [
      'We walked down into the green vall__.|ey|y|ie',
      'Sione wore his new rugby jers__.|ey|y|ie',
      'The turk__ made a loud noise.|ey|y|ie',
      'The jock__ patted the horse.|ey|y|ie',
      'Ana plays hock__ on Saturdays.|ey|y|ie',
      'We lifted the bucket with a pull__.|ey|y|ie',
    ] },
    { id: 'y-things', ...LETTERS, tip: 'Most naming words end with just one letter here.', lines: [
      'The pupp__ chewed my shoe.|y|ey|ee',
      'The bab__ is fast asleep.|y|ey|ee',
      'My whole famil__ went camping.|y|ey|ee',
      'You can come to my part__.|y|ey|ee',
      'The bunn__ nibbled a carrot.|y|ey|ee',
      'Auckland is a very big cit__.|y|ey|ee',
    ] },
    { id: 'y-describe', ...LETTERS, tip: 'These words tell what something is like. How do most of them end?', lines: [
      'It is a bright and sunn__ day.|y|ey|ie',
      'Dad told a very funn__ joke.|y|ey|ie',
      'My boots are all mudd__.|y|ey|ie',
      'The kitten looks sleep__.|y|ey|ie',
      'It is too wind__ for the tent.|y|ey|ie',
      'Tama was happ__ with his prize.|y|ey|ie',
    ] },
    { id: 'ly', ...LETTERS, tip: 'These words tell how something is done. They end like safely.', lines: [
      'The snail moved slowl__.|y|ey|ee',
      'Hana crept quietl__ to the door.|y|ey|ee',
      'We quickl__ packed our bags.|y|ey|ee',
      'The knight fought bravel__.|y|ey|ee',
      'Mia gladl__ shared her lunch.|y|ey|ee',
      'The bird sang sweetl__.|y|ey|ee',
    ] },
    { id: 'numbers', ...LETTERS, tip: 'Think about how the word plenty ends.', lines: [
      'Ten and ten make twent__.|y|ey|ee',
      'Ten more than twenty is thirt__.|y|ey|ee',
      'Four lots of ten make fort__.|y|ey|ee',
      'Half of one hundred is fift__.|y|ey|ee',
      'Six tens make sixt__.|y|ey|ee',
      'Ten less than one hundred is ninet__.|y|ey|ee',
    ] },
    { id: 'ies', ...LETTERS, tip: 'There is more than one. What does the y turn into before the s?', lines: [
      'The dog had five pupp__s.|ie|y|ey',
      'Both bab__s were smiling.|ie|y|ey',
      'Nana reads us funny stor__s.|ie|y|ee',
      'I have been to two part__s this week.|ie|y|ey',
      'Big cit__s have tall buildings.|ie|y|ey',
      'Two fluffy bunn__s hopped by.|ie|y|ey',
    ] },
    { id: 'same-as', ask: '', tip: 'Say both words, then picture the letters at the end of each one.', lines: [
      'Which word ends the same way as “money”?|honey|sunny|puppy',
      'Which word ends the same way as “happy”?|jelly|donkey|valley',
      'Which word ends the same way as “monkey”?|chimney|funny|baby',
      'Which word ends the same way as “baby”?|lady|turkey|hockey',
      'Which word ends the same way as “key”?|jersey|party|family',
      'Which word ends the same way as “sunny”?|muddy|journey|jockey',
    ] },
  ],
};
