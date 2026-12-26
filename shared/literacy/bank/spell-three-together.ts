import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell three consonants together */
export const SPELL_THREE_TOGETHER: BankSkill = {
  id: 'spell-three-together',
  help: { title: 'Listen for all three', steps: ['Some words have three consonant sounds in a row.', 'Stretch the start of the word slowly.', 'Write a letter or pair for each sound.'] },
  types: [
    { id: 'spl-scr', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Stretch the start of the word. Can you hear three sounds?', lines: [
      'We jumped in with a big __ash.|spl|pl|sp',
      'Dad had to __ub the pots.|scr|cr|sc',
      'I heard the baby __eam.|scr|cr|str',
      'Use the axe to __it the log.|spl|spr|fl',
      'The cat will __atch the chair.|scr|str|sc',
    ] },
    { id: 'str', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Three sounds start this word. Say them one at a time.', lines: [
      'We walked down the __eet.|str|shr|st',
      'A __ong wind blew all night.|str|spr|st',
      'Tie the parcel with __ing.|str|thr|st',
      'I drink milk through a __aw.|str|thr|st',
      'The zebra has a black __ipe.|str|spr|tr',
    ] },
    { id: 'spr-thr', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for an r sound, then work out what comes before it.', lines: [
      'Flowers bloom in __ing.|spr|str|sp',
      'Ben can __ow the ball far.|thr|th|tr',
      'We __inkled seeds on the soil.|spr|spl|sp',
      'The king sat on a golden __one.|thr|shr|str',
      'The wet wool may __ink.|shr|thr|sr',
    ] },
    { id: 'ending', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The word starts with sounds you can see. Now listen to its end.', lines: [
      'A sharp spli__er stuck in my thumb.|nt|n|nd',
      'The runner had a fast spri__.|nt|t|n',
      'A stra__ of wool hung from my sleeve.|nd|n|d',
      'I ate a fresh, cru__y apple.|nch|ch|nc',
      'The frog made a spla__ sound.|sh|ch|th',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Read each word sound by sound and hear the start.', lines: [
      'Please __ the butter on the bread.|spread|sprain|sprout',
      'Please __ the cat softly.|stroke|stripe|smoke',
      'The dog will __ at the door.|scratch|catch|snatch',
      'My wool jersey will __ if it gets hot.|shrink|shiver|think',
      'Use a hose to __ the plants.|spray|spy|say',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'All the answers start with three consonant letters. Check the sounds.', lines: [
      'You tie your shoes or a kite with it.|string|sting|swing',
      'It is a very small river.|stream|steam|seems',
      'It is what you do when you rub something hard.|scrub|shrub|sub',
      'It is a small bush.|shrub|shock|brush',
      'Food goes down it when you swallow.|throat|float|troop',
    ] },
    { id: 'same-start', ask: '', tip: 'Say each word slowly. Listen to all of the first three sounds.', lines: [
      'Which word starts with the same three sounds as “strap”?|string|sting|trap',
      'Which word starts with the same three sounds as “spring”?|spray|spin|string',
      'Which word starts with the same three sounds as “scrub”?|scrap|scab|shrub',
      'Which word starts with the same three sounds as “split”?|splash|spit|slip',
      'Which word starts with the same three sounds as “stripe”?|strong|stone|trip',
    ] },
    { id: 'count', ask: '', tip: 'Look at the letters before the first vowel and count them.', lines: [
      'Which word starts with three consonant letters?|strong|stone|slope',
      'Which word starts with three consonant letters?|spread|speed|sleep',
      'Which word starts with three consonant letters?|screen|sheep|creep',
      'Which word starts with three consonant letters?|splash|slash|plush',
      'Which word starts with three consonant letters?|throne|phone|drone',
    ] },
  ],
};
