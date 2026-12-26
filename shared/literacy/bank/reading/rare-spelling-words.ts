import type { BankSkill } from '../bank';

/** RS.Y3.WRD.DEC.P1: Words with less common spellings */
export const RARE_SPELLING_WORDS: BankSkill = {
  id: 'rare-spelling-words',
  help: { title: 'Some spellings are rare', steps: ['Look for a team of letters, such as eigh, kn, wr, ph or dge.', 'Try its sound, and check that it makes sense.'] },
  types: [
    { id: 'rhyme', ask: '', quiet: true, tip: 'Say each word. Listen, and don’t trust the look.', lines: [
      'Which word rhymes with “play”?|weigh|key|high',
      'Which word rhymes with “red”?|bread|bead|raid',
      'Which word rhymes with “off”?|cough|though|bough',
      'Which word rhymes with “green”?|scene|when|sign',
      'Which word rhymes with “time”?|climb|limb|team',
    ] },
    { id: 'silent', ask: 'Which word fits?', quiet: true, tip: 'A letter at the start or end may be silent.', lines: [
      'Dad cut the bread with a __.|knife|kite|knit',
      'I hurt my __ when I fell on my hand.|wrist|wrest|worst',
      'The __ bleated for its mum.|lamb|lame|limb',
      'She tied a __ in the rope.|knot|not|note',
      'I will __ you a letter.|write|white|rite',
    ] },
    { id: 'eigh-ey', ask: 'Which word fits?', quiet: true, tip: 'eigh, ey and ei can say the long a sound.', lines: [
      'There are __ legs on a spider.|eight|height|night',
      'Santa rides in a __.|sleigh|slay|sly',
      'How much do you __?|weigh|way|high',
      'Did __ see the rainbow?|they|then|the',
      'Our __ lives next door.|neighbour|nature|number',
    ] },
    { id: 'ph-gh', ask: 'Which word fits?', quiet: true, tip: 'ph and gh can both say f.', lines: [
      'I took a __ of the sunset.|photo|pilot|potato',
      'That joke made me __.|laugh|lag|light',
      'The sea was too __ for the boat.|rough|row|though',
      'The __ blew water with its trunk.|elephant|element|elegant',
      'I had a cold and a bad __.|cough|cuff|couch',
    ] },
    { id: 'dge-tch', ask: 'Which word fits?', quiet: true, tip: 'dge says j, and tch says ch.', lines: [
      'We walked over the __.|bridge|bride|brick',
      'Put the milk in the __.|fridge|fringe|fright',
      'I will __ the ball.|catch|cash|cage',
      'My __ tells the time.|watch|wash|which',
      'There is a __ on my jeans where the hole was.|patch|path|page',
    ] },
    { id: 'scene', ask: '', quiet: true, tip: 'sc can say s. Read the whole word.', lines: [
      'Which word means a smell?|scent|scant|sent',
      'Which word is a tool for cutting paper?|scissors|sisters|scoops',
      'Which word is part of a play?|scene|screen|seen',
      'Which school subject has tests with magnets?|science|silence|scarves',
      'Which word is part of the body that you flex?|muscle|mussel|mumble',
    ] },
    { id: 'ch-k', ask: '', quiet: true, tip: 'ch can say k in some words.', lines: [
      'Which word is a pain that lasts?|ache|each|arch',
      'Which word is a group of singers?|choir|chair|chore',
      'Which word is a sound that bounces back?|echo|each|itch',
      'Which word keeps a boat in one place?|anchor|answer|archer',
      'Which word is a place to learn?|school|scowl|stool',
    ] },
    { id: 'our-ough', ask: 'Which word fits?', quiet: true, tip: 'Think of a word that makes sense, then check the letters.', lines: [
      'I __ about it all night.|thought|though|through',
      'Dad __ us an ice cream.|bought|bout|boat',
      'We drove __ a tunnel.|through|though|tough',
      'The leaves on the __ were brown.|bough|bought|bout',
      'I have had __ to eat, thanks.|enough|engine|ending',
    ] },
  ],
};
