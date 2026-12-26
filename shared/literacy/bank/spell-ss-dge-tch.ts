import type { BankSkill } from './bank';

/** NZC English 2026 p. 54: Spell ff, ss, dge and tch */
export const SPELL_SS_DGE_TCH: BankSkill = {
  id: 'spell-ss-dge-tch',
  help: { title: 'After one short vowel', steps: ['Listen for a quick vowel, like “a” in cat.', 'Then “f” and “s” are often “ff” and “ss”.', 'The “j” sound is often “dge”. “ch” is often “tch”.'] },
  types: [
    { id: 'dge', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for the “j” sound. Is the vowel before it quick?', lines: [
      'The ball went over the he__.|dge|ge|j',
      'We walked over the bri__.|dge|dj|ge',
      'The police officer wore a ba__.|dge|ge|j',
      'A he__hog curled into a ball.|dge|dj|ge',
      'Can I have a slice of fu__?|dge|ge|dj',
    ], whys: [
      'Hedge has a quick “e” just before the “j” sound.',
      'Bridge has a quick “i” just before the “j” sound.',
      'Badge has a quick “a” just before the “j” sound.',
      'In hedgehog, a quick “e” comes before the “j” sound.',
      'Fudge has a quick “u” just before the “j” sound.',
    ], also: { title: 'Same family', steps: ['Lodge, dodge and nudge share an ending.', 'Each has a quick vowel first.'] } },
    { id: 'tch', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The vowel before the gap is quick. How is “ch” spelled?', lines: [
      'Can you ca__ the ball?|tch|sh|ck',
      'Strike a ma__ to light the candle.|tch|ch|sh',
      'The chicks ha__ from their eggs.|tch|ch|tsh',
      'Mum wears a wa__ on her wrist.|tch|ch|sh',
      'We sat in the ki__en.|tch|ch|sh',
    ], why: 'After a quick vowel, “ch” is often “tch”.', also: { title: 'Same family', steps: ['Say patch, pitch and witch.', 'Picture how they end. The gap may end the same way.'] } },
    { id: 'ff', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Hear “f” after a quick vowel? Think how it’s often spelled.', lines: [
      'Dad drank his co__ee slowly.|ff|f|ph',
      'The wolf gave a big hu__.|ff|f|ph',
      'Keep away from the edge of the cli__.|ff|f|ph',
      'My kite flew o__ in the wind.|ff|f|ph',
      'The baby likes soft, flu__y toys.|ff|f|ph',
    ], why: 'After a quick vowel, “f” is often doubled.', also: { title: 'Same family', steps: ['Say sniff, cuff and stiff.', 'Picture how they end. The gap may end the same way.'] } },
    { id: 'ss', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Listen for a hissing sound straight after a short vowel.', lines: [
      'Hana wore a red dre__.|ss|s|se',
      'Give Nana a ki__ goodnight.|ss|s|ce',
      'The cat gave an angry hi__.|ss|s|ce',
      'I mi__ my old friend.|ss|s|ce',
      'Please do not make a me__.|ss|s|se',
    ], why: 'After a quick vowel, the hiss is often “ss”.', also: { title: 'Same family', steps: ['Boss, fuss and mess end the same way.', 'Say them and listen to the quick vowel.'] } },
    { id: 'fits', ask: 'Which word fits?', tip: 'Read each word. Which one makes sense in the gap?', lines: [
      'The bird sat on the window __.|ledge|leg|less',
      'Dad will __ the hole with sand.|fill|fall|feel',
      'We lit the fire with a __.|match|mash|math',
      'Do not __ the wet paint.|touch|torch|teach',
      'The frog sat on the __ of the pond.|edge|egg|age',
    ], whys: [
      'A window has a ledge. A leg is for walking.',
      'You fill a hole with sand. To fall is to drop.',
      'A match makes a flame. Mash is squashed food.',
      'To touch is to feel. A torch gives light.',
      'The edge is the side of a pond. Age is how old.',
    ], also: { title: 'Vowel first', steps: ['Say the vowel in each word.', 'Then check which ending you hear.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Say the thing. Find the word with those sounds.', lines: [
      'You pin it on. It can show your name.|badge|bag|beach',
      'You do this to an itch.|scratch|scrape|search',
      'It joins one side of a river to the other.|bridge|brick|bench',
      'A horse likes to eat it in a field.|grass|gas|glass',
      'It is a room where you cook.|kitchen|kitten|chicken',
    ], whys: [
      'A badge is pinned on. A bag holds things.',
      'You scratch an itch. To scrape is to rub hard.',
      'A bridge goes over a river. A bench is a seat.',
      'Horses eat grass. Glass is what windows are.',
      'You cook in a kitchen. A kitten is a baby cat.',
    ], also: { title: 'Ending families', steps: ['Dodge and lodge end alike.', 'Snatch and latch end like patch.'] } },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “fetch”?|stretch|fresh|fence',
      'Which word rhymes with “fridge”?|ridge|rich|ring',
      'Which word rhymes with “stuff”?|puff|stuck|push',
      'Which word rhymes with “less”?|dress|nest|let',
      'Which word rhymes with “hutch”?|much|hush|hut',
    ], whys: [
      'Fetch and stretch both end with “etch”.',
      'Fridge and ridge both end with “idge”.',
      'Stuff and puff both end with “uff”.',
      'Less and dress both end with “ess”.',
      'Hutch and much end with the same sound.',
    ], also: { title: 'Change the start', steps: ['Say the word without its first sound.', 'The rhyme must have that same ending.'] } },
    { id: 'short-long', ask: 'Which letters finish the word?', sound: true, door: true, tip: 'A long vowel usually doesn’t take “dge” or “tch”.', lines: [
      'The mice live in a ca__.|ge|dge|tch',
      'I turned the pa__ of my book.|ge|dge|tch',
      'The bea__ was full of shells.|ch|tch|dge',
      'Our coa__ blew a whistle.|ch|tch|dge',
      'A hu__ whale swam by.|ge|dge|tch',
    ], whys: [
      'Cage has a long “a”, so it needs no “d”.',
      'Page has a long “a”, so it needs no “d”.',
      'Beach has two vowels for long “e”, so no “t”.',
      'Coach has two vowels for long “o”, so no “t”.',
      'Huge has a long “u”, so it needs no “d”.',
    ], also: { title: 'Short and long pairs', steps: ['Compare badge with stage.', 'Compare catch with peach. Listen to the vowels.'] } },
  ],
};
