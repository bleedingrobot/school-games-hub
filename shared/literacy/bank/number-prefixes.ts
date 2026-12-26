import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which beginning fits?' } satisfies Partial<BankType>;

export const NUMBER_PREFIXES: BankSkill = {
  id: 'number-prefixes',
  help: { title: 'Some word beginnings stand for numbers', steps: ['uni is 1, bi is 2, tri is 3 and quad is 4.', 'pent is 5, hex is 6 and oct is 8.', 'dec is 10 and cent is 100.'] },
  types: [
    { id: 'mean-small', ask: '', tip: 'Picture the things named. How many parts can you count?', lines: [
      'What does tri mean in triangle and tricycle?|three|two|ten',
      'What does uni mean in unicycle and unicorn?|one|two|four',
      'What does bi mean in bicycle and biplane?|two|three|one',
      'What does quad mean in quadrilateral and quad bike?|four|five|three',
      'What does tri mean in tripod and triathlon?|three|four|eight',
    ] },
    { id: 'mean-big', ask: '', tip: 'Think of a shape or a word you know with the same beginning.', lines: [
      'What does oct mean in octopus and octagon?|eight|six|ten',
      'What does pent mean in pentagon and pentathlon?|five|six|four',
      'What does hex mean in hexagon?|six|five|eight',
      'What does dec mean in decade and decagon?|ten|twelve|a hundred',
      'What does cent mean in century and centimetre?|a hundred|ten|a thousand',
    ] },
    { id: 'shapes', ...FITS, tip: 'Count the sides or corners, then find the beginning for that number.', lines: [
      'A shape with eight sides is an __agon.|oct|hex|pent',
      'A shape with five sides is a __agon.|pent|hex|oct',
      'A shape with six sides is a __agon.|hex|pent|oct',
      'A shape with ten sides is a __agon.|dec|oct|pent',
      'A shape with three corners is a __angle.|tri|quad|bi',
    ] },
    { id: 'wheels', ...FITS, tip: 'Count the wheels or wings in the sentence.', lines: [
      'A cycle with just one wheel is a __cycle.|uni|bi|tri',
      'A cycle with two wheels is a __cycle.|bi|uni|tri',
      'A little cycle with three wheels is a __cycle.|tri|bi|uni',
      'A farm bike with four wheels is a __ bike.|quad|tri|uni',
      'A plane with two sets of wings is a __plane.|bi|tri|uni',
    ] },
    { id: 'ten-hundred', ...FITS, tip: 'Is it about ten of something or a hundred of something?', lines: [
      'One hundred years is a __ury.|cent|dec|oct',
      'Ten years is a __ade.|dec|cent|oct',
      'The hundredth part of a metre is a __imetre.|cent|dec|tri',
      'A town’s hundredth birthday is its __enary.|cent|dec|oct',
      'An athletics contest with ten events is a __athlon.|dec|pent|tri',
    ] },
    { id: 'living', ...FITS, tip: 'Find the number in the sentence and match its beginning.', lines: [
      'A sea animal with eight arms is an __opus.|oct|hex|dec',
      'Three babies born at the same time are __plets.|tri|oct|uni',
      'Four babies born at the same time are __ruplets.|quad|tri|oct',
      'A race with three sports is a __athlon.|tri|dec|pent',
      'A stand with three legs is a __pod.|tri|bi|oct',
      'A one-horned horse in a story is a __corn.|uni|bi|tri',
    ] },
    { id: 'how-many', ask: '', tip: 'Look at the beginning of the shape or word. Which number is it?', lines: [
      'How many sides does a hexagon have?|6|5|8',
      'How many sides does an octagon have?|8|6|10',
      'How many sides does a pentagon have?|5|6|4',
      'How many sides does a decagon have?|10|8|12',
      'How many sides does a quadrilateral have?|4|5|3',
      'How many years are in two centuries?|200|20|2000',
    ] },
    { id: 'which-word', ask: '', tip: 'Think of the beginning for that number, then look for it.', lines: [
      'Which word has a beginning that means two?|bicycle|tricycle|unicycle',
      'Which word has a beginning that means three?|triple|double|single',
      'Which word has a beginning that means eight?|octopus|hexagon|pentagon',
      'Which word has a beginning that means four?|quadruple|biplane|tripod',
      'Which word has a beginning that means one?|uniform|bicycle|triangle',
      'Which word has a beginning that means a hundred?|century|decade|octagon',
    ] },
  ],
};
