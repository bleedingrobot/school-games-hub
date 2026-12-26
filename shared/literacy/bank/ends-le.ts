import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const ENDS_LE: BankSkill = {
  id: 'ends-le',
  help: { title: 'Many words end in “le”', steps: ['Say the word and listen for the sound at the end of “ankle”.', 'Most often it is spelled “le”, like in “ankle”.'] },
  types: [
    { id: 'double', ...LETTERS, tip: 'There is a double letter before the gap. What usually comes next?', lines: [
      'The bott__ is full of water.|le|el|il',
      'I can see a litt__ bird.|le|el|al',
      'Mia jumped in a pudd__.|le|el|il',
      'I blew a big bubb__.|le|el|al',
      'Fill the kett__ for Nana.|le|el|il',
      'Sit in the midd__ of the mat.|le|el|al',
    ], why: 'After the double letter, the sound at the end is spelled “le”, the usual way.', also: { title: 'Or try this', steps: ['“apple”, “rattle” and “paddle” follow this pattern.'] } },
    { id: 'things', ...LETTERS, tip: 'This is a naming word. Think of how “apple” ends.', lines: [
      'We sat at the tab__.|le|el|il',
      'The king lives in a cast__.|le|el|al',
      'Light the cand__ on the cake.|le|el|il',
      'My unc__ has a boat.|le|el|al',
      'We stood in a big circ__.|le|el|il',
      'Birds sing in the jung__.|le|el|al',
    ], why: 'Most naming words with this sound at the end spell it “le”, like “apple”.', also: { title: 'Or try this', steps: ['“needle”, “ankle” and “bicycle” end the same way.'] } },
    { id: 'animals', ...LETTERS, tip: 'Say the animal’s name and find the sound at the end of “apple”. How is it often spelled?', lines: [
      'The turt__ swam to the shore.|le|el|il',
      'A green beet__ sat on a leaf.|le|el|al',
      'An eag__ soared over the hills.|le|el|il',
      'The brown beag__ wagged its tail.|le|el|al',
      'A bumb__bee buzzed past my ear.|le|el|il',
    ], whys: [
      'A “turtle” ends with the usual spelling of this sound, “le”.',
      'A “beetle” ends with the usual spelling of this sound, “le”.',
      'An “eagle” ends with the usual spelling of this sound, “le”.',
      'A “beagle” ends with the usual spelling of this sound, “le”.',
      'The name is “bumble” and “bee” joined, and “bumble” ends in “le”.',
    ], also: { title: 'Or try this', steps: ['“poodle” is an animal word with the same ending.'] } },
    { id: 'doing', ...LETTERS, tip: 'This is something you can do. Think of how “giggle” ends.', lines: [
      'Can you wigg__ your toes?|le|el|al',
      'Please do not tick__ me!|le|el|il',
      'I can jugg__ three balls.|le|el|al',
      'The puppy likes to cudd__ up to me.|le|el|il',
      'Tama can whist__ a tune.|le|el|al',
      'Hot soup may dribb__ off the spoon.|le|el|il',
    ], why: 'Doing words with this sound at the end usually spell it “le”, like “giggle”.', also: { title: 'Or try this', steps: ['“wobble”, “sparkle” and “rumble” are doing words like this.'] } },
    { id: 'describing', ...LETTERS, tip: 'This word tells what something is like. Think of “little”.', lines: [
      'Her new hat is purp__.|le|el|il',
      'The sum was very simp__.|le|el|al',
      'Be gent__ with the kitten.|le|el|al',
      'Koro lit just one sing__ lamp.|le|el|al',
      'The kind winner stayed humb__.|le|el|il',
    ], why: 'Describing words with this sound at the end often use “le”, as “little” does.', also: { title: 'Or try this', steps: ['“noble”, “ample” and “nimble” end this way.'] } },
    { id: 'longer', ...LETTERS, tip: 'More letters come after the gap. Think how the base word ends.', lines: [
      'The girls gigg__d at the joke.|le|el|al',
      'The leaves rust__d in the breeze.|le|el|il',
      'We picked app__s from the tree.|le|el|il',
      'Mum cooked nood__s for tea.|le|el|al',
      'The frog’s throat made bubb__s.|le|el|il',
    ], whys: [
      'The base word is “giggle”, which ends in “le” before the “d” is added.',
      'The base word is “rustle”, which ends in “le” before the “d” is added.',
      'The base word is “apple”, which ends in “le” before the “s” is added.',
      'The base word is “noodle”, which ends in “le” before the “s” is added.',
      'The base word is “bubble”, which ends in “le” before the “s” is added.',
    ], also: { title: 'Or try this', steps: ['Take off the last letter and check the base word, as with “tables” and “table”.'] } },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', door: false, tip: 'Use the clue to find the word. Then think how that last sound is usually spelled.', lines: [
      'A round red or green fruit is an app__.|le|el|il',
      'A thing that holds your drink is a bott__.|le|el|il',
      'Not big but small is litt__.|le|el|al',
      'A thing with a wick that glows is a cand__.|le|el|il',
      'A slow animal with a shell is a turt__.|le|el|al',
    ], whys: [
      'The fruit is an “apple”, and it ends the usual way, with “le”.',
      'A drink goes in a “bottle”, which ends the usual way, with “le”.',
      '“little” means small, and it ends the usual way, with “le”.',
      'A “candle” has a wick, and it ends the usual way, with “le”.',
      'A “turtle” has a shell, and it ends the usual way, with “le”.',
    ], also: { title: 'Or try this', steps: ['Think of words like “ankle” and “maple”. These words belong with them.'] } },
    { id: 'same-as', ask: '', tip: 'Look at the last two letters of each word.', lines: [
      'Which word ends the same way as “table”?|apple|camel|pencil',
      'Which word ends the same way as “little”?|middle|tunnel|pupil',
      'Which word ends the same way as “bottle”?|kettle|towel|metal',
      'Which word ends the same way as “purple”?|turtle|squirrel|animal',
      'Which word ends the same way as “candle”?|handle|travel|fossil',
      'Which word ends the same way as “jungle”?|single|angel|April',
    ], whys: [
      '“table” and “apple” both end in “le”.',
      '“little” and “middle” both end in “le”.',
      '“bottle” and “kettle” both end in “le”.',
      '“purple” and “turtle” both end in “le”.',
      '“candle” and “handle” both end in “le”.',
      '“jungle” and “single” both end in “le”.',
    ], also: { title: 'Or try this', steps: ['These endings can sound alike, so use your eyes as well as your ears.'] } },
  ],
};
