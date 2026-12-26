import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell sh, ch, th and ng */
export const SPELL_SH_CH_TH_NG: BankSkill = {
  id: 'spell-sh-ch-th-ng',
  help: { title: 'Two letters, one sound', steps: ['“sh” is the quiet sound, as in sheet.', '“ch” is in cheese. “th” is in think.', '“ng” is the humming sound at the end of bang.'] },
  types: [
    { id: 'start', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word. Does it start like shop, chip or thin?', lines: [
      'The __ip sailed away.|sh|ch|th',
      'I sit on a __air.|ch|sh|th',
      'Mia hurt her __umb.|th|sh|ch',
      'The farmer has one __eep.|sh|th|ph',
      'A baby bird is a __ick.|ch|sh|th',
    ], whys: [
      'Ship starts with the quiet sound. Ships can sail.',
      'Chair starts like cheese. You sit on a chair.',
      'Thumb starts like think. It is on your hand.',
      'Sheep starts with the quiet sound. Farmers keep sheep.',
      'Chick starts like cheese. It is a baby bird.',
    ], also: { title: 'Start families', steps: ['Shed, shine and shape all start alike.', 'So do chin and chop, or thin and thick.'] } },
    { id: 'end-ng', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word. Does it end like bang, or pin?', lines: [
      'We sang a so__.|ng|sh|n',
      'The bird has a soft wi__.|ng|th|n',
      'Mum has a gold ri__.|ng|ch|p',
      'Ben hit the go__.|ng|sh|ch',
      'The king is very stro__.|ng|n|ch',
    ], why: 'It hums at the back of your mouth.', also: { title: 'Rhyme families', steps: ['Bang, hang and rang all end alike.', 'So do hung and sung, or thing and swing.'] } },
    { id: 'end', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the word slowly and listen to the last sound.', lines: [
      'A fi__ swam past.|sh|ch|th',
      'We had a ham sandwi__ for lunch.|ch|sh|th',
      'I brush my tee__.|th|sh|ch',
      'Please wa__ your hands.|sh|th|ng',
      'Ducks like to spla__.|sh|ch|th',
    ], whys: [
      'Fish ends with the quiet sound, like dish.',
      'Sandwich is spelled with “ch” at the end, like much.',
      'Teeth ends like bath, with your tongue forward.',
      'Wash ends with the quiet sound, like push.',
      'Splash ends with the quiet sound, like crash.',
    ], also: { title: 'End families', steps: ['Dish, rush and cash end alike.', 'So do rich and much, or bath and moth.'] } },
    { id: 'middle', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Break the word into two parts and say each one.', lines: [
      'We went fi__ing with Dad.|sh|ch|th',
      'The ba__tub is full.|th|sh|ch',
      'We cook in the kit__en.|ch|sh|th',
      'I can hear her si__ing.|ng|sh|th',
      'Put the di__es away.|sh|ng|th',
    ], whys: [
      'Fishing is fish with “ing” on the end.',
      'A bathtub is a bath and a tub.',
      'Kitchen has the sound you hear in chip.',
      'Singing is sing with “ing” on the end.',
      'Dishes is dish with “es” on the end.',
    ], also: { title: 'Find the small word', steps: ['Listen for a smaller word inside the big one.', 'Wishing has wish in it. Bringing has bring in it.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Sound out each word. Which one makes sense here?', lines: [
      'A __ swam up to the boat.|shark|chart|thank',
      'The sheep are in the __.|shed|shin|shell',
      'Leo has mud on his __.|chin|thin|chop',
      'Please __ the door.|shut|chat|thud',
      'I got a __ in my sock.|thorn|short|shout',
    ], whys: [
      'A shark can swim. A chart is a drawing.',
      'Sheep can stay in a shed. Shells are by the sea.',
      'Your chin can get muddy. Thin means not fat.',
      'You can shut a door. To chat is to talk.',
      'A thorn is a sharp prickle from a plant.',
    ], also: { title: 'Start and end', steps: ['Look at the first two letters.', 'Then check the last two. Say the whole word.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing. Check every sound: start, middle and end.', lines: [
      'You wear it on your finger.|ring|rich|rink',
      'You sit on it.|chair|share|shore',
      'You find it on the sand by the sea.|shell|chill|thrill',
      'It is the number after two.|three|tree|free',
      'You go there to buy things.|shop|chop|ship',
    ], whys: [
      'A ring goes on your finger. A rink is for skating.',
      'A chair is for sitting. To share is to take turns.',
      'Shells lie on the sand. A chill is a cold feeling.',
      'Three comes after two. A tree is a plant.',
      'A shop sells things. A ship sails on the sea.',
    ], also: { title: 'Middle sounds', steps: ['Chip, chop and cheap start and end alike.', 'The middle sound tells them apart.'] } },
    { id: 'same-start', ask: '', tip: 'Say the first sound of each word. Which two match?', lines: [
      'Which word starts with the same sound as “shop”?|shed|chin|sun',
      'Which word starts with the same sound as “chip”?|chat|ship|cat',
      'Which word starts with the same sound as “thin”?|thud|tin|fin',
      'Which word starts with the same sound as “ship”?|shut|sip|chop',
      'Which word starts with the same sound as “chop”?|chick|shin|clap',
    ], whys: [
      'Shop and shed both start with the quiet sound.',
      'Chip and chat start like cheese.',
      'Thin and thud start with your tongue forward.',
      'Ship and shut both start with the quiet sound.',
      'Chop and chick start like cheese.',
    ], also: { title: 'Two letters', steps: ['Look at the first two letters of each.', 'Say the sound they make together.'] } },
    { id: 'same-end', ask: '', tip: 'Say the last sound of each word. Which two match?', lines: [
      'Which word ends with the same sound as “ring”?|song|sun|sit',
      'Which word ends with the same sound as “fish”?|push|much|bus',
      'Which word ends with the same sound as “bath”?|moth|mat|mash',
      'Which word ends with the same sound as “much”?|rich|rush|rock',
      'Which word ends with the same sound as “long”?|hang|ham|hand',
    ], whys: [
      'Ring and song both hum at the end.',
      'Fish and push both end with the quiet sound.',
      'Bath and moth end with your tongue forward.',
      'Much and rich end like beach.',
      'Long and hang both hum at the end.',
    ], also: { title: 'Hold the end', steps: ['Say each word and hold the last sound.', 'Check where your tongue is as you finish.'] } },
  ],
};
