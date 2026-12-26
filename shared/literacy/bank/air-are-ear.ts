import type { BankSkill, BankType } from './bank';

const LETTERS = { ask: 'Which letters are missing?', sound: true } satisfies Partial<BankType>;

export const AIR_ARE_EAR: BankSkill = {
  id: 'air-are-ear',
  help: { title: 'Three ways to spell the air sound', steps: ['It can be air (chair), are (care) or ear (bear).', 'Think what the word means, then picture it.'] },
  types: [
    { id: 'air', ...LETTERS, tip: 'Think of words like chair and hair.', lines: [
      'We walked up the st__s.|air|are|ear',
      'Pull your ch__ up to the table.|air|are|ear',
      'I need a clean p__ of socks.|air|are|ear',
      'The referee was f__ to both teams.|air|are|ear',
      'The fox curled up in its l__.|air|are|ear',
    ] },
    { id: 'are', ...LETTERS, tip: 'Think of words like care and share.', lines: [
      'Let’s sh__ the pizza.|are|air|ear',
      'Take c__ on the wet steps.|are|air|ear',
      'It is r__ to see a white kiwi.|are|air|ear',
      'Try not to st__ at the bright sun.|are|air|ear',
      'Fold the paper into a squ__.|are|air|ear',
    ] },
    { id: 'ear', ...LETTERS, tip: 'Only a few words use these letters. Think of bear.', lines: [
      'A grizzly b__ can climb trees.|ear|are|air',
      'I ate a ripe, juicy p__.|ear|are|air',
      'Please w__ your sun hat.|ear|are|air',
      'Be careful not to t__ the page.|ear|are|air',
      'My brother is w__ing my old jersey.|ear|are|air',
    ] },
    { id: 'air-longer', ...LETTERS, tip: 'Look for a short word you know at the start or middle.', lines: [
      'The plane landed at the __port.|air|are|ear',
      'The f__y waved her magic wand.|air|are|ear',
      'We bought milk at the d__y.|air|are|ear',
      'I got a h__cut before school photos.|air|are|ear',
      'Dad can rep__ the broken gate.|air|are|ear',
    ] },
    { id: 'are-longer', ...LETTERS, tip: 'Cover the other letters and think about the middle sound.', lines: [
      'Be c__ful with that full cup.|are|air|ear',
      'The sc__crow stood in the corn.|are|air|ear',
      'Can you comp__ these two leaves?|are|air|ear',
      'Please prep__ your desk for art.|are|air|ear',
      'The loud bang did not sc__ me.|are|air|ear',
    ] },
    { id: 'sound-alike', ...LETTERS, tip: 'Another word sounds just like this one. Which spelling has this meaning?', lines: [
      'A h__ looks like a big rabbit.|are|air|ear',
      'I tied my long h__ back.|air|are|ear',
      'Mum paid the bus f__.|are|air|ear',
      'We paddled in the sea with b__ feet.|are|ear|air',
      'The cub stayed close to the mother b__.|ear|are|air',
      'Jandals are sold as a p__.|air|ear|are',
    ] },
    { id: 'meaning', ...LETTERS, ask: 'Which letters finish the word?', tip: 'Work out the word from the clue, then think how it looks.', lines: [
      'A seat with four legs and a back is a ch__.|air|are|ear',
      'A shape with four equal sides is a squ__.|are|air|ear',
      'A green fruit that grows on a tree is a p__.|ear|air|are',
      'To give some to a friend is to sh__.|are|air|ear',
      'A big furry animal that growls is a b__.|ear|air|are',
      'Steps that take you upstairs are st__s.|air|are|ear',
    ] },
    { id: 'same-as', ask: '', tip: 'Say each word, then look at the letters that make the air sound.', lines: [
      'Which word spells the air sound the same way as “chair”?|pair|care|bear',
      'Which word spells the air sound the same way as “care”?|share|hair|pear',
      'Which word spells the air sound the same way as “bear”?|pear|chair|square',
      'Which word spells the air sound the same way as “square”?|scare|stair|wear',
      'Which word spells the air sound the same way as “hair”?|fair|hare|tear',
    ] },
  ],
};
