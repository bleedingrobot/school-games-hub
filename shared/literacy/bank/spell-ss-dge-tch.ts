import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell ff, ss, dge and tch */
export const SPELL_SS_DGE_TCH: BankSkill = {
  id: 'spell-ss-dge-tch',
  help: { title: 'After one short vowel', steps: ['Listen for a short vowel right before the last sound.', 'Then f and s are often ff and ss.', 'The j sound is often dge, and ch is often tch.'] },
  types: [
    { id: 'dge', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The sound at the end is j, straight after a short vowel.', lines: [
      'The ball went over the he__.|dge|ge|j',
      'We walked over the bri__.|dge|dj|ge',
      'The police officer wore a ba__.|dge|ge|j',
      'A he__hog curled into a ball.|dge|dj|ge',
      'Can I have a slice of fu__?|dge|ge|dj',
    ] },
    { id: 'tch', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The vowel before the gap is short. How is the last sound often spelled then?', lines: [
      'Can you ca__ the ball?|tch|sh|ck',
      'Strike a ma__ to light the candle.|tch|ch|sh',
      'The chicks ha__ from their eggs.|tch|ch|tsh',
      'Mum wears a wa__ on her wrist.|tch|ch|sh',
      'We sat in the ki__en.|tch|ch|sh',
    ] },
    { id: 'ff', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The word is short and the vowel is short. How many letters make that sound?', lines: [
      'Dad drank his co__ee slowly.|ff|f|ph',
      'The wolf gave a big hu__.|ff|f|ph',
      'Keep away from the edge of the cli__.|ff|f|ph',
      'My kite flew o__ in the wind.|ff|f|ph',
      'The baby likes soft, flu__y toys.|ff|f|ph',
    ] },
    { id: 'ss', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for a hissing sound straight after a short vowel.', lines: [
      'Hana wore a red dre__.|ss|s|se',
      'Give Nana a ki__ goodnight.|ss|s|ce',
      'The cat gave an angry hi__.|ss|s|ce',
      'I mi__ my old friend.|ss|s|ce',
      'Please do not make a me__.|ss|s|se',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Check the vowel sound in each word, then the ending.', lines: [
      'The farmer keeps pigs in a __ pen.|muddy|much|match',
      'Dad will __ the hole with sand.|fill|fall|feel',
      'We lit the fire with a __.|match|mash|math',
      'Do not __ the wet paint.|touch|torch|teach',
      'The frog sat on the __ of the pond.|edge|egg|age',
    ] },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the word you are thinking of. Is the vowel short or long?', lines: [
      'You pin it on. It can show your name.|badge|bag|beach',
      'You do this to an itch.|scratch|scrape|search',
      'It joins one side of a river to the other.|bridge|brick|bench',
      'A horse likes to eat it in a field.|grass|gas|glass',
      'It is a room where you cook.|kitchen|kitten|chicken',
    ] },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “fetch”?|stretch|fresh|fence',
      'Which word rhymes with “fridge”?|ridge|rich|ring',
      'Which word rhymes with “stuff”?|puff|stuck|push',
      'Which word rhymes with “less”?|dress|nest|let',
      'Which word rhymes with “hutch”?|much|hush|hut',
    ] },
    { id: 'short-long', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'Is the vowel before the gap short or long?', lines: [
      'The mice live in a ca__.|ge|dge|tch',
      'I turned the pa__ of my book.|ge|dge|tch',
      'The bea__ was full of shells.|ch|tch|dge',
      'Our coa__ blew a whistle.|ch|tch|dge',
      'A hu__ whale swam by.|ge|dge|tch',
    ] },
  ],
};
