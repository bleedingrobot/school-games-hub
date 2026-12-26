import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell ar, or, er, ir and ur */
export const SPELL_AR_OR_ER: BankSkill = {
  id: 'spell-ar-or-er',
  help: { title: 'The r changes the vowel', steps: ['ar is in car. or is in fork.', 'er, ir and ur can all make the same sound, as in her, bird and fur.', 'Picture the word to choose the right spelling.'] },
  types: [
    { id: 'ar-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in arm.', lines: [
      'We got in the c__.|ar|er|or',
      'I can see a bright st__.|ar|or|ur',
      'We play on the swings at the p__k.|ar|ir|ur',
      'The jam is in a j__.|ar|or|ir',
      'The hay is kept in the b__n.|ar|ir|er',
    ] },
    { id: 'or-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in for.', lines: [
      'The farmer rode a brown h__se.|or|ar|ur',
      'We had hot c__n for tea.|or|ar|ir',
      'The st__m shook the trees.|or|ar|ir',
      'A rose has a sharp th__n.|or|ar|er',
      'Netball is a fun sp__t.|or|ar|er',
    ] },
    { id: 'ir-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is like the one in her. Picture the word.', lines: [
      'A b__d sat on the fence.|ir|ar|or',
      'The g__l has a kite.|ir|ar|or',
      'Wash the d__t off your knees.|ir|or|oo',
      'Hana came f__st in the race.|ir|ar|or',
      'Mei has a long red sk__t.|ir|ar|oo',
    ] },
    { id: 'er-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is at the end of the word.', lines: [
      'We swam in the riv__.|er|ar|or',
      'I sent Nana a lett__.|er|ar|or',
      'It is hot in summ__.|er|ar|or',
      'My little sist__ can hop.|er|ar|or',
      'A tig__ has stripes.|er|ar|or',
    ] },
    { id: 'ur-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound is like the one in fur. Picture the word.', lines: [
      'It is my t__n to bat.|ur|ar|or',
      'The n__se put a plaster on me.|ur|ar|or',
      'I like my p__ple socks.|ur|ar|or',
      'Leo fell and h__t his arm.|ur|ar|or',
      'We watched them s__f on the waves.|ur|ar|or',
    ] },
    { id: 'ar-or', ask: 'Which word fits?', tip: 'Say each word and listen for the sound in the middle.', lines: [
      'We eat with a knife and __.|fork|fern|firm',
      'The cows live on a __.|farm|form|firm',
      'A __ swims in the sea.|shark|shirt|short',
      'The grass is too __ to mow.|short|sharp|shirt',
      'I blew the __ on my bike.|horn|hard|herd',
    ] },
    { id: 'has-sound', ask: '', quiet: true, tip: 'Say each word aloud and listen for the sound.', lines: [
      'Which word has the same sound as the middle of “barn”?|card|cord|curd',
      'Which word has the same sound as the middle of “fork”?|born|barn|burn',
      'Which word has the same sound as the middle of “bird”?|hurt|heart|hat',
      'Which word has the same sound as the end of “car”?|far|for|fur',
      'Which word has the same sound as the middle of “turn”?|girl|goal|gate',
    ] },
    { id: 'rhyme-r', ask: '', tip: 'A rhyming word ends with the same sound.', lines: [
      'Which word rhymes with “star”?|jar|jam|for',
      'Which word rhymes with “corn”?|horn|barn|burn',
      'Which word rhymes with “her”?|fur|far|for',
      'Which word rhymes with “park”?|dark|duck|pork',
      'Which word rhymes with “bird”?|word|ward|bead',
    ] },
  ],
};
