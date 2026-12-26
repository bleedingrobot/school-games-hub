import type { BankSkill } from '../bank';

/** RS.Y3.WRD.PHO.P1: Less common spellings */
export const RARE_SPELLINGS: BankSkill = {
  id: 'rare-spellings',
  help: { title: 'Some letters team up to make a surprising sound', steps: ['Say each word quietly to yourself.', 'Listen for the sound, and don’t trust the look.'] },
  types: [
    { id: 'sc', ask: '', quiet: true, tip: 'Say the start of each word.', lines: [
      'In which word does sc sound like s?|scissors|scooter|scarf',
      'In which word does sc sound like s in sun?|scene|scone|scab',
      'Which word starts with an s sound and no k sound?|scent|scout|scale',
      'In which word does sc make one sound?|science|scrape|score',
      'In which word can you hear the c as k?|scare|scene|scissors',
    ] },
    { id: 'eigh', ask: '', quiet: true, tip: 'eigh often says the long a sound.', lines: [
      'Which word has the long a sound, as in day?|eight|height|high',
      'In which word does eigh sound like ay?|sleigh|height|heat',
      'Which word has the same vowel sound as “late”?|weigh|weed|white',
      'Which word has a different vowel sound from the others?|height|weight|eight',
      'Which word rhymes with “eight”?|late|light|let',
    ] },
    { id: 'silent-start', ask: '', quiet: true, tip: 'One letter at the start is silent.', lines: [
      'In which word is the k silent?|knee|kite|king',
      'In which word is the w silent?|wrist|wing|wet',
      'In which word is the g silent?|gnome|game|glue',
      'Which word starts with an n sound?|knock|kick|kettle',
      'Which word starts with an r sound?|wrap|wax|wasp',
    ] },
    { id: 'silent-end', ask: '', quiet: true, tip: 'Say the word. Which letter near the end makes no sound?', lines: [
      'In which word is the b silent?|lamb|crab|web',
      'Which word ends with an m sound?|thumb|cub|rub',
      'In which word is the n silent?|autumn|button|kitten',
      'In which word is the t silent?|castle|carton|cactus',
      'Which word ends with an m sound, but is written with b last?|comb|club|grab',
    ] },
    { id: 'gh-ph', ask: '', quiet: true, tip: 'gh and ph can both say f. gh can also be silent.', lines: [
      'In which word does gh sound like f?|laugh|light|ghost',
      'In which word does gh make no sound?|night|rough|cough',
      'In which word does ph sound like f?|phone|uphill|hop',
      'Which word ends with an f sound?|tough|dough|though',
      'Which word starts with an f sound?|photo|pilot|pillow',
    ] },
    { id: 'ch', ask: '', quiet: true, tip: 'ch can say ch, k or sh.', lines: [
      'In which word does ch sound like k?|school|chair|cheese',
      'In which word does ch sound like sh?|chef|chop|echo',
      'In which word does ch sound like k in kite?|chemist|chicken|chimney',
      'In which word does ch sound like ch in chip?|cherry|choir|anchor',
      'Which word starts with a sh sound?|chef|chess|choir',
    ] },
    { id: 'soft-c-g', ask: '', quiet: true, tip: 'c and g often change before e, i and y.', lines: [
      'In which word does c sound like s?|city|cat|cup',
      'In which word does g sound like j?|giant|goat|gate',
      'In which word does c sound like s in sand?|circle|carpet|cousin',
      'In which word does g sound like g in goat?|garden|gem|giraffe',
      'In which word can you hear c as k and also c as s?|circus|cactus|princess',
    ] },
    { id: 'odd-vowels', ask: '', quiet: true, tip: 'Say each word. Which sound do you hear in the middle?', lines: [
      'In which word does ea sound like e in bed?|bread|beach|beak',
      'In which word does ea sound like ay?|steak|steam|speak',
      'In which word does ou sound like u in up?|young|cloud|shout',
      'In which word does ie sound like ee?|chief|pie|tie',
      'In which word does ui sound like i in pin?|build|fruit|suit',
    ] },
  ],
};
