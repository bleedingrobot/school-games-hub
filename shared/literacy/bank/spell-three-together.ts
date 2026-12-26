import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell three consonants together */
export const SPELL_THREE_TOGETHER: BankSkill = {
  id: 'spell-three-together',
  help: { title: 'Listen for all three', steps: ['Some words have three sounds squashed together.', 'Stretch the word out slowly.', 'Find the letters for each sound.'] },
  types: [
    { id: 'spl-scr', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Stretch the start of the word. Can you hear three sounds?', lines: [
      'We jumped in with a big __ash.|spl|pl|sp',
      'Dad had to __ub the pots.|scr|cr|sc',
      'I heard the baby __eam.|scr|cr|str',
      'Use the axe to __it the log.|spl|spr|fl',
      'The cat will __atch the chair.|scr|str|sc',
    ], whys: [
      'Splash has a hiss, a lip pop, then “l”.',
      'Scrub has a hiss, then “c” and “r”.',
      'Scream has a hiss, then the start of cry.',
      'Split has a hiss, a lip pop, then “l”.',
      'Scratch has a hiss, then “c” and “r”.',
    ], also: { title: 'Start families', steps: ['Splat and splendid start alike.', 'So do scrap, screw and script.'] } },
    { id: 'str', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Three sounds start this word. Say them one by one.', lines: [
      'We walked down the __eet.|str|shr|st',
      'A __ong wind blew all night.|str|spr|st',
      'Tie the parcel with __ing.|str|thr|st',
      'I drink milk through a __aw.|str|thr|st',
      'The zebra has a black __ipe.|str|spr|tr',
    ], why: 'You hear a hiss, then the start of tree.', also: { title: 'Start families', steps: ['Strap, stretch and stride start alike.', 'Add “s” to the start of trap.'] } },
    { id: 'spr-thr', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for an r sound, then work out what comes before it.', lines: [
      'Flowers bloom in __ing.|spr|str|sp',
      'Ben can __ow the ball far.|thr|th|tr',
      'We __inkled seeds on the soil.|spr|spl|sp',
      'The king sat on a golden __one.|thr|shr|str',
      'The wet wool may __ink.|shr|thr|sr',
    ], whys: [
      'Spring has a hiss, a lip pop, then “r”.',
      'Throw starts like three: tongue forward, then “r”.',
      'Sprinkled has a hiss, a lip pop, then “r”.',
      'Throne starts like three: tongue forward, then “r”.',
      'Shrink starts with the quiet sound, then “r”.',
    ], also: { title: 'Start families', steps: ['Sprig, thrill and shrimp have three letters before the vowel.', 'Say what comes before the “r”.'] } },
    { id: 'ending', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Say the whole word. Listen for every sound at the gap.', lines: [
      'A sharp spli__er stuck in my thumb.|nt|n|nd',
      'The runner had a fast spri__.|nt|t|n',
      'A stra__ of wool hung from my sleeve.|nd|n|d',
      'I ate a fresh, cru__y apple.|nch|ch|nc',
      'The frog made a spla__ sound.|sh|ch|th',
    ], whys: [
      'Splinter has the same “nt” sounds you hear in mint.',
      'Sprint ends like went and tent.',
      'Strand ends like hand and sand.',
      'Crunchy has the sounds you hear in lunch.',
      'Splash ends with the quiet sound, like wash.',
    ], also: { title: 'Rhyme families', steps: ['Hint and mint help with one ending.', 'Band, munch and crash help with others.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Sound out each whole word. Which one makes sense?', lines: [
      'Please __ the butter on the bread.|spread|sprain|sprout',
      'Please __ the cat softly.|stroke|stripe|smoke',
      'The dog will __ at the door.|scratch|catch|snatch',
      'My wool jersey will __ if it gets hot.|shrink|shiver|think',
      'Use a hose to __ the plants.|spray|spy|say',
    ], whys: [
      'You spread butter. A sprout is a new shoot.',
      'You stroke a cat. A stripe is a line.',
      'A dog can scratch a door. To snatch is to grab.',
      'Hot washing can make wool shrink and get small.',
      'A hose can spray water. To spy is to peek.',
    ], also: { title: 'Check the end', steps: ['The words can start the same way.', 'Read right to the last letter.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing. Check every sound at the start.', lines: [
      'You tie your shoes or a kite with it.|string|sting|swing',
      'It is a very small river.|stream|steam|seems',
      'It is what you do when you rub something hard.|scrub|shrub|sub',
      'It is a small bush.|shrub|shock|brush',
      'Food goes down it when you swallow.|throat|float|troop',
    ], whys: [
      'You tie with string. A swing is for playing.',
      'A stream is a small river. Steam is hot mist.',
      'To scrub is to rub hard. A shrub is a plant.',
      'A shrub is a small bush. A brush tidies things.',
      'Food goes down your throat. To float is to bob.',
    ], also: { title: 'Three first', steps: ['Point to the first three letters.', 'Say each sound they make, then the rest.'] } },
    { id: 'same-start', ask: '', tip: 'Say each word slowly. Listen to all of the first three sounds.', lines: [
      'Which word starts with the same three sounds as “strap”?|string|sting|trap',
      'Which word starts with the same three sounds as “spring”?|spray|spin|string',
      'Which word starts with the same three sounds as “scrub”?|scrap|scab|shrub',
      'Which word starts with the same three sounds as “split”?|splash|spit|slip',
      'Which word starts with the same three sounds as “stripe”?|strong|stone|trip',
    ], whys: [
      'Strap and string both start with “str”.',
      'Spring and spray both start with “spr”.',
      'Scrub and scrap both start with “scr”.',
      'Split and splash both start with “spl”.',
      'Stripe and strong both start with “str”.',
    ], also: { title: 'Match three', steps: ['Look at the first three letters.', 'All three must match, in the same order.'] } },
    { id: 'count', ask: '', tip: 'Count the letters that come before the first vowel.', lines: [
      'Which word starts with three consonant letters?|strong|stone|slope',
      'Which word starts with three consonant letters?|spread|speed|sleep',
      'Which word starts with three consonant letters?|screen|sheep|creep',
      'Which word starts with three consonant letters?|splash|slash|plush',
      'Which word starts with three consonant letters?|throne|phone|drone',
    ], whys: [
      '“str” comes before the “o” in strong.',
      '“spr” comes before the vowel in spread.',
      '“scr” comes before the vowel in screen.',
      '“spl” comes before the “a” in splash.',
      '“thr” comes before the “o” in throne.',
    ], also: { title: 'Find the vowel', steps: ['Find the first “a”, “e”, “i”, “o” or “u”.', 'Now count the letters in front of it.'] } },
  ],
};
