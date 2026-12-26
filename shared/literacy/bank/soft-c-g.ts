import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const SOFT_C_G: BankSkill = {
  id: 'soft-c-g',
  help: { title: 'Soft “c” and soft “g”', steps: ['“c” often sounds like “s” before “e”, “i” or “y”.', '“g” often sounds like “j” before “e”, “i” or “y”.', 'Before “a”, “o” and “u” they usually sound hard, as in “cat” and “go”.'] },
  types: [
    { id: 'c-soft', ask: '', tip: 'Look at the letter after each “c”. Is it “e”, “i” or “y”?', lines: [
      'Which word has a c that sounds like s?|pencil|candle|picnic',
      'Which word has a c that sounds like s?|city|cat|cup',
      'Which word has a c that sounds like s?|ice|cake|car',
      'Which word has a c that sounds like s?|face|cow|coat',
      'Which word has a c that sounds like s?|dance|duck|clock',
      'Which word has a c that sounds like s?|mice|music|cold',
    ], whys: [
      'In “pencil” the “c” comes before “i”, so it sounds like “s”.',
      'In “city” the “c” comes before “i”, so it sounds like “s”.',
      'In “ice” the “c” comes before “e”, so it sounds like “s”.',
      'In “face” the “c” comes before “e”, so it sounds like “s”.',
      'In “dance” the “c” comes before “e”, so it sounds like “s”.',
      'In “mice” the “c” comes before “e”, so it sounds like “s”.',
    ] },
    { id: 'g-soft', ask: '', tip: 'Say each word. Listen for the sound at the start of jam.', lines: [
      'Which word has a g that sounds like j?|giant|garden|goat',
      'Which word has a g that sounds like j?|gem|gum|gate',
      'Which word has a g that sounds like j?|magic|wagon|flag',
      'Which word has a g that sounds like j?|page|pig|bag',
      'Which word has a g that sounds like j?|giraffe|grass|frog',
      'Which word has a g that sounds like j?|orange|goose|dragon',
    ], whys: [
      '“giant” starts with the sound in “jam”. Its “g” comes before “i”.',
      '“gem” starts with the sound in “jam”. Its “g” comes before “e”.',
      'In “magic” the “g” comes before “i” and sounds like “j”.',
      'In “page” the “g” comes before “e” and sounds like “j”.',
      '“giraffe” starts with the sound in “jam”. Its “g” comes before “i”.',
      'In “orange” the “g” comes before “e” and sounds like “j”.',
    ] },
    { id: 'c-hard', ask: '', tip: 'Look for a “c” that sounds like the “k” in “kite”.', lines: [
      'Which word has a c that sounds like k?|camel|cereal|fence',
      'Which word has a c that sounds like k?|carrot|city|rice',
      'Which word has a c that sounds like k?|doctor|pencil|price',
      'Which word has a c that sounds like k?|cold|cent|place',
      'Which word has a c that sounds like k?|cup|city|ice',
    ], whys: [
      'In “camel” the “c” comes before “a”, so it has a hard sound.',
      'In “carrot” the “c” comes before “a”, so it has a hard sound.',
      'In “doctor” the “c” comes before “t”, not “e”, “i” or “y”.',
      'In “cold” the “c” comes before “o”, so it has a hard sound.',
      'In “cup” the “c” comes before “u”, so it has a hard sound.',
    ] },
    { id: 'g-hard', ask: '', tip: 'Say each word out loud. Some words keep a hard “g” before “e” or “i”, so trust your ears.', lines: [
      'Which word has the same g sound as “go”?|gate|giant|cage',
      'Which word has the same g sound as “go”?|girl|gem|page',
      'Which word has the same g sound as “go”?|tiger|magic|huge',
      'Which word has the same g sound as “go”?|goose|giraffe|stage',
      'Which word has the same g sound as “go”?|wagon|gentle|orange',
    ], whys: [
      '“gate” starts like “go”. Its “g” comes before “a”.',
      '“girl” starts like “go”, even though an “i” follows the “g”.',
      '“tiger” has the sound in “go”, even though an “e” follows the “g”.',
      '“goose” starts like “go”. Its “g” comes before “o”.',
      '“wagon” has the sound in “go”. Its “g” comes before “o”.',
    ] },
    { id: 'ge-end', ...LETTERS, tip: 'The word ends with a “j” sound. Which letters often make it at the end?', lines: [
      'The bird is in its ca__.|ge|j|gg',
      'Turn to the next pa__.|ge|j|gg',
      'The singers stood on the sta__.|ge|j|gg',
      'A whale is hu__.|ge|j|gg',
      'I peeled an oran__ for lunch.|ge|j|gg',
      'We saw a lar__ brown dog.|ge|j|gg',
    ], why: 'Words do not usually end in “j”, so that sound is often spelled “ge” at the end.', also: { title: 'Or try this', steps: ['“age”, “range” and “change” all end this way.'] } },
    { id: 'dge', ...LETTERS, tip: 'A short vowel sound comes just before the “j” sound. So an extra letter is needed.', lines: [
      'We walked over the bri__.|dge|ge|j',
      'Put the milk back in the fri__.|dge|ge|j',
      'The mouse hid under the he__.|dge|ge|j',
      'I pinned a ba__ on my bag.|dge|ge|j',
      'The ju__ picked the best cake.|dge|ge|j',
      'Do not sit too near the e__.|dge|ge|j',
    ], why: 'After a short vowel, the “j” sound at the end is usually spelled “dge”.', also: { title: 'Or try this', steps: ['“lodge”, “dodge” and “smudge” belong to this family.'] } },
    { id: 'ce-end', ...LETTERS, tip: 'The word ends with an “s” sound, like the end of “ice”.', lines: [
      'Wash your hands and fa__.|ce|s|k',
      'We had chicken with ri__.|ce|s|k',
      'The three blind mi__ ran away.|ce|s|k',
      'May I have a sli__ of bread?|ce|s|k',
      'This is a good pla__ to sit.|ce|s|k',
    ], why: 'The “s” sound at the end is spelled “ce” here, just as it is in “ice”.', also: { title: 'Or try this', steps: ['“nice”, “dice” and “race” end this way.'] } },
    { id: 'c-inside', ...LETTERS, tip: 'You hear an “s” sound. Look at the letter after the gap.', lines: [
      'We took the bus into the __ity.|c|s|k',
      'Draw a big __ircle on the page.|c|s|k',
      'The clowns are at the __ircus.|c|s|k',
      'I sharpened my pen__il.|c|s|k',
      'Mum works at the sports __entre.|c|s|k',
      'I had a bowl of __ereal.|c|s|k',
    ], why: 'A “c” before “e” or “i” sounds like “s”, and that is what comes after the gap.', also: { title: 'Or try this', steps: ['“cinema”, “cycle” and “cellar” use the same soft letter.'] } },
  ],
};
