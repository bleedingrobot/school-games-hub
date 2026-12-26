import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P3: Words with many beats */
export const MANY_BEATS: BankSkill = {
  id: 'many-beats',
  help: { title: 'Break it into beats', steps: ['Every beat has a vowel sound.', 'Some beats are quiet, such as the a at the start of “about”.', 'Say each beat, then join them up.'] },
  types: [
    { id: 'split-three', ask: '', quiet: true, tip: 'Say it slowly and clap.', lines: [
      'Which one shows the beats in “elephant”?|el-e-phant|ele-ph-ant|elep-h-ant',
      'Which one shows the beats in “hospital”?|hos-pi-tal|h-ospit-al|hospi-t-al',
      'Which one shows the beats in “important”?|im-por-tant|impo-rt-ant|i-mpor-tant',
      'Which one shows the beats in “yesterday”?|yes-ter-day|yes-terd-ay|ye-sterd-ay',
      'Which one shows the beats in “adventure”?|ad-ven-ture|adve-nt-ure|a-dvent-ure',
    ] },
    { id: 'count-three-four', ask: '', tip: 'Clap each beat. Don’t miss the quiet ones.', lines: [
      'How many beats are in “caterpillar”?|4|3|5',
      'How many beats are in “computer”?|3|2|4',
      'How many beats are in “television”?|4|3|5',
      'How many beats are in “remember”?|3|2|4',
      'How many beats are in “helicopter”?|4|3|5',
    ] },
    { id: 'count-tricky', ask: '', tip: 'Say it the way you talk, then clap.', lines: [
      'How many beats are in “surprised”?|2|3|1',
      'How many beats are in “watermelon”?|4|3|5',
      'How many beats are in “understand”?|3|2|4',
      'How many beats are in “alligator”?|4|3|5',
      'How many beats are in “pocket”?|2|1|3',
    ] },
    { id: 'join', ask: '', quiet: true, tip: 'Say the beats closer and closer together.', lines: [
      'Join the beats: fan-tas-tic. What is the word?|fantastic|fanatic|elastic',
      'Join the beats: mar-ma-lade. What is the word?|marmalade|marinade|lemonade',
      'Join the beats: cal-en-dar. What is the word?|calendar|colander|cylinder',
      'Join the beats: de-li-cious. What is the word?|delicious|deciding|delighted',
      'Join the beats: in-for-ma-tion. What is the word?|information|invitation|formation',
    ] },
    { id: 'quiet-vowel', ask: 'Which beat is the quiet one?', quiet: true, tip: 'Say the word. Which beat do you say softly and quickly?', lines: [
      'about|a|bout',
      'bucket|et|buck',
      'lemon|on|lem',
      'again|a|gain',
      'garden|den|gar',
    ] },
    { id: 'parts', ask: '', quiet: true, tip: 'Find the base word first.', lines: [
      'Which one shows the parts of “helpfully”?|help + ful + ly|helpf + ul + ly|hel + pful + ly',
      'Which one shows the parts of “disagreed”?|dis + agree + d|disa + greed|di + sag + reed',
      'Which one shows the parts of “hopelessly”?|hope + less + ly|hop + eless + ly|hope + les + sly',
      'Which one shows the parts of “unfriendly”?|un + friend + ly|unf + riend + ly|un + fri + endly',
      'Which one shows the parts of “replaying”?|re + play + ing|rep + lay + ing|re + pla + ying',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'Read each word right to the end.', lines: [
      'Which word is a list of days and months?|calendar|colander|caterpillar',
      'Which word means very important or needed?|necessary|nervously|neighbourly',
      'Which word is a person who studies space?|astronomer|acrobat|electrician',
      'Which word is a place with lots of old objects?|museum|musical|magazine',
      'Which word means not the same?|different|difficult|dinosaur',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read every beat before you pick.', lines: [
      'The __ flew over the farm.|helicopter|harmonica|historical',
      'We sent out a party __.|invitation|imagination|information',
      'My __ food is pizza.|favourite|favourable|forgotten',
      'The __ grew into a moth.|caterpillar|cauliflower|calculator',
      'We need a new light bulb and an __.|electrician|elevation|elephant',
    ] },
  ],
};
