import type { BankSkill } from '../bank';

/** RS.Y5.WRE.DEC.P1: Beats in English words and kupu Māori */
export const WORD_PARTS_Y5: BankSkill = {
  id: 'word-parts-y5',
  help: { title: 'Use the right rules for each language', steps: ['In te reo Māori, a beat ends with a vowel. ng and wh are one sound each.', 'In English, look for the base word, the beginning and the ending.', 'Say each part, then join them.'] },
  types: [
    { id: 'maori-long', ask: '', quiet: true, tip: 'Every beat ends with a vowel. Keep ng and wh together.', lines: [
      'Which one shows the beats in “whakarongo”?|wha-ka-ro-ngo|whak-a-ron-go|wh-aka-rong-o',
      'Which one shows the beats in “manuhiri”?|ma-nu-hi-ri|man-uh-ir-i|ma-nuh-iri',
      'Which one shows the beats in “kaitiaki”?|kai-ti-a-ki|ka-it-iak-i|kait-i-aki',
      'Which one shows the beats in “whakapapa”?|wha-ka-pa-pa|whak-ap-ap-a|w-haka-pa-pa',
      'Which one shows the beats in “rangatira”?|ra-nga-ti-ra|ran-ga-ti-ra|rang-at-ir-a',
    ] },
    { id: 'maori-digraph', ask: '', quiet: true, tip: 'ng and wh each make one sound, so they stay together.', lines: [
      'Which two letters make one sound in “whenua”?|wh|he|nu',
      'Which two letters make one sound in “ngeru”?|ng|ge|ru',
      'Which two letters make one sound in “tangi”?|ng|ta|an',
      'Which two letters make one sound in “whero”?|wh|er|ro',
      'How many beats are in “ngahere”?|3|2|4',
    ] },
    { id: 'macron', ask: '', quiet: true, tip: 'A macron shows a long vowel.', lines: [
      'Which vowel is long in “kākā”?|both of them|only the first|neither one',
      'Which vowel is long in “wētā”?|both of them|only the e|neither one',
      'Which vowel is long in “pāua”?|the first a|the u|the last a',
      'Which vowel is long in “tūī”?|both of them|only the u|neither one',
      'What does the line in “mātua” tell you?|Hold the vowel for longer.|Say it louder.|Skip the vowel.',
    ] },
    { id: 'english-parts', ask: '', quiet: true, tip: 'Find the base word. Then find what was added.', lines: [
      'Which one shows the parts of “irregularly”?|ir + regular + ly|irre + gular + ly|i + rregu + larly',
      'Which one shows the parts of “uncomfortable”?|un + comfort + able|unc + omfor + table|un + com + fortable',
      'Which one shows the parts of “misunderstanding”?|mis + understand + ing|miss + under + standing|misun + der + standing',
      'Which one shows the parts of “reappearance”?|re + appear + ance|reap + pear + ance|re + app + earance',
      'Which one shows the parts of “submarines”?|sub + marine + s|subm + arin + es|su + bmarine + s',
    ] },
    { id: 'english-beats', ask: '', tip: 'Clap each beat, including the quiet ones.', lines: [
      'How many beats are in “information”?|4|3|5',
      'How many beats are in “responsibility”?|6|5|4',
      'How many beats are in “encyclopedia”?|6|4|3',
      'How many beats are in “photograph”?|3|2|4',
      'How many beats are in “photography”?|4|3|5',
    ] },
    { id: 'schwa', ask: 'Which vowel is weak and quiet?', quiet: true, tip: 'Say it as you would in a sentence. Which vowel nearly vanishes?', lines: [
      'about|a|ou',
      'pencil|i|e',
      'problem|e|o',
      'doctor|the second o|the first o',
      'animal|the last a|the first a',
    ] },
    { id: 'origin', ask: '', quiet: true, tip: 'Words from other languages keep some of their sounds.', lines: [
      '“Ballet” is from French. How does it end when you say it?|with an ay sound|with a t sound|with an et sound',
      '“Pizza” is from Italian. How do you say the zz?|like ts|like z in zoo|like sh',
      '“Whānau” is from te reo Māori. How do most people say the wh?|like f|like h|like v',
      '“Chef” is from French. How do you say the ch?|like sh|like ch in chip|like k',
      '“Chorus” is from Greek. How do you say the ch?|like k|like sh|like ch in chip',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The storm caused a lot of __.|destruction|instruction|construction',
      'We thanked the hosts for their __.|hospitality|hospital|hostility',
      'He spoke with great __ about whales.|enthusiasm|entrance|environment',
      'The two teams were in fierce __.|competition|composition|completion',
      'The judge made a fair __.|decision|division|description',
    ] },
  ],
};
