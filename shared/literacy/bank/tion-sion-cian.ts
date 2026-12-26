import type { BankSkill, BankType } from './bank';

const END = { ask: 'Which ending fits?', sound: true } satisfies Partial<BankType>;
const DOOR = { ask: 'Which ending fits?', sound: true, door: true } satisfies Partial<BankType>;

export const TION_SION_CIAN: BankSkill = {
  id: 'tion-sion-cian',
  help: { title: 'Endings that say “shun”', steps: ['“cian” is often for a person with a special job.', '“tion” is the most common ending.', '“sion” often comes from words ending in “d”, “de” or “ss”.'] },
  types: [
    { id: 'cian', ...DOOR, tip: 'This word names a person and the job they do.', lines: [
      'Someone who plays music is a musi__.|cian|tion|sion',
      'The magi__ pulled a rabbit from a hat.|cian|tion|sion',
      'The electri__ fixed our lights.|cian|tion|sion',
      'The opti__ checked my eyes.|cian|tion|sion',
      'A clever maths expert is a mathemati__.|cian|tion|sion',
      'The sound techni__ set up the speakers.|cian|tion|sion',
    ], whys: [
      'This is a person who makes music. Music ends in “c”, then you add “ian”.',
      'This is a person who does magic. Magic ends in “c”, then you add “ian”.',
      'This is a person with an electric job. Electric ends in “c”, then you add “ian”.',
      'This is a person who works with eyes. Optic ends in “c”, then you add “ian”.',
      'This is a person who does mathematics, so it uses the ending for jobs.',
      'This is a person with a technical job, so it uses the ending for jobs.',
    ], also: { title: 'Or try this', steps: ['Think of music and magic. Both end in “c”.', 'The person keeps that “c” and adds “ian”.'] } },
    { id: 'ation', ...DOOR, tip: 'The gap comes after “a”. Which ending usually follows it in words you know?', lines: [
      'We caught the train at the sta__.|tion|sion|cian',
      'I got an invita__ to the party.|tion|sion|cian',
      'The book is full of informa__ about eels.|tion|sion|cian',
      'We had a big celebra__ for Matariki.|tion|sion|cian',
      'I had a good conversa__ with Nana.|tion|sion|cian',
      'The kea is a bird of our na__.|tion|sion|cian',
    ], why: 'It is a thing, not a person, and after “a” this sound is usually spelt “tion”.', also: { title: 'Or try this', steps: ['Relate makes relation, and educate makes education.', 'Vacation ends the same way.'] } },
    { id: 'otion', ...DOOR, tip: 'Look at the vowel before the gap: “i”, “o” or “u”. Which ending is usual?', lines: [
      'Hana won the art competi__.|tion|sion|cian',
      'We did addi__ in maths today.|tion|sion|cian',
      'Rub some sun lo__ on your arms.|tion|sion|cian',
      'The waves were always in mo__.|tion|sion|cian',
      'I found the solu__ to the puzzle.|tion|sion|cian',
      'Put the chair back in its posi__.|tion|sion|cian',
    ], why: 'It is a thing, not a person, and after this vowel the sound is usually spelt “tion”.', also: { title: 'Or try this', steps: ['Potion, ambition and pollution belong to the same family.'] } },
    { id: 'ction', ...DOOR, tip: 'The gap comes after “c”. Which ending usually follows it in words you know?', lines: [
      'A half is one kind of frac__.|tion|sion|cian',
      'Which direc__ is the beach?|tion|sion|cian',
      'The film was full of ac__.|tion|sion|cian',
      'I have a big shell collec__.|tion|sion|cian',
      'We practised subtrac__ with blocks.|tion|sion|cian',
      'Our sec__ of the garden has beans.|tion|sion|cian',
    ], why: 'After “c” this sound is usually spelt “tion”.', also: { title: 'Or try this', steps: ['Connect makes connection, and elect makes election.', 'The “t” stays in the new word.'] } },
    { id: 'sion', ...DOOR, tip: 'Listen for a soft buzzing sound, like in vision.', lines: [
      'We watched a show on televi__.|sion|tion|cian',
      'It was hard to make a deci__.|sion|tion|cian',
      'We did divi__ in maths.|sion|tion|cian',
      'Sione did some revi__ for the spelling quiz.|sion|tion|cian',
      'The two names caused some confu__.|sion|tion|cian',
      'A birthday is a special occa__.|sion|tion|cian',
    ], whys: [
      'The soft buzzing sound here is spelt “sion”. It links to the word televise.',
      'The soft buzzing sound here is spelt “sion”. It comes from decide, ending in “de”.',
      'The soft buzzing sound here is spelt “sion”. It comes from divide, ending in “de”.',
      'The soft buzzing sound here is spelt “sion”. It comes from revise.',
      'The soft buzzing sound here is spelt “sion”. It comes from confuse.',
      'The soft buzzing sound here is spelt “sion”, just like in vision.',
    ], also: { title: 'Or try this', steps: ['Explode makes explosion.', 'Invade makes invasion, with the same buzzing sound.'] } },
    { id: 'ssion', ...DOOR, tip: 'One “s” is there already. Words like this often have two together. Which ending adds the other?', lines: [
      'We had a class discus__ about pets.|sion|tion|cian',
      'I asked for permis__ to go.|sion|tion|cian',
      'The robot was sent on a mis__.|sion|tion|cian',
      'Her happy expres__ made me smile.|sion|tion|cian',
      'Teaching is a very useful profes__.|sion|tion|cian',
    ], whys: [
      'It comes from discuss, which has a double “s”, so both stay.',
      'It comes from permit. The “t” changes to make a double “s”.',
      'A mission is a job you are sent to do. It ends in “ssion”, like permission.',
      'It comes from express, which has a double “s”, so both stay.',
      'It links to profess, which has a double “s”, so both stay.',
    ], also: { title: 'Or try this', steps: ['Confess makes confession.', 'Impress makes impression.'] } },
    { id: 'nsion', ...DOOR, tip: 'After “n” or “r”, this ending is often spelt as it is in pension. How is that?', lines: [
      'We added an exten__ to our house.|sion|tion|cian',
      'The old man__ has twenty rooms.|sion|tion|cian',
      'I like the new ver__ of the game.|sion|tion|cian',
      'Our class went on an excur__ to the zoo.|sion|tion|cian',
      'Pull the rope to keep the ten__ on it.|sion|tion|cian',
    ], why: 'After “n” or “r” in this word, the ending is spelt “sion”, just like pension.', also: { title: 'Or try this', steps: ['Pension, expansion and diversion belong together.'] } },
    { id: 'from-verb', ...END, tip: 'Think of the doing word it comes from. How does that word end?', lines: [
      'When you invent something, it is an inven__.|tion|sion|cian',
      'When you decorate, you put up a decora__.|tion|sion|cian',
      'When you collide, you have a colli__.|sion|tion|cian',
      'When you instruct, you give an instruc__.|tion|sion|cian',
      'When you include others, you show inclu__.|sion|tion|cian',
      'When a volcano erupts, it is an erup__.|tion|sion|cian',
    ], whys: [
      'Invent ends in “t”, so it takes “tion”.',
      'Decorate ends in “te”, so it takes “tion”.',
      'Collide ends in “de”, so it changes to “sion”.',
      'Instruct ends in “t”, so it takes “tion”.',
      'Include ends in “de”, so it changes to “sion”.',
      'Erupt ends in “t”, so it takes “tion”.',
    ], also: { title: 'Or try this', steps: ['Act ends in “t” and makes action.', 'Explode ends in “de” and makes explosion.'] } },
  ],
};
