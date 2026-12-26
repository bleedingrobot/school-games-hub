import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const LONG_A: BankSkill = {
  id: 'long-a',
  help: { title: 'Long “a” can be “ea”, “ey”, “ai” or “ay”', steps: ['Long “a” says its own name, like in “cake”.', 'Only a few words use “ea” or “ey” to say it.', 'Many words use “ai” in the middle and “ay” at the end.'] },
  types: [
    { id: 'ea', ...LETTERS, tip: '“ey” mostly comes at the end. Say the word and see which spelling looks like one you have read.', lines: [
      'We had a gr__t time at the beach.|ea|ai|ey',
      'Dad cooked a st__k for tea.|ea|ai|ey',
      'Take care not to br__k the eggs.|ea|ai|ey',
      'It is time for a lunch br__k.|ea|ai|ey',
      'Going to the zoo is a gr__t idea.|ea|ai|ey',
    ], whys: [
      '“great” is one of just a few words where “ea” says long “a”.',
      '“steak” is meat, and it is one of the few words where “ea” says long “a”.',
      '“break” here means to crack, and its long “a” is spelled “ea”.',
      'A “break” is a rest, and it keeps the unusual “ea” spelling.',
      '“great” means very good here, and it uses “ea” for long “a”.',
    ], also: { title: 'Or try this', steps: ['You know “ea” from “eat” and “sea”.', 'In a few odd words, those same two letters say long “a”.'] } },
    { id: 'ey', ...LETTERS, tip: 'The long “a” sound ends the word. It is a rarer spelling, not the one in “say”.', lines: [
      'Th__ are my best friends.|ey|ay|ai',
      'My school socks are gr__.|ey|ai|ea',
      'Good farm dogs ob__ the farmer.|ey|ay|ai',
      'The hawk swooped down on its pr__.|ey|ea|ai',
      'H__, wait for me!|ey|ai|ea',
      'Where did th__ put the ball?|ey|ea|ai',
    ], whys: [
      '“They” is a very common word that ends long “a” with “ey”.',
      'The colour “grey” is spelled with “ey” in New Zealand.',
      '“obey” ends in “ey”, one of the rarer ways to spell long “a”.',
      '“prey” means animals that are hunted, and it ends in “ey”.',
      '“Hey” is a call to get attention, spelled with “ey”.',
      '“they” means those people, and its long “a” is spelled “ey”.',
    ], also: { title: 'Or try this', steps: ['Miss Muffet ate curds and “whey”.', '“whey” and “survey” use the same spelling as these words.'] } },
    { id: 'ai', ...LETTERS, tip: 'The long “a” sound is in the middle of the word. Think of how “tail” is spelled.', lines: [
      'Put on your coat if it starts to r__n.|ai|ea|ey',
      'The tr__n stopped at the station.|ai|ea|ey',
      'A sn__l left a silver track.|ai|ea|ey',
      'We will p__nt the fence green.|ai|ea|ey',
      'Please w__t for me at the gate.|ai|ea|ey',
      'Use your br__n to solve the puzzle.|ai|ea|ey',
    ], why: 'In the middle of a word, long “a” is often spelled “ai”, as in “tail”.', also: { title: 'Or try this', steps: ['“rail”, “nail” and “sail” all belong to one family.'] } },
    { id: 'ay', ...LETTERS, tip: 'The long “a” sound is the very last thing in the word. Think of how “say” is spelled.', lines: [
      'Can Mia come over to pl__?|ay|ey|ai',
      'We swim at the pool on Saturd__.|ay|ey|ai',
      'Please st__ on the path.|ay|ey|ai',
      'The birds flew aw__.|ay|ey|ai',
      'We made a pot out of cl__.|ay|ey|ai',
      'It is sunny tod__.|ay|ey|ai',
    ], why: 'At the end of a word, long “a” is usually spelled “ay”, as in “say”.', also: { title: 'Or try this', steps: ['“may”, “hay” and “tray” end with the same two letters.'] } },
    { id: 'longer', ...LETTERS, tip: 'Find the smaller word inside. How is that word spelled?', lines: [
      'She ob__ed the road signs.|ey|ay|ai',
      'The gr__hound raced round the track.|ey|ai|ea',
      'Big waves were br__king on the rocks.|ea|ai|ey',
      'This is the gr__test day ever!|ea|ai|ey',
      'A r__nbow stretched over the hills.|ai|ea|ey',
    ], whys: [
      'It is built on “obey”, so it keeps the “ey”.',
      'The dog’s name starts with the word “grey”, which uses “ey”.',
      'It is built on “break”, so it keeps the “ea”.',
      'It is built on “great”, so it keeps the “ea”.',
      'It starts with the word “rain”, which has “ai” in the middle.',
    ], also: { title: 'Or try this', steps: ['A longer word usually keeps the small word’s spelling, as “play” does in “playing”.'] } },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', door: false, tip: 'Use the clue to find the word. Then try each pair and see which looks right.', lines: [
      'Not tiny but huge is gr__t.|ea|ai|ey',
      'A colour made from black and white is gr__.|ey|ai|ea',
      'To snap something in two is to br__k it.|ea|ai|ey',
      'To do as you are told is to ob__.|ey|ay|ai',
      'A thick slice of meat is a st__k.|ea|ai|ey',
    ], whys: [
      '“great” means huge, and it is one of the few “ea” words for long “a”.',
      '“grey” is the colour, and it ends in “ey”.',
      'To “break” is to snap, and its long “a” is spelled “ea”.',
      'To “obey” is to do as told, and it ends in “ey”.',
      'A “steak” is a slice of meat, spelled with “ea”.',
    ], also: { title: 'Or try this', steps: ['Check where the sound is in the word.', '“ey” likes the end of a word. In the middle, try “ai” or “ea”.'] } },
    { id: 'same-as', ask: '', tip: 'Find the letters that say long “a” in the first word. Then look for that same pair.', lines: [
      'Which word spells long a the same way as “great”?|break|rain|they',
      'Which word spells long a the same way as “they”?|grey|play|steak',
      'Which word spells long a the same way as “rain”?|train|great|day',
      'Which word spells long a the same way as “day”?|stay|obey|wait',
      'Which word spells long a the same way as “steak”?|great|tail|grey',
      'Which word spells long a the same way as “grey”?|obey|break|snail',
    ], whys: [
      '“great” and “break” both use “ea” for long “a”.',
      '“they” and “grey” both end in “ey”.',
      '“rain” and “train” both have “ai” in the middle.',
      '“day” and “stay” both end in “ay”.',
      '“steak” and “great” both use “ea” for long “a”.',
      '“grey” and “obey” both end in “ey”.',
    ], also: { title: 'Or try this', steps: ['Sort the words into groups by their letters, not just their sound.'] } },
    { id: 'says-a', ask: '', tip: 'Say each word out loud. In which one do you hear a long a, as in cake?', lines: [
      'In which word does “ea” sound like long a?|great|beach|bread',
      'In which word does “ea” sound like long a?|steak|dream|head',
      'In which word does “ea” sound like long a?|break|seat|feather',
      'In which word does “ey” sound like long a?|they|key|money',
      'In which word does “ey” sound like long a?|grey|donkey|honey',
      'In which word does “ey” sound like long a?|obey|monkey|valley',
    ], whys: [
      '“great” has the sound in “cake”. “beach” and “bread” have different sounds.',
      '“steak” rhymes with “cake”. “dream” and “head” do not have long “a”.',
      '“break” rhymes with “cake”. “seat” and “feather” do not have long “a”.',
      '“they” rhymes with “day”. “key” and “money” end with a long “e” sound.',
      '“grey” rhymes with “day”. “donkey” and “honey” end with a long “e” sound.',
      '“obey” ends like “day”. “monkey” and “valley” end with a long “e” sound.',
    ], also: { title: 'Or try this', steps: ['Think of “late”, “lake” and “day”. Which word can rhyme with one of them?'] } },
  ],
};
