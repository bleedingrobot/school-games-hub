import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Harder sound-alikes */
export const HOMOPHONES_Y8: BankSkill = {
  id: 'homophones-y8',
  help: { title: 'Same sound, different meaning', steps: ['Read the whole sentence first.', 'Think what each spelling means, then pick the one that fits.'] },
  types: [
    { id: 'patients', ask: 'Which word fits?', sound: true, tip: 'patients: people seeing a nurse or doctor. patience: waiting calmly.', lines: [
      'The nurse has ten __ to see.|patients|patience',
      'Fishing takes a lot of __.|patience|patients',
      'The dentist greets all her __ by name.|patients|patience',
      'Koro showed great __ as I learned to weave.|patience|patients',
      'Two __ were waiting by the clinic door.|patients|patience',
    ] },
    { id: 'aisle', ask: 'Which word fits?', sound: true, tip: 'aisle: a walkway between rows. isle: a small island. I’ll: I will.', lines: [
      'I would like the seat on the __.|aisle|isle|I’ll',
      'The boat sailed to a tiny, rocky __.|isle|aisle|I’ll',
      'Wait here and __ fetch the tickets.|I’ll|aisle|isle',
      'Rice is in the third __ of the shop.|aisle|isle|I’ll',
      'If it rains, __ take the bus.|I’ll|isle|aisle',
    ] },
    { id: 'cite', ask: 'Which word fits?', sound: true, tip: 'cite: name a source. site: a place. sight: seeing, or something seen.', lines: [
      'Always __ the book your facts came from.|cite|site|sight',
      'The builders arrived at the __ early.|site|sight|cite',
      'The sunrise over the harbour was a lovely __.|sight|site|cite',
      'Glasses can help to improve your __.|sight|cite|site',
      'We pitched our tent on a flat __.|site|cite|sight',
    ] },
    { id: 'complement', ask: 'Which word fits?', sound: true, tip: 'compliment: kind words. complement: something that goes well and completes.', lines: [
      'Mia paid me a __ on my speech.|compliment|complement',
      'The lemon sauce is a perfect __ to the fish.|complement|compliment',
      'It is kind to give someone a __.|compliment|complement',
      'Her blue scarf is a nice __ to that coat.|complement|compliment',
      'He blushed at the __ about his singing.|compliment|complement',
    ] },
    { id: 'council', ask: 'Which word fits?', sound: true, tip: 'council: a group that makes decisions. counsel: advice, or to advise.', lines: [
      'The town __ voted for a new skate park.|council|counsel',
      'Aroha was chosen for the school __.|council|counsel',
      'My aunt gave me wise __ about friends.|counsel|council',
      'The __ will mend the footpath soon.|council|counsel',
      'A good coach can __ a worried player.|counsel|council',
    ] },
    { id: 'pairs', ask: 'Which word fits?', sound: true, tip: 'Picture what each spelling means before you choose.', lines: [
      'She wrote a rough __ of her story.|draft|draught',
      'A cold __ blew in under the door.|draught|draft',
      'The strong __ carried the log downstream.|current|currant',
      'Each scone had one juicy __ on top.|currant|current',
      'The queen began her __ many years ago.|reign|rein|rain',
    ] },
    { id: 'more-pairs', ask: 'Which word fits?', sound: true, tip: 'Think of a word from the same family to link spelling with meaning.', lines: [
      'We climbed to the __ of the hill.|peak|peek|pique',
      'No one may __ while I wrap the gift.|peek|peak|pique',
      'The nurse found a __ in my arm.|vein|vain|vane',
      'The wind spun the weather __ on the roof.|vane|vein|vain',
      'The sandpaper felt rough and __.|coarse|course',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'All the choices sound alike, so picture each spelling.', lines: [
      'Which word means a small island?|isle|aisle|I’ll',
      'Which word means to name where a fact came from?|cite|site|sight',
      'Which word means a walkway between seats?|aisle|I’ll|isle',
      'Which word means kind words of praise?|compliment|complement',
      'Which word means being able to wait calmly?|patience|patients',
    ] },
  ],
};
