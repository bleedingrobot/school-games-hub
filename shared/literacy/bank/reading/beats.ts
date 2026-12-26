import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P3: Counting beats */
export const BEATS: BankSkill = {
  id: 'beats',
  help: { title: 'Clap the beats', steps: ['Say the word slowly.', 'Clap once for each beat.', 'Count your claps.'] },
  types: [
    { id: 'one-two', ask: '', tip: 'Say it and clap.', lines: [
      'How many beats are in “sunset”?|2|1|3',
      'How many beats are in “dog”?|1|2|3',
      'How many beats are in “rabbit”?|2|1|3',
      'How many beats are in “fish”?|1|2|3',
      'How many beats are in “picnic”?|2|1|3',
    ], whys: [
      'Sun, set. That is two claps.',
      'Dog takes just one clap.',
      'Rab, bit. That is two claps.',
      'Fish takes just one clap.',
      'Pic, nic. That is two claps.',
    ] },
    { id: 'three', ask: '', tip: 'Say it slowly and clap.', lines: [
      'How many beats are in “banana”?|3|2|1',
      'How many beats are in “kangaroo”?|3|2|1',
      'How many beats are in “tomato”?|3|2|1',
      'How many beats are in “butterfly”?|3|2|1',
      'How many beats are in “dinosaur”?|3|2|1',
    ], whys: [
      'Ba, na, na. That is three claps.',
      'Kan, ga, roo. That is three claps.',
      'To, ma, to. That is three claps.',
      'But, ter, fly. That is three claps.',
      'Di, no, saur. That is three claps.',
    ] },
    { id: 'long-looking', ask: '', tip: 'A word can look long and still have one beat.', lines: [
      'How many beats are in “splash”?|1|2|3',
      'How many beats are in “jumped”?|1|2|3',
      'How many beats are in “strong”?|1|2|3',
      'How many beats are in “brush”?|1|2|3',
      'How many beats are in “catch”?|1|2|3',
    ], whys: [
      'Splash has one vowel sound, so one clap.',
      'Jumped is one clap. The “ed” adds none.',
      'Strong has one vowel sound, so one clap.',
      'Brush has one vowel sound, so one clap.',
      'Catch has one vowel sound, so one clap.',
    ] },
    { id: 'most', ask: '', tip: 'Clap each word. Which has the most claps?', lines: [
      'Which word has the most beats?|elephant|tiger|bear',
      'Which of these has the most beats?|computer|desk|pencil',
      'Which one has the most beats?|umbrella|raincoat|boot',
      'Which food has the most beats?|potato|carrot|bean',
      'Which bird has the most beats?|kererū|tūī|hawk',
    ], whys: [
      'Elephant gets three claps. Tiger gets two.',
      'Computer gets three claps. Pencil gets two.',
      'Umbrella gets three claps. Raincoat gets two.',
      'Potato gets three claps. Carrot gets two.',
      'Kererū gets three claps. Tūī gets two.',
    ] },
    { id: 'has-two', ask: '', tip: 'Clap each word. Look for two claps.', lines: [
      'Which word has two beats?|monkey|cat|elephant',
      'Which one has two beats?|window|door|banana',
      'Which of these has two beats?|pencil|pen|computer',
      'Which food has two beats?|apple|plum|banana',
      'Which place has two beats?|garden|park|hospital',
    ], whys: [
      'Mon, key. Cat has only one beat.',
      'Win, dow. Door has only one beat.',
      'Pen, cil. Pen has only one beat.',
      'Ap, ple. Plum has only one beat.',
      'Gar, den. Park has only one beat.',
    ] },
    { id: 'has-one', ask: '', tip: 'Clap each word. Look for one clap.', lines: [
      'Which word has one beat?|frog|kitten|spider',
      'Which one has one beat?|chair|table|sofa',
      'Which of these has one beat?|green|yellow|purple',
      'Which food has one beat?|cheese|muffin|carrot',
      'Which one is just one beat?|truck|tractor|scooter',
    ], whys: [
      'Frog is one clap. Kitten gets two.',
      'Chair is one clap. Table gets two.',
      'Green is one clap. Yellow gets two.',
      'Cheese is one clap. Muffin gets two.',
      'Truck is one clap. Tractor gets two.',
    ] },
    { id: 'first-beat', ask: '', tip: 'Say the word slowly. What do you say first?', lines: [
      'What is the first beat in “sunset”?|sun|set',
      'What is the first beat in “napkin”?|nap|kin',
      'What is the first beat in “magnet”?|mag|net',
      'What is the first beat in “dentist”?|den|tist',
      'What is the first beat in “rabbit”?|rab|bit',
    ], whys: [
      'Sun, set. Sun comes first.',
      'Nap, kin. Nap comes first.',
      'Mag, net. Mag comes first.',
      'Den, tist. Den comes first.',
      'Rab, bit. Rab comes first.',
    ] },
    { id: 'join', ask: '', tip: 'Say the two beats close together.', lines: [
      'Join the beats: pic + nic. What is the word?|picnic|panic|pickle',
      'Join the beats: bas + ket. What is the word?|basket|biscuit|bucket',
      'Join the beats: lem + on. What is the word?|lemon|melon|limit',
      'Join the beats: rob + in. What is the word?|robin|rabbit|ribbon',
      'Join the beats: pump + kin. What is the word?|pumpkin|napkin|pumping',
    ], whys: [
      'Pic then nic, said quickly, makes picnic.',
      'Bas then ket, said quickly, makes basket.',
      'Lem then on, said quickly, makes lemon.',
      'Rob then in, said quickly, makes robin.',
      'Pump then kin, said quickly, makes pumpkin.',
    ] },
  ],
};
