import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: The quiet vowel, and wor */
export const QUIET_VOWEL: BankSkill = {
  id: 'quiet-vowel',
  help: { title: 'Listen for the soft, unclear vowel', steps: ['In a part that is not stressed, a vowel often sounds like the start of about.', 'Say the word the long way in your head to help spell it.', 'After “w”, the letters “or” often sound like the end of her.'] },
  types: [
    { id: 'wor', ask: 'Which letters are missing?', sound: true, door: true, tip: 'After “w”, the sound at the end of her has its own usual spelling. Think how word is spelled.', lines: [
      'Things went from bad to w__se.|or|er|ur',
      'The bird pulled a w__m from the soil.|or|er|ur',
      'Mum walks to w__k each morning.|or|er|ur',
      'Kiwi live in this part of the w__ld.|or|ar|ur',
      'It is w__th waiting for the hāngī.|or|er|ur',
    ], why: 'After “w”, the sound at the end of her is often spelled “or”.', also: { title: 'Or try this', steps: ['Words like word, worst and worship belong to this family.'] } },
    { id: 'endings', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word the long way, with a strong ending. Try each spelling and see which looks right.', lines: [
      'It felt awkw__d to sit alone.|ar|or|er',
      'Pour some cold wat__ into the jug.|er|or|ar',
      'The vet is a kind of doct__.|or|ar|er',
      'She stirred sug__ into her tea.|ar|er|or',
      'The act__ bowed to the crowd.|or|ar|er',
    ], whys: [
      'Awkward ends in “ward”, the same as forward and backward.',
      'Water ends in “er”, like many everyday words such as river.',
      'Doctor ends in “or”, just as sailor and visitor do.',
      'Sugar ends in “ar”, like collar and dollar.',
      'A person who acts is an actor, spelled with “or”.',
    ], also: { title: 'Or try this', steps: ['Forward and backward share an ending.', 'Farmer, sailor and beggar name people, with three different endings.'] } },
    { id: 'starts', ask: 'Which letter is missing?', sound: true, door: true, tip: 'The first part is said softly. Try each letter and think of words that start the same way.', lines: [
      'Tell me __bout your trip.|a|u|o',
      'The ball rolled __cross the court.|a|u|e',
      'Can you play that song __gain?|a|u|e',
      'Please be p__lite to our visitors.|o|a|u',
      'Tama ate a ripe b__nana.|a|u|o',
    ], whys: [
      'About begins with “a”, like away and along.',
      'Across begins with “a” and then has the word cross.',
      'Again begins with “a”, just as ago and ahead do.',
      'Polite has “o” in its first part, even though it sounds soft.',
      'Banana starts with “ba”, and all its vowels are the same letter.',
    ], also: { title: 'Or try this', steps: ['Words like ago, along and alone start with this soft sound.', 'Police and potato have a soft first part too.'] } },
    { id: 'middles', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Think of a family word where that part is clear. Or try each letter and see which looks right.', lines: [
      'Nana gave me a block of choc__late.|o|a|u',
      'Put the paper in a sep__rate pile.|a|e|u',
      'The two twins like diff__rent music.|e|a|u',
      'The zoo has a new baby an__mal.|i|a|e',
      'We marked the date on the cal__ndar.|e|a|i',
    ], whys: [
      'Chocolate has a quiet “o” after “choc”. Say it slowly: choc, o, late.',
      'Separate has “par” in the middle. Say it slowly: se, par, ate.',
      'Different comes from differ, which keeps the “e” after “ff”.',
      'Animal has an “i” in the middle. Say it slowly: an, i, mal.',
      'Say calendar the long way, cal, en, dar, to hear the “e”.',
    ], also: { title: 'Or try this', steps: ['Factory, family and history hide a soft part too. Say them the long way.'] } },
    { id: 'le-al-el', ask: 'Which letters are missing?', sound: true, door: true, tip: '“el” often follows “m”, “n” or “w”, and “le” often follows “b” or “p”. After “t”, try all three.', lines: [
      'A cam__ can go days without a drink.|el|al|le',
      'The train went into a dark tunn__.|el|al|le',
      'Dry yourself with this tow__.|el|al|le',
      'Set the plates on the tab__.|le|el|al',
      'The gate is made of strong met__.|al|el|le',
    ], whys: [
      'After “m” the ending is often “el”.',
      'After “n” the ending is often “el”, as in funnel.',
      'After “w” the ending is often “el”, as in trowel.',
      'After “b” the ending is often “le”, as in cable.',
      'Metal ends in “al”, like petal and medal.',
    ], also: { title: 'Or try this', steps: ['Kennel, flannel and vowel share one ending.', 'Bubble, apple and pebble share another.'] } },
    { id: 'soft-part', ask: 'Which part of the word is said softly?', quiet: true, tip: 'Clap the word. One clap is weaker than the other.', lines: [
      'water|ter|wa',
      'about|a|bout',
      'doctor|tor|doc',
      'again|a|gain',
      'carrot|rot|car',
    ], whys: [
      'The voice pushes on the start of water, so “ter” is soft.',
      'The voice pushes on “bout”, so the “a” is soft.',
      'The voice pushes on “doc”, so “tor” is soft.',
      'The voice pushes on “gain”, so the “a” is soft.',
      'The voice pushes on “car”, so “rot” is soft.',
    ] },
    { id: 'wor-sound', ask: '', quiet: true, tip: 'Say each word aloud. Listen for the vowel sound you hear in her.', lines: [
      'In which word does “or” sound like “er”?|work|fork|cork',
      'In which word does “or” sound like “er”?|word|cord|ford',
      'In which word do the letters “wor” sound like “wer”?|worm|worn|sword',
      'Which word has the same vowel sound as “bird”?|world|wore|born',
      'Which word has the same vowel sound as “her”?|worth|north|horse',
    ], whys: [
      'Work has the sound in her. Fork and cork sound like for.',
      'Word has the sound in her. Cord and ford sound like for.',
      'Worm has the sound in her. Worn and sword do not.',
      'World has the same sound as bird. Wore and born do not.',
      'Worth has the same sound as her. North and horse do not.',
    ] },
    { id: 'same-end', ask: '', quiet: true, tip: 'Listen for a soft ending, not a strong one.', lines: [
      'Which word ends with the same soft sound as “water”?|sugar|guitar|prefer',
      'Which word ends with the same soft sound as “doctor”?|collar|explore|afar',
      'Which word ends with the same soft sound as “sister”?|actor|adore|cigar',
      'Which word ends with the same soft sound as “dollar”?|winter|before|guitar',
      'Which word ends with the same soft sound as “mirror”?|pepper|indoor|report',
    ], whys: [
      'Sugar ends softly, like water. Guitar and prefer end strongly.',
      'Collar ends softly, like doctor. Explore and afar end strongly.',
      'Actor ends softly, like sister. Adore and cigar end strongly.',
      'Winter ends softly, like dollar. Before and guitar end strongly.',
      'Pepper ends softly, like mirror. Indoor and report do not.',
    ] },
  ],
};
