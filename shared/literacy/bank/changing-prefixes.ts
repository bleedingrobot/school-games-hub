import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Prefixes that change */
export const CHANGING_PREFIXES: BankSkill = {
  id: 'changing-prefixes',
  help: { title: 'Some prefixes change to suit the next letter', steps: ['in can turn into il, im or ir, as in immortal.', 'con and ad change too, often to double the next letter.', 'Say the word aloud and check the join.'] },
  types: [
    { id: 'not', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Look at the letter that comes straight after the gap.', lines: [
      'Not legal is __legal.|il|ir|im',
      'Not possible is __possible.|im|ir|in',
      'Not regular is __regular.|ir|il|in',
      'Not logical is __logical.|il|im|ir',
      'Not patient is __patient.|im|il|ir',
    ] },
    { id: 'together', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These prefixes all began as con, meaning together.', lines: [
      'We will __bine the two teams.|com|col|cor',
      'Can you help me __lect the shells?|col|com|cor',
      'Ben and I often __respond by letter.|cor|col|com',
      'The class will __laborate on a mural.|col|cor|com',
      'Please __pare these two maps.|com|col|cor',
    ] },
    { id: 'towards', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These began as ad, meaning to or towards. The next letter is a clue.', lines: [
      'The bus will __rive at noon.|ar|ap|as',
      'Please __tend the meeting.|at|al|ac',
      'We __plauded the dancers.|ap|at|af',
      'Can you __sist me with this box?|as|ac|al',
      'The club will __cept new members.|ac|af|al',
    ] },
    { id: 'under', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These began as sub or syn. The prefix copies or suits the next sound.', lines: [
      'I hope your plan will __ceed.|suc|sup|sub',
      'Hay will __ply the horses with food.|sup|suf|suc',
      'The two sides of the leaf show __metry.|sym|syn|syl',
      'Clap once for each __lable.|syl|sym|syn',
      'A blanket should __fice on a warm night.|suf|sup|suc',
    ] },
    { id: 'which-form', ask: 'Which prefix joins this root?', quiet: true, tip: 'Say each one with the root and listen for a real word.', lines: [
      '__ + mobile, meaning not able to move|im|in|il',
      '__ + responsible, meaning not responsible|ir|in|il',
      '__ + literate, meaning not able to read|il|in|ir',
      '__ + mature, meaning not yet grown up|im|il|ir',
      '__ + relevant, meaning not to the point|ir|im|il',
    ] },
    { id: 'came-from', ask: 'Which prefix did this word’s first part come from?', tip: 'Think about what the first part means in the word.', lines: [
      'illegible, hard to read|in (not)|ad (to)|sub (under)',
      'collect, to bring together|con (together)|in (not)|ad (to)',
      'arrive, to come to a place|ad (to)|con (together)|sub (under)',
      'support, to hold up from below|sub (under)|in (not)|con (together)',
      'irregular, not regular|in (not)|con (together)|ad (to)',
    ] },
    { id: 'why-change', ask: 'What does the prefix turn into?', quiet: true, tip: 'Say the join out loud. The prefix changes to suit the next letter.', lines: [
      'in + legible|il|im|ir',
      'in + rational|ir|il|im',
      'con + mit|com|col|cor',
      'ad + prove|ap|al|as',
      'sub + fix|suf|sup|suc',
    ] },
    { id: 'right-word', ask: 'Which word fits?', tip: 'Work out the meaning the sentence needs, then check the prefix.', lines: [
      'It is __ to park across a driveway.|illegal|illogical|illegible',
      'His messy writing was almost __.|illegible|illegal|immobile',
      'The clock ticks at __ times, so fix it.|irregular|irrelevant|irresponsible',
      'Leaving the tap running is __.|irresponsible|irregular|illegible',
      'With a sore leg, the pony was __.|immobile|immature|impolite',
    ] },
  ],
};
