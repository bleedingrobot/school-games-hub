import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P3: Words with many beats */
export const MANY_BEATS: BankSkill = {
  id: 'many-beats',
  help: { title: 'Break it into beats', steps: ['Every beat has a vowel sound.', 'Some beats are quiet, such as the “a” at the start of “about”.', 'Say each beat, then join them up.'] },
  types: [
    { id: 'split-three', ask: '', quiet: true, tip: 'Say it slowly and clap.', lines: [
      'Which one shows the beats in “elephant”?|el-e-phant|ele-ph-ant|elep-h-ant',
      'Which one shows the beats in “hospital”?|hos-pi-tal|h-ospit-al|hospi-t-al',
      'Which one shows the beats in “important”?|im-por-tant|impo-rt-ant|i-mpor-tant',
      'Which one shows the beats in “yesterday”?|yes-ter-day|yes-terd-ay|ye-sterd-ay',
      'Which one shows the beats in “adventure”?|ad-ven-ture|adve-nt-ure|a-dvent-ure',
    ], whys: [
      'Say el, e, phant. Each beat has one vowel sound.',
      'Say hos, pi, tal. Each beat has one vowel sound.',
      'Say im, por, tant. Each beat has one vowel sound.',
      'Say yes, ter, day. Each beat has a vowel.',
      'Say ad, ven, ture. Each beat has one vowel sound.',
    ] },
    { id: 'count-three-four', ask: '', tip: 'Clap each beat. Don’t miss the quiet ones.', lines: [
      'How many beats are in “caterpillar”?|4|3|5',
      'How many beats are in “computer”?|3|2|4',
      'How many beats are in “television”?|4|3|5',
      'How many beats are in “remember”?|3|2|4',
      'How many beats are in “helicopter”?|4|3|5',
    ], whys: [
      'Cat, er, pil, lar makes four claps.',
      'Com, pu, ter makes three claps.',
      'Tel, e, vi, sion makes four claps.',
      'Re, mem, ber makes three claps.',
      'Hel, i, cop, ter makes four claps.',
    ] },
    { id: 'count-tricky', ask: '', tip: 'Say it the way you talk, then clap.', lines: [
      'How many beats are in “surprised”?|2|3|1',
      'How many beats are in “watermelon”?|4|3|5',
      'How many beats are in “understand”?|3|2|4',
      'How many beats are in “alligator”?|4|3|5',
      'How many beats are in “pocket”?|2|1|3',
    ], whys: [
      'Sur, prised makes two. The “ed” adds no extra beat.',
      'Wa, ter, mel, on makes four claps.',
      'Un, der, stand makes three claps.',
      'Al, li, ga, tor makes four claps.',
      'Pock, et makes two claps.',
    ] },
    { id: 'join', ask: '', quiet: true, tip: 'Say the beats closer and closer together.', lines: [
      'Join the beats: fan-tas-tic. What is the word?|fantastic|fanatic|elastic',
      'Join the beats: mar-ma-lade. What is the word?|marmalade|marinade|lemonade',
      'Join the beats: cal-en-dar. What is the word?|calendar|colander|cylinder',
      'Join the beats: de-li-cious. What is the word?|delicious|deciding|delighted',
      'Join the beats: in-for-ma-tion. What is the word?|information|invitation|formation',
    ], whys: [
      'Fan, tas, tic. Fanatic has na, and elastic starts with e.',
      'Mar, ma, lade. Marinade has ri, and lemonade starts with lem.',
      'Cal, en, dar. Colander starts with col instead.',
      'De, li, cious. Deciding has ci, and delighted ends with ted.',
      'In, for, ma, tion. Invitation and formation have other beats.',
    ] },
    { id: 'quiet-vowel', ask: 'Which beat is the quiet one?', quiet: true, tip: 'Say the word. Which beat do you say softly and quickly?', lines: [
      'about|a|bout',
      'bucket|et|buck',
      'lemon|on|lem',
      'again|a|gain',
      'garden|den|gar',
    ], whys: [
      'The “a” in about is weak. The push is on bout.',
      'In bucket you push on buck, so et is soft.',
      'In lemon you push on lem, so on is soft.',
      'The “a” in again is weak. The push is on gain.',
      'In garden you push on gar, so den is soft.',
    ] },
    { id: 'parts', ask: '', quiet: true, tip: 'Find the base word first.', lines: [
      'Which one shows the parts of “helpfully”?|help + ful + ly|helpf + ul + ly|hel + pful + ly',
      'Which one shows the parts of “disagreed”?|dis + agree + d|disa + greed|di + sag + reed',
      'Which one shows the parts of “hopelessly”?|hope + less + ly|hop + eless + ly|hope + les + sly',
      'Which one shows the parts of “unfriendly”?|un + friend + ly|unf + riend + ly|un + fri + endly',
      'Which one shows the parts of “replaying”?|re + play + ing|rep + lay + ing|re + pla + ying',
    ], whys: [
      'Help is the base word. Then come the endings “ful” and “ly”.',
      'Agree is the base, with “dis” in front and “d” on the end.',
      'Hope is the base, then the endings “less” and “ly”.',
      'Friend is the base, with “un” in front and “ly” after.',
      'Play is the base, with “re” in front and “ing” after.',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'Read each word right to the end.', lines: [
      'Which word is a list of days and months?|calendar|colander|caterpillar',
      'Which word means very important or needed?|necessary|nervously|neighbourly',
      'Which word is a person who studies space?|astronomer|acrobat|electrician',
      'Which word is a place with lots of old objects?|museum|musical|magazine',
      'Which word means not the same?|different|difficult|dinosaur',
    ], whys: [
      'A calendar shows the days and months of a year.',
      'Something necessary is something you must have.',
      'An astronomer studies stars and planets.',
      'A museum keeps old and interesting things for people to see.',
      'Different things are not alike.',
    ], clues: [
      'You check this on the wall to find the date of your birthday.',
      'Water is this for life, because we cannot live without it.',
      'The word part “astro” means star.',
      'We saw ancient tools and bones when we visited this building.',
      'Cats and dogs are not the same, so they are this.',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read every beat before you pick.', lines: [
      'The __ flew over the farm.|helicopter|harmonica|historical',
      'We sent out a party __.|invitation|imagination|information',
      'My __ food is pizza.|favourite|favourable|forgotten',
      'The __ grew into a moth.|caterpillar|cauliflower|calculator',
      'We need a new light bulb and an __.|electrician|elevation|elephant',
    ], whys: [
      'A helicopter can fly. A harmonica is played with your mouth.',
      'An invitation asks people to come to a party.',
      'Your favourite is the one you like best.',
      'A caterpillar turns into a moth or butterfly.',
      'An electrician does work with lights and power.',
    ] },
  ],
};
