import type { BankSkill } from '../bank';

/** RS.Y2.WRD.PHO.P1: Vowel teams and vowels with r */
export const VOWEL_TEAMS: BankSkill = {
  id: 'vowel-teams',
  help: { title: 'Listen to the middle', steps: ['Say the first word and hold its vowel sound.', 'Say each choice.', 'Tap the one with the same sound. The letters may be different.'] },
  types: [
    { id: 'long-a', ask: '', quiet: true, tip: 'ai, ay and a_e can all say the long a.', lines: [
      'Which word has the same vowel sound as “rain”?|day|ran|car',
      'Which word has the same vowel sound as “play”?|snail|plan|ball',
      'Which word has the same vowel sound as “cake”?|wait|cat|walk',
      'Which word has the same vowel sound as “name”?|tray|nap|arm',
      'Which word has the same vowel sound as “sail”?|made|salt|star',
    ] },
    { id: 'long-e', ask: '', quiet: true, tip: 'ee, ea, ie, ey and y can all say the long e.', lines: [
      'Which word has the same vowel sound as “tree”?|beach|ten|bread',
      'Which word has the same vowel sound as “meat”?|green|met|great',
      'Which word has the same vowel sound as “sleep”?|leaf|slept|steak',
      'Which word has the same vowel sound as “field”?|key|fed|fly',
      'Which word has the same vowel sound as “week”?|dream|wet|wear',
    ] },
    { id: 'long-i', ask: '', quiet: true, tip: 'igh, ie, y and i_e can all say the long i.', lines: [
      'Which word has the same vowel sound as “night”?|pie|knit|eight',
      'Which word has the same vowel sound as “fly”?|bike|flea|play',
      'Which word has the same vowel sound as “kite”?|high|kit|key',
      'Which word has the same vowel sound as “tie”?|light|tin|field',
      'Which word has the same vowel sound as “smile”?|cry|milk|sleigh',
    ] },
    { id: 'long-o', ask: '', quiet: true, tip: 'oa, ow and o_e can all say the long o.', lines: [
      'Which word has the same vowel sound as “boat”?|snow|boot|cow',
      'Which word has the same vowel sound as “home”?|road|hum|come',
      'Which word has the same vowel sound as “grow”?|toe|crown|frog',
      'Which word has the same vowel sound as “nose”?|goat|noise|lose',
      'Which word has the same vowel sound as “show”?|bone|shop|now',
    ] },
    { id: 'oo-ue', ask: '', quiet: true, tip: 'oo, ew, ue and u_e can all say the long oo.', lines: [
      'Which word has the same vowel sound as “moon”?|blue|month|book',
      'Which word has the same vowel sound as “new”?|spoon|net|now',
      'Which word has the same vowel sound as “glue”?|boot|glad|cup',
      'Which word has the same vowel sound as “flute”?|chew|fluff|foot',
      'Which word has the same vowel sound as “zoo”?|true|so|oak',
    ] },
    { id: 'oy-oi', ask: '', quiet: true, tip: 'oy and oi make one sound.', lines: [
      'Which word has the same vowel sound as “toy”?|coin|corn|cone',
      'Which word has the same vowel sound as “boil”?|joy|bowl|ball',
      'Which word has the same vowel sound as “boy”?|point|boat|bow',
      'Which word has the same vowel sound as “noise”?|enjoy|nose|nurse',
      'Which word has the same vowel sound as “soil”?|toy|soul|saw',
    ] },
    { id: 'ow-ou', ask: '', quiet: true, tip: 'ow and ou can make the sound in cow.', lines: [
      'Which word has the same vowel sound as “cow”?|house|snow|crow',
      'Which word has the same vowel sound as “loud”?|town|load|low',
      'Which word has the same vowel sound as “brown”?|mouth|blown|bone',
      'Which word has the same vowel sound as “shout”?|owl|shoot|show',
      'Which word has the same vowel sound as “down”?|cloud|dawn|don’t',
    ] },
    { id: 'r-vowels', ask: '', quiet: true, tip: 'When r comes after a vowel, it changes the sound.', lines: [
      'Which word has the same vowel sound as “car”?|farm|care|corn',
      'Which word has the same vowel sound as “bird”?|turn|beard|board',
      'Which word has the same vowel sound as “fork”?|horse|fur|far',
      'Which word has the same vowel sound as “her”?|shirt|hair|hear',
      'Which word has the same vowel sound as “star”?|shark|stair|store',
    ] },
  ],
};
