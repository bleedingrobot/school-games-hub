import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: The quiet vowel, and wor */
export const QUIET_VOWEL: BankSkill = {
  id: 'quiet-vowel',
  help: { title: 'Listen for the soft, unclear vowel', steps: ['In a part that is not stressed, a vowel often sounds like a soft uh.', 'Say the word the long way in your head to help spell it.', 'After w, the letters or often sound like er.'] },
  types: [
    { id: 'wor', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound after w is like er. It is not spelled the way it sounds.', lines: [
      'Things went from bad to w__se.|or|er|ur',
      'The bird pulled a w__m from the soil.|or|er|ur',
      'Mum walks to w__k each morning.|or|er|ur',
      'Kiwi live in this part of the w__ld.|or|ar|ur',
      'It is w__th waiting for the hāngī.|or|er|ur',
    ] },
    { id: 'endings', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The end is soft, so picture the whole word as you have seen it written.', lines: [
      'It felt awkw__d to sit alone.|ar|or|er',
      'Pour some cold wat__ into the jug.|er|or|ar',
      'The vet is a kind of doct__.|or|ar|er',
      'She stirred sug__ into her tea.|ar|er|or',
      'The act__ bowed to the crowd.|or|ar|er',
    ] },
    { id: 'starts', ask: 'Which letter is missing?', sound: true, door: true, tip: 'The first part is said softly. Say the next part strongly and picture the word.', lines: [
      'Tell me __bout your trip.|a|u|o',
      'The ball rolled __cross the court.|a|u|e',
      'Can you play that song __gain?|a|u|e',
      'Please be p__lite to our visitors.|o|a|u',
      'Tama ate a ripe b__nana.|a|u|o',
    ] },
    { id: 'middles', ask: 'Which letter is missing?', sound: true, door: true, tip: 'Say the word slowly, giving every part its full sound.', lines: [
      'Nana gave me a block of choc__late.|o|a|u',
      'Put the paper in a sep__rate pile.|a|e|u',
      'The two twins like diff__rent music.|e|a|u',
      'The zoo has a new baby an__mal.|i|a|e',
      'We marked the date on the cal__ndar.|e|a|i',
    ] },
    { id: 'le-al-el', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These three endings sound alike, so think of how the word looks.', lines: [
      'A cam__ can go days without a drink.|el|al|le',
      'The train went into a dark tunn__.|el|al|le',
      'Dry yourself with this tow__.|el|al|le',
      'Set the plates on the tab__.|le|el|al',
      'The gate is made of strong met__.|al|el|le',
    ] },
    { id: 'soft-part', ask: 'Which part of the word is said softly?', quiet: true, tip: 'Clap the word. One clap is weaker than the other.', lines: [
      'water|ter|wa',
      'about|a|bout',
      'doctor|tor|doc',
      'again|a|gain',
      'carrot|rot|car',
    ] },
    { id: 'wor-sound', ask: '', quiet: true, tip: 'Say each word aloud and listen to the sound after the w.', lines: [
      'In which word does “or” sound like “er”?|work|fork|cork',
      'In which word does “or” sound like “er”?|word|cord|ford',
      'In which word do the letters “wor” sound like “wer”?|worm|worn|sword',
      'Which word has the same vowel sound as “bird”?|world|wore|born',
      'Which word has the same vowel sound as “her”?|worth|north|horse',
    ] },
    { id: 'same-end', ask: '', quiet: true, tip: 'Listen for a soft ending, not a strong one.', lines: [
      'Which word ends with the same soft sound as “water”?|sugar|guitar|prefer',
      'Which word ends with the same soft sound as “doctor”?|collar|explore|afar',
      'Which word ends with the same soft sound as “sister”?|actor|adore|cigar',
      'Which word ends with the same soft sound as “dollar”?|winter|before|guitar',
      'Which word ends with the same soft sound as “mirror”?|pepper|indoor|report',
    ] },
  ],
};
