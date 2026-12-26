import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const ENDS_LE: BankSkill = {
  id: 'ends-le',
  help: { title: 'Many words end in le', steps: ['Say the word and listen for the ul sound at the end.', 'Most often it is spelled le, like in table.'] },
  types: [
    { id: 'double', ...LETTERS, tip: 'There is a double letter before the gap. What usually comes next?', lines: [
      'The bott__ is full of water.|le|el|il',
      'I can see a litt__ bird.|le|el|al',
      'Mia jumped in a pudd__.|le|el|il',
      'I blew a big bubb__.|le|el|al',
      'Fill the kett__ for Nana.|le|el|il',
      'Sit in the midd__ of the mat.|le|el|al',
    ] },
    { id: 'things', ...LETTERS, tip: 'This is a naming word. Think of how apple ends.', lines: [
      'We sat at the tab__.|le|el|il',
      'The king lives in a cast__.|le|el|al',
      'Light the cand__ on the cake.|le|el|il',
      'My unc__ has a boat.|le|el|al',
      'We stood in a big circ__.|le|el|il',
      'Birds sing in the jung__.|le|el|al',
    ] },
    { id: 'animals', ...LETTERS, tip: 'This is an animal. Its name ends like many other short words do.', lines: [
      'The turt__ swam to the shore.|le|el|il',
      'A green beet__ sat on a leaf.|le|el|al',
      'An eag__ soared over the hills.|le|el|il',
      'The brown beag__ wagged its tail.|le|el|al',
      'A bumb__bee buzzed past my ear.|le|el|il',
    ] },
    { id: 'doing', ...LETTERS, tip: 'This is something you can do. Think of how giggle ends.', lines: [
      'Can you wigg__ your toes?|le|el|al',
      'Please do not tick__ me!|le|el|il',
      'I can jugg__ three balls.|le|el|al',
      'The puppy likes to cudd__ up to me.|le|el|il',
      'Tama can whist__ a tune.|le|el|al',
      'Hot soup may dribb__ off the spoon.|le|el|il',
    ] },
    { id: 'describing', ...LETTERS, tip: 'This word tells what something is like. Think of little.', lines: [
      'Her new hat is purp__.|le|el|il',
      'The sum was very simp__.|le|el|al',
      'Be gent__ with the kitten.|le|el|al',
      'Koro lit just one sing__ lamp.|le|el|al',
      'The kind winner stayed humb__.|le|el|il',
    ] },
    { id: 'longer', ...LETTERS, tip: 'The ending has more letters after it. The base word still ends the usual way.', lines: [
      'The girls gigg__d at the joke.|le|el|al',
      'The leaves rust__d in the breeze.|le|el|il',
      'We picked app__s from the tree.|le|el|il',
      'Mum cooked nood__s for tea.|le|el|al',
      'The frog’s throat made bubb__s.|le|el|il',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', door: false, tip: 'Say the word out loud first, then picture how it looks in a book.', lines: [
      'A round red or green fruit is an app__.|le|el|il',
      'A thing that holds your drink is a bott__.|le|el|il',
      'Not big but small is litt__.|le|el|al',
      'A thing with a wick that glows is a cand__.|le|el|il',
      'A slow animal with a shell is a turt__.|le|el|al',
    ] },
    { id: 'same-as', ask: '', tip: 'Look at the last two letters of each word.', lines: [
      'Which word ends the same way as “table”?|apple|camel|pencil',
      'Which word ends the same way as “little”?|middle|tunnel|pupil',
      'Which word ends the same way as “bottle”?|kettle|towel|metal',
      'Which word ends the same way as “purple”?|turtle|squirrel|animal',
      'Which word ends the same way as “candle”?|handle|travel|fossil',
      'Which word ends the same way as “jungle”?|single|angel|April',
    ] },
  ],
};
