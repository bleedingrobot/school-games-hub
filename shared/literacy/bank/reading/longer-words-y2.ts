import type { BankSkill } from '../bank';

/** RS.Y2.WRD.DEC.P3: Two- and three-beat words */
export const LONGER_WORDS_Y2: BankSkill = {
  id: 'longer-words-y2',
  help: { title: 'Read a long word one beat at a time', steps: ['Break the word into beats.', 'Read each beat, then join them.', 'Look for endings you know, such as -ing.'] },
  types: [
    { id: 'weather', ask: '', quiet: true, tip: 'Read each word one beat at a time.', lines: [
      'Which word is a bright flash in a storm?|lightning|costume|kitchen',
      'Which word is a loud noise in a storm?|thunder|finger|ladder',
      'Which word is a very strong wind that spins?|tornado|tomato|potato',
      'Which word means a day with lots of sun?|sunny|silly|snowy',
      'Which word is ice that falls from the sky?|hailstone|handstand|hillside',
    ] },
    { id: 'places', ask: '', quiet: true, tip: 'Read each word one beat at a time.', lines: [
      'Which word is a room where you cook?|kitchen|chicken|kitten',
      'Which word is a place where sick people get help?|hospital|holiday|horrible',
      'Which word is a place to borrow books?|library|lightning|lemonade',
      'Which word is a place where planes land?|airport|carpark|armchair',
      'Which word is a place to buy food?|market|magnet|marble',
    ] },
    { id: 'animals', ask: '', quiet: true, tip: 'Read each word one beat at a time.', lines: [
      'Which word is an animal with a long trunk?|elephant|envelope|element',
      'Which word is a bug with bright wings?|butterfly|buttercup|butterscotch',
      'Which word is a black and white bird that swims?|penguin|pudding|pumpkin',
      'Which word is a sea animal with eight arms?|octopus|October|opposite',
      'Which word is an animal that hops?|rabbit|ribbon|robot',
    ] },
    { id: 'things', ask: '', quiet: true, tip: 'Read each word one beat at a time.', lines: [
      'Which word is something you wear to dress up?|costume|custard|cactus',
      'Which word is something to keep you dry?|umbrella|vanilla|gorilla',
      'Which word is something to write with?|pencil|parcel|panel',
      'Which word is something to sleep on?|pillow|pilot|yellow',
      'Which word is something you open to look outside?|window|winter|wonder',
    ] },
    { id: 'people', ask: '', quiet: true, tip: 'Read each word one beat at a time.', lines: [
      'Which word is a person who looks after your teeth?|dentist|dancer|dinner',
      'Which word is a person who flies a plane?|pilot|pirate|pillow',
      'Which word is a person who puts out fires?|firefighter|fingerprint|fireplace',
      'Which word is a person who grows food?|farmer|father|former',
      'Which word is a person who is in your class?|classmate|classic|checkmate',
    ] },
    { id: 'split', ask: '', quiet: true, tip: 'Say each beat slowly.', lines: [
      'Which one shows the beats in “costume”?|cos-tume|co-st-ume|cost-um-e',
      'Which one shows the beats in “lightning”?|light-ning|lig-ht-ning|li-ghtn-ing',
      'Which one shows the beats in “sunflower”?|sun-flow-er|sunf-low-er|su-nfl-ower',
      'Which one shows the beats in “remember”?|re-mem-ber|reme-mb-er|r-emem-ber',
      'Which one shows the beats in “birthday”?|birth-day|bir-thd-ay|birt-hday',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read the whole word, not just the start.', lines: [
      'We had cake at my __ party.|birthday|birdbath|Thursday',
      'I drew a picture on the __.|paper|pepper|puppet',
      'We cooked __ for tea.|sausages|seventeen|sandals',
      'Please shut the __ when you go out.|window|winner|winter',
      'We went to the beach in the summer __.|holidays|hospital|handles',
    ] },
    { id: 'word-parts', ask: '', quiet: true, tip: 'Find the smaller words or the ending inside.', lines: [
      'Which two words make “toothbrush”?|tooth + brush|toot + brush|too + thrush',
      'Which two words make “rainbow”?|rain + bow|ran + bow|rain + low',
      'Which word and ending make “jumping”?|jump + ing|jum + ping|jumpi + ng',
      'Which word and ending make “faster”?|fast + er|fas + ter|faste + r',
      'Which two words make “playground”?|play + ground|pla + yground|playg + round',
    ] },
  ],
};
