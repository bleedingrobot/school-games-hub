import type { BankSkill } from './bank';

const FITS = 'Which beginning fits?';

export const PREFIX_UN_DIS_RE: BankSkill = {
  id: 'prefix-un-dis-re',
  help: { title: 'A beginning changes what the word means', steps: ['un- and dis- turn a word into its opposite.', 're- means again.', 'Try each beginning on the word and say it out loud.'] },
  types: [
    { id: 'un-not', ask: FITS, tip: 'The new word means not. Which one sounds like a real word?', lines: [
      'Not happy is __happy.|un|dis|re',
      'Not kind is __kind.|un|dis|re',
      'Not fair is __fair.|un|dis|re',
      'Not safe is __safe.|un|dis|re',
      'Not tidy is __tidy.|un|dis|re',
      'Not lucky is __lucky.|un|dis|re',
    ] },
    { id: 'un-undo', ask: FITS, tip: 'The new word means to do the opposite. Which one sounds like a real word?', lines: [
      'To open a lock is to __lock it.|un|dis|re',
      'To take things out of a bag is to __pack it.|un|dis|re',
      'To open a zip is to __zip it.|un|dis|re',
      'To take the paper off a present is to __wrap it.|un|dis|re',
      'To open buttons is to __button them.|un|dis|re',
      'To smooth out something folded is to __fold it.|un|dis|re',
    ] },
    { id: 'dis-verb', ask: FITS, tip: 'The new word means the opposite. Which one sounds like a real word?', lines: [
      'Not to agree is to __agree.|dis|un|re',
      'Not to obey is to __obey.|dis|un|re',
      'To go out of sight is to __appear.|dis|un|re',
      'To not like something is to __like it.|dis|re',
      'To think a person is not honest is to __trust them.|dis|un|re',
      'To pull a plug out is to __connect it.|dis|un|re',
    ] },
    { id: 'dis-more', ask: FITS, tip: 'The new word means not, or the opposite. Which one sounds like a real word?', lines: [
      'Someone who tells lies is __honest.|dis|un|re',
      'A messy room is in __order.|dis|un|re',
      'A bad thing for your team is a __advantage.|dis|un|re',
      'A small ache or pain is a __comfort.|dis|un|re',
      'Someone who does not do as they are told is __obedient.|dis|un|re',
    ] },
    { id: 're-again', ask: FITS, tip: 'Look for the word again. Which beginning means again?', lines: [
      'To build it again is to __build it.|re|un|dis',
      'To fill it again is to __fill it.|re|un|dis',
      'To write it again is to __write it.|re|un|dis',
      'To use it again is to __use it.|re|un|dis',
      'To play it again is to __play it.|re|un|dis',
      'To heat it again is to __heat it.|re|un|dis',
    ] },
    { id: 'mean-not', ask: '', tip: 'Cover the beginning and read the rest. Then think what the beginning does to it.', lines: [
      'What does “unwell” mean?|not well|well again|very well',
      'What does “unsure” mean?|not sure|sure again|very sure',
      'What does “dislike” mean?|not like|like again|like a lot',
      'What does “unafraid” mean?|not afraid|afraid again|very afraid',
      'What does “disobey” mean?|not obey|obey again|obey quickly',
      'What does “untrue” mean?|not true|true again|very true',
    ] },
    { id: 'mean-again', ask: '', tip: 'Cover the beginning and read the rest. Then think what the beginning does to it.', lines: [
      'What does “reread” mean?|read again|not read|read quickly',
      'What does “repaint” mean?|paint again|not paint|paint badly',
      'What does “retell” mean?|tell again|not tell|tell quietly',
      'What does “redo” mean?|do again|not do|do slowly',
      'What does “reopen” mean?|open again|not open|open slowly',
      'What does “rejoin” mean?|join again|not join|join first',
    ] },
    { id: 'in-sentence', ask: 'Which word fits best?', tip: 'Read the whole sentence. Is it about not, or about again?', lines: [
      'My soup went cold, so Dad will __ it.|reheat|heater|heating',
      'I spelt it wrong, so I will __ it.|rewrite|unwritten|written',
      'It is __ if only one team gets a turn.|unfair|fairly|fairest',
      'The magician made the rabbit __.|disappear|reappeared|appearing',
      'My two friends __ about which game is best.|disagree|agreement|agreeing',
      'We were __ and missed the bus by a minute.|unlucky|luckily|luckier',
    ] },
  ],
};
