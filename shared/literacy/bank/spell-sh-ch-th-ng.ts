import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell sh, ch, th and ng */
export const SPELL_SH_CH_TH_NG: BankSkill = {
  id: 'spell-sh-ch-th-ng',
  help: { title: 'Two letters, one sound', steps: ['sh is the quiet sound, as in shop.', 'ch is as in chip and th is as in thin.', 'ng is the humming sound at the end of ring.'] },
  types: [
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word. Does it start like shop, chip or thin?', lines: [
      'The __ip sailed away.|sh|ch|th',
      'I sit on a __air.|ch|sh|th',
      'Mia hurt her __umb.|th|sh|ch',
      'The farmer has one __eep.|sh|th|ph',
      'A baby bird is a __ick.|ch|sh|th',
    ] },
    { id: 'end-ng', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen to the end of the word. Does it hum?', lines: [
      'We sang a so__.|ng|sh|n',
      'The bird has a soft wi__.|ng|th|n',
      'Mum has a gold ri__.|ng|ch|p',
      'Ben hit the go__.|ng|sh|ch',
      'The king is very stro__.|ng|n|ch',
    ] },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly and listen to the last sound.', lines: [
      'A fi__ swam past.|sh|ch|th',
      'We had a ham sandwi__ for lunch.|ch|sh|th',
      'I brush my tee__.|th|sh|ch',
      'Please wa__ your hands.|sh|th|ng',
      'Ducks like to spla__.|sh|ch|th',
    ] },
    { id: 'middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Break the word into two parts and say each one.', lines: [
      'We went fi__ing with Dad.|sh|ch|th',
      'The ba__tub is full.|th|sh|ch',
      'We cook in the kit__en.|ch|sh|th',
      'I can hear her si__ing.|ng|sh|th',
      'Put the di__es away.|sh|ng|th',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Look at the first two letters and the last two.', lines: [
      'A __ swam up to the boat.|shark|chart|thank',
      'The sheep are in the __.|shed|shin|shell',
      'Leo has mud on his __.|chin|thin|chop',
      'Please __ the door.|shut|chat|thud',
      'I got a __ in my sock.|thorn|short|shout',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing out loud, then check the start and the end.', lines: [
      'You wear it on your finger.|ring|rich|rink',
      'You sit on it.|chair|share|shore',
      'You find it on the sand by the sea.|shell|chill|thrill',
      'It is the number after two.|three|tree|free',
      'You go there to buy things.|shop|chop|ship',
    ] },
    { id: 'same-start', ask: '', tip: 'Say the first sound of each word. Which two match?', lines: [
      'Which word starts with the same sound as “shop”?|shed|chin|sun',
      'Which word starts with the same sound as “chip”?|chat|ship|cat',
      'Which word starts with the same sound as “thin”?|thud|tin|fin',
      'Which word starts with the same sound as “ship”?|shut|sip|chop',
      'Which word starts with the same sound as “chop”?|chick|shin|clap',
    ] },
    { id: 'same-end', ask: '', tip: 'Say the last sound of each word. Which two match?', lines: [
      'Which word ends with the same sound as “ring”?|song|sun|sit',
      'Which word ends with the same sound as “fish”?|push|much|bus',
      'Which word ends with the same sound as “bath”?|moth|mat|mash',
      'Which word ends with the same sound as “much”?|rich|rush|rock',
      'Which word ends with the same sound as “long”?|hang|ham|hand',
    ] },
  ],
};
