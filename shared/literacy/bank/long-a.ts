import type { BankSkill, BankType } from './bank';


const LETTERS = { ask: 'Which letters are missing?', sound: true, door: true } satisfies Partial<BankType>;

export const LONG_A: BankSkill = {
  id: 'long-a',
  help: { title: 'Long a can be ea, ey, ai or ay', steps: ['Long a says its own name, like in cake.', 'A few words use ea (great) or ey (they).', 'Many words use ai in the middle and ay at the end.'] },
  types: [
    { id: 'ea', ...LETTERS, tip: 'Only a few words spell long a this unusual way. Picture the word in a book.', lines: [
      'We had a gr__t time at the beach.|ea|ai|ey',
      'Dad cooked a st__k for tea.|ea|ai|ey',
      'Take care not to br__k the eggs.|ea|ai|ey',
      'It is time for a lunch br__k.|ea|ai|ey',
      'Going to the zoo is a gr__t idea.|ea|ai|ey',
    ] },
    { id: 'ey', ...LETTERS, tip: 'The long a sound ends the word, and it is not the most common spelling.', lines: [
      'Th__ are my best friends.|ey|ay|ai',
      'My school socks are gr__.|ey|ai|ea',
      'Good farm dogs ob__ the farmer.|ey|ay|ai',
      'The hawk swooped down on its pr__.|ey|ea|ai',
      'H__, wait for me!|ey|ai|ea',
      'Where did th__ put the ball?|ey|ea|ai',
    ] },
    { id: 'ai', ...LETTERS, tip: 'The long a sound is in the middle of the word. Think of tail.', lines: [
      'Put on your coat if it starts to r__n.|ai|ea|ey',
      'The tr__n stopped at the station.|ai|ea|ey',
      'A sn__l left a silver track.|ai|ea|ey',
      'We will p__nt the fence green.|ai|ea|ey',
      'Please w__t for me at the gate.|ai|ea|ey',
      'Use your br__n to solve the puzzle.|ai|ea|ey',
    ] },
    { id: 'ay', ...LETTERS, tip: 'The long a sound is the very last thing in the word. Think of say.', lines: [
      'Can Mia come over to pl__?|ay|ey|ai',
      'We swim at the pool on Saturd__.|ay|ey|ai',
      'Please st__ on the path.|ay|ey|ai',
      'The birds flew aw__.|ay|ey|ai',
      'We made a pot out of cl__.|ay|ey|ai',
      'It is sunny tod__.|ay|ey|ai',
    ] },
    { id: 'longer', ...LETTERS, tip: 'Find the smaller word inside. How is that word spelled?', lines: [
      'She ob__ed the road signs.|ey|ay|ai',
      'The gr__hound raced round the track.|ey|ai|ea',
      'Big waves were br__king on the rocks.|ea|ai|ey',
      'This is the gr__test day ever!|ea|ai|ey',
      'A r__nbow stretched over the hills.|ai|ea|ey',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', door: false, tip: 'Say the word out loud first, then picture how it looks in a book.', lines: [
      'Not tiny but huge is gr__t.|ea|ai|ey',
      'A colour made from black and white is gr__.|ey|ai|ea',
      'To snap something in two is to br__k it.|ea|ai|ey',
      'To do as you are told is to ob__.|ey|ay|ai',
      'A thick slice of meat is a st__k.|ea|ai|ey',
    ] },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make the long a sound.', lines: [
      'Which word spells long a the same way as “great”?|break|rain|they',
      'Which word spells long a the same way as “they”?|grey|play|steak',
      'Which word spells long a the same way as “rain”?|train|great|day',
      'Which word spells long a the same way as “day”?|stay|obey|wait',
      'Which word spells long a the same way as “steak”?|great|tail|grey',
      'Which word spells long a the same way as “grey”?|obey|break|snail',
    ] },
    { id: 'says-a', ask: '', tip: 'Say each word out loud. In which one do you hear a long a, as in cake?', lines: [
      'In which word does “ea” sound like long a?|great|beach|bread',
      'In which word does “ea” sound like long a?|steak|dream|head',
      'In which word does “ea” sound like long a?|break|seat|feather',
      'In which word does “ey” sound like long a?|they|key|money',
      'In which word does “ey” sound like long a?|grey|donkey|honey',
      'In which word does “ey” sound like long a?|obey|monkey|valley',
    ] },
  ],
};
