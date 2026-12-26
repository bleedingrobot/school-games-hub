import type { BankSkill } from '../bank';

/** RS.Y2.WRD.PHO.P1: Vowel teams and vowels with r */
export const VOWEL_TEAMS: BankSkill = {
  id: 'vowel-teams',
  help: { title: 'Listen to the middle', steps: ['Say the first word and hold its vowel sound.', 'Say each choice.', 'Tap the one with the same sound. The letters may be different.'] },
  types: [
    { id: 'long-a', ask: '', quiet: true, tip: '“ai” and “ay” often say long “a”. So can “a” with an “e” on the end, as in gate.', lines: [
      'Which word has the same vowel sound as “rain”?|day|ran|car',
      'Which word has the same vowel sound as “play”?|snail|plan|ball',
      'Which word has the same vowel sound as “cake”?|wait|cat|walk',
      'Which word has the same vowel sound as “name”?|tray|nap|arm',
      'Which word has the same vowel sound as “sail”?|made|salt|star',
    ], whys: [
      '“ay” in day sounds like “ai” in rain.',
      '“ai” in snail sounds like “ay” in play.',
      '“ai” in wait sounds like “a” in cake.',
      '“ay” in tray sounds like “a” in name.',
      '“a” in made sounds like “ai” in sail.',
    ], also: { title: 'Words that belong together', steps: ['Rain, paint and chain share “ai”.', 'Say, stay and way end in “ay”.'] } },
    { id: 'long-e', ask: '', quiet: true, tip: '“ee”, “ea”, “ie”, “ey” and “y” can say long “e”.', lines: [
      'Which word has the same vowel sound as “tree”?|beach|ten|bread',
      'Which word has the same vowel sound as “meat”?|green|met|great',
      'Which word has the same vowel sound as “sleep”?|leaf|slept|steak',
      'Which word has the same vowel sound as “field”?|key|fed|fly',
      'Which word has the same vowel sound as “week”?|dream|wet|wear',
    ], whys: [
      '“ea” in beach sounds like “ee” in tree.',
      '“ee” in green sounds like “ea” in meat.',
      '“ea” in leaf sounds like “ee” in sleep.',
      '“ey” in key sounds like “ie” in field.',
      '“ea” in dream sounds like “ee” in week.',
    ], also: { title: 'Words that belong together', steps: ['Tree, feet and seed share “ee”.', 'Sea, read and team share “ea”.'] } },
    { id: 'long-i', ask: '', quiet: true, tip: '“igh”, “ie” and “y” often say long “i”. So can “i” with an “e” on the end, as in time.', lines: [
      'Which word has the same vowel sound as “night”?|pie|knit|eight',
      'Which word has the same vowel sound as “fly”?|bike|flea|play',
      'Which word has the same vowel sound as “kite”?|high|kit|key',
      'Which word has the same vowel sound as “tie”?|light|tin|field',
      'Which word has the same vowel sound as “smile”?|cry|milk|sleigh',
    ], whys: [
      '“ie” in pie sounds like “igh” in night.',
      '“i” in bike sounds like “y” in fly.',
      '“igh” in high sounds like “i” in kite.',
      '“igh” in light sounds like “ie” in tie.',
      '“y” in cry sounds like “i” in smile.',
    ], also: { title: 'Words that belong together', steps: ['Night, right and sight share “igh”.', 'My, by and sky end in “y”.'] } },
    { id: 'long-o', ask: '', quiet: true, tip: '“oa”, “ow” and “oe” can say long “o”. So can “o” in rope.', lines: [
      'Which word has the same vowel sound as “boat”?|snow|boot|cow',
      'Which word has the same vowel sound as “home”?|road|hum|come',
      'Which word has the same vowel sound as “grow”?|toe|crown|frog',
      'Which word has the same vowel sound as “nose”?|goat|noise|lose',
      'Which word has the same vowel sound as “show”?|bone|shop|now',
    ], whys: [
      '“ow” in snow sounds like “oa” in boat.',
      '“oa” in road sounds like “o” in home.',
      '“oe” in toe sounds like “ow” in grow.',
      '“oa” in goat sounds like “o” in nose.',
      '“o” in bone sounds like “ow” in show.',
    ], also: { title: 'Words that belong together', steps: ['Boat, coat and soap share “oa”.', 'Grow, blow and slow end in “ow”.'] } },
    { id: 'oo-ue', ask: '', quiet: true, tip: '“oo”, “ew” and “ue” can sound as in food. So can “u” in rude.', lines: [
      'Which word has the same vowel sound as “moon”?|blue|month|book',
      'Which word has the same vowel sound as “new”?|spoon|net|now',
      'Which word has the same vowel sound as “glue”?|boot|glad|cup',
      'Which word has the same vowel sound as “flute”?|chew|fluff|foot',
      'Which word has the same vowel sound as “zoo”?|true|so|oak',
    ], whys: [
      '“ue” in blue sounds like “oo” in moon.',
      '“oo” in spoon sounds like “ew” in new.',
      '“oo” in boot sounds like “ue” in glue.',
      '“ew” in chew sounds like “u” in flute.',
      '“ue” in true sounds like “oo” in zoo.',
    ], also: { title: 'Words that belong together', steps: ['Moon, food and room share “oo”.', 'New, flew and grew end in “ew”.'] } },
    { id: 'oy-oi', ask: '', quiet: true, tip: '“oy” and “oi” make the same sound. Look for them.', lines: [
      'Which word has the same vowel sound as “toy”?|coin|corn|cone',
      'Which word has the same vowel sound as “boil”?|joy|bowl|ball',
      'Which word has the same vowel sound as “boy”?|point|boat|bow',
      'Which word has the same vowel sound as “noise”?|enjoy|nose|nurse',
      'Which word has the same vowel sound as “soil”?|toy|soul|saw',
    ], whys: [
      '“oi” in coin sounds like “oy” in toy.',
      '“oy” in joy sounds like “oi” in boil.',
      '“oi” in point sounds like “oy” in boy.',
      '“oy” in enjoy sounds like “oi” in noise.',
      '“oy” in toy sounds like “oi” in soil.',
    ], also: { title: 'Words that belong together', steps: ['Oil, join and foil share “oi”.', 'Boy, Roy and annoy end in “oy”.'] } },
    { id: 'ow-ou', ask: '', quiet: true, tip: '“ow” and “ou” can say the sound in cow.', lines: [
      'Which word has the same vowel sound as “cow”?|house|snow|crow',
      'Which word has the same vowel sound as “loud”?|town|load|low',
      'Which word has the same vowel sound as “brown”?|mouth|blown|bone',
      'Which word has the same vowel sound as “shout”?|owl|shoot|show',
      'Which word has the same vowel sound as “down”?|cloud|dawn|don’t',
    ], whys: [
      '“ou” in house sounds like “ow” in cow.',
      '“ow” in town sounds like “ou” in loud.',
      '“ou” in mouth sounds like “ow” in brown.',
      '“ow” in owl sounds like “ou” in shout.',
      '“ou” in cloud sounds like “ow” in down.',
    ], also: { title: 'Words that belong together', steps: ['Out, shout and loud share “ou”.', 'Cow, now and brown share “ow”.'] } },
    { id: 'r-vowels', ask: '', quiet: true, tip: '“r” after a vowel changes its sound. Say each word.', lines: [
      'Which word has the same vowel sound as “car”?|farm|care|corn',
      'Which word has the same vowel sound as “bird”?|turn|beard|board',
      'Which word has the same vowel sound as “fork”?|horse|fur|far',
      'Which word has the same vowel sound as “her”?|shirt|hair|hear',
      'Which word has the same vowel sound as “star”?|shark|stair|store',
    ], whys: [
      '“ar” in farm sounds like “ar” in car.',
      '“ur” in turn sounds like “ir” in bird.',
      '“or” in horse sounds like “or” in fork.',
      '“ir” in shirt sounds like “er” in her.',
      '“ar” in shark sounds like “ar” in star.',
    ], also: { title: 'Words that belong together', steps: ['Car, star and park share “ar”.', 'Girl, first and third share “ir”.'] } },
  ],
};
