import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell ar, or, er, ir and ur */
export const SPELL_AR_OR_ER: BankSkill = {
  id: 'spell-ar-or-er',
  help: { title: 'The r changes the vowel', steps: ['“ar” is in yard. “or” is in torch.', '“er”, “ir” and “ur” can sound alike: fern, stir, hurl.', 'Try each one. Which looks like a word you’ve read?'] },
  types: [
    { id: 'ar-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in arm.', lines: [
      'We got in the c__.|ar|er|or',
      'I can see a bright st__.|ar|or|ur',
      'We play on the swings at the p__k.|ar|ir|ur',
      'The jam is in a j__.|ar|or|ir',
      'The hay is kept in the b__n.|ar|ir|er',
    ], why: 'The sound you hear in arm is spelled “ar” here.', also: { title: 'Same family', steps: ['Art, card and yarn share a spelling.', 'So do bark, harm and party.'] } },
    { id: 'or-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Think of the sound in for.', lines: [
      'The farmer rode a brown h__se.|or|ar|ur',
      'We had hot c__n for tea.|or|ar|ir',
      'The st__m shook the trees.|or|ar|ir',
      'A rose has a sharp th__n.|or|ar|er',
      'Netball is a fun sp__t.|or|ar|er',
    ], why: 'The sound you hear in for is spelled “or” here.', also: { title: 'Same family', steps: ['Cord, pork and story share a spelling.', 'So do torn, fort and port.'] } },
    { id: 'ir-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'It sounds like the end of her. Which looks right?', lines: [
      'A b__d sat on the fence.|ir|ar|or',
      'The g__l has a kite.|ir|ar|or',
      'Wash the d__t off your knees.|ir|or|oo',
      'Hana came f__st in the race.|ir|ar|or',
      'Mei has a long red sk__t.|ir|ar|oo',
    ], whys: [
      'Bird uses “ir”, like third.',
      'Girl uses “ir”, like twirl.',
      'Dirt uses “ir”, like shirt.',
      'First uses “ir”, like thirst.',
      'Skirt uses “ir”, like flirt.',
    ], also: { title: 'Same family', steps: ['Stir, third and twirl share a spelling.', 'So do shirt, firm and chirp.'] } },
    { id: 'er-end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Try the most common end spelling. Does it look right?', lines: [
      'We swam in the riv__.|er|ar|or',
      'I sent Nana a lett__.|er|ar|or',
      'It is hot in summ__.|er|ar|or',
      'My little sist__ can hop.|er|ar|or',
      'A tig__ has stripes.|er|ar|or',
    ], why: 'The soft end sound here is spelled “er”.', also: { title: 'Same family', steps: ['Water, better and under end alike.', 'So do hammer and winter.'] } },
    { id: 'ur-words', ask: 'Which letters are missing?', sound: true, door: true, tip: 'It sounds like the end of her. Which looks right?', lines: [
      'It is my t__n to bat.|ur|ar|or',
      'The n__se put a plaster on me.|ur|ar|or',
      'I like my p__ple socks.|ur|ar|or',
      'Leo fell and h__t his arm.|ur|ar|or',
      'We watched them s__f on the waves.|ur|ar|or',
    ], whys: [
      'Turn uses “ur”, like burn.',
      'Nurse uses “ur”, like purse.',
      'Purple uses “ur”, like curl.',
      'Hurt uses “ur”, like burst.',
      'Surf uses “ur”, like turf.',
    ], also: { title: 'Same family', steps: ['Burn, curl and church share a spelling.', 'So do purse and burst.'] } },
    { id: 'ar-or', ask: 'Which word fits?', tip: 'Say each word, then try it in the sentence.', lines: [
      'We eat with a knife and __.|fork|fern|firm',
      'The cows live on a __.|farm|form|firm',
      'A __ swims in the sea.|shark|shirt|short',
      'The grass is too __ to mow.|short|sharp|shirt',
      'I blew the __ on my bike.|horn|hard|herd',
    ], whys: [
      'You eat with a fork. A fern is a plant.',
      'Cows live on a farm. Firm means hard.',
      'A shark swims. A shirt is something you wear.',
      'Short grass needs no mowing. Sharp things cut.',
      'A bike has a horn. A herd is many cows.',
    ], also: { title: 'Vowel check', steps: ['The vowel before “r” changes the word.', 'Say each one slowly and hear it.'] } },
    { id: 'has-sound', ask: '', quiet: true, tip: 'Say each word aloud and listen for the sound.', lines: [
      'Which word has the same sound as the middle of “barn”?|card|cord|curd',
      'Which word has the same sound as the middle of “fork”?|born|barn|burn',
      'Which word has the same sound as the middle of “bird”?|hurt|heart|hat',
      'Which word has the same sound as the end of “car”?|far|for|fur',
      'Which word has the same sound as the middle of “turn”?|girl|goal|gate',
    ], whys: [
      'Barn and card have the same “ar” sound.',
      'Fork and born have the same “or” sound.',
      'Bird and hurt sound alike, with different letters.',
      'Car and far end with the same “ar” sound.',
      'Turn and girl sound alike, with different letters.',
    ], also: { title: 'Ears first', steps: ['Say the sound on its own.', 'Different letters can make the same sound.'] } },
    { id: 'rhyme-r', ask: '', tip: 'Rhymes sound the same from the vowel to the end.', lines: [
      'Which word rhymes with “star”?|jar|jam|for',
      'Which word rhymes with “corn”?|horn|barn|burn',
      'Which word rhymes with “her”?|fur|far|for',
      'Which word rhymes with “park”?|dark|duck|pork',
      'Which word rhymes with “bird”?|word|ward|bead',
    ], whys: [
      'Star and jar both end with “ar”.',
      'Corn and horn both end with “orn”.',
      'Her and fur sound the same at the end.',
      'Park and dark both end with “ark”.',
      'Bird and word sound the same at the end.',
    ], also: { title: 'Change the start', steps: ['Say the word without its first sound.', 'The rhyme keeps that same ending.'] } },
  ],
};
