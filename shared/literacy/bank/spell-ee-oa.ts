import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Spell ee, ea, oa and ow */
export const SPELL_EE_OA: BankSkill = {
  id: 'spell-ee-oa',
  help: { title: 'Two letters for one long sound', steps: ['Long “e” is often “ee” or “ea”.', 'Long “o” is often “oa” in the middle.', 'Long “o” is often “ow” at the end.'] },
  types: [
    { id: 'oa', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long “o” sound is in the middle. Think of goat.', lines: [
      'The b__t bobbed on the sea.|oa|ow|o',
      'The frog and the t__d sat still.|oa|ow|o',
      'Put on your warm c__t.|oa|ow|o',
      'The car drove along the r__d.|oa|ow|o',
      'Wash your hands with s__p.|oa|ow|o',
    ], why: 'In the middle, long “o” is often “oa”.', also: { title: 'Same family', steps: ['Load, loaf and foam are in one family.', 'Two vowels work as a team in each.'] } },
    { id: 'ea', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Here long “e” uses two different letters. Think of meat.', lines: [
      'We swam at the b__ch.|ea|ee|e',
      'I like a cup of t__.|ea|e|ey',
      'Please do not scr__m.|ea|ee|e',
      'Mum gave me a p__ch to eat.|ea|e|ie',
      'We had ice cr__m for a treat.|ea|e|ie',
    ], why: 'These words spell long “e” with “e” and “a” together.', also: { title: 'Same family', steps: ['Leaf, meat and clean share a spelling.', 'So do seat, dream and each.'] } },
    { id: 'ee', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Long “e” here is one letter twice. Think of tree.', lines: [
      'The b__ buzzed by the flowers.|ee|e|ey',
      'Look at your f__t.|ee|ie|e',
      'A big gr__n frog jumped.|ee|ea|e',
      'The baby is as__p.|lee|le|ley',
      'We planted a s__d in a pot.|ee|ea|e',
    ], why: 'These words spell long “e” with a double “e”.', also: { title: 'Same family', steps: ['Need, keep and sheet share a spelling.', 'So do three, sweet and sleep.'] } },
    { id: 'ow', ask: 'Which letters are missing?', sound: true, door: true, tip: 'The long “o” is at or near the end. Think of snow.', lines: [
      'The wind will bl__ hard.|ow|oa|o',
      'The farmer has a red and yell__ truck.|ow|oa|o',
      'Plants gr__ in the sun.|ow|oa|o',
      'Look out the wind__.|ow|oa|o',
      'We rowed the boat very sl__ly.|ow|oa|o',
    ], why: 'Long “o” at or near the end is often “ow”.', also: { title: 'Same family', steps: ['Low, show and throw share a spelling.', 'So do crow, row and bowl.'] } },
    { id: 'fits', ask: 'Which word fits?', sound: true, tip: 'Think where you have seen each spelling. What was there?', lines: [
      'I can __ a ship far away.|see|sea|she',
      'We will __ fish for tea.|eat|at|oat',
      'There are seven days in a __.|week|weak|wick',
      'We ride our bikes on the __.|road|rode|rod',
      'We went for a swim in the __.|sea|see|she',
    ], whys: [
      'You see with your eyes. The sea is salty water.',
      'You eat food. An oat is a grain.',
      'A week is seven days. Weak means not strong.',
      'A road is a street. “rode” means did ride.',
      'The sea is where you swim. To see is to look.',
    ], clues: [
      'Your two eyes are a pair, like the double “e”.',
      'Doing this with food uses “ea”, like meat.',
      'The seven days word has a double “e”, like sleep.',
      'A street for cars uses “oa”, like boat.',
      'The salty water uses “ea”, like beach.',
    ], also: { title: 'Word pairs', steps: ['Meet means greet. Meat is food.', 'Same sound, so picture what each one means.'] } },
    { id: 'same-sound', ask: '', quiet: true, tip: 'Say each word. Listen for the long sound in the middle or at the end.', lines: [
      'Which word has the same long sound as “boat”?|snow|shop|foot',
      'Which word has the same long sound as “tree”?|leaf|left|tray',
      'Which word has the same long sound as “slow”?|goat|got|out',
      'Which word has the same long sound as “bean”?|sheep|shed|chain',
      'Which word has the same long sound as “toast”?|grow|frog|boot',
    ], whys: [
      'Boat and snow both have a long “o” sound.',
      'Tree and leaf both have a long “e” sound.',
      'Slow and goat both have a long “o” sound.',
      'Bean and sheep both have a long “e” sound.',
      'Toast and grow both have a long “o” sound.',
    ], also: { title: 'Different letters', steps: ['One sound can have two spellings.', 'Trust your ears more than your eyes.'] } },
    { id: 'riddle', ask: 'Which word is it?', tip: 'Think of the long sound, then the letters that make it.', lines: [
      'It is white and cold and falls from the sky.|snow|snail|sew',
      'It is a farm animal with a woolly coat.|sheep|ship|shop',
      'It grows on a tree and is green.|leaf|loaf|life',
      'You wash with it and it makes bubbles.|soap|soup|sap',
      'You can slice this to make toast.|loaf|leaf|load',
    ], whys: [
      'Snow is white and cold. A snail has a shell.',
      'A sheep has a woolly coat. A ship floats.',
      'A leaf grows on a tree. A loaf is bread.',
      'Soap makes bubbles. Soup is food.',
      'You slice a loaf of bread. A load is carried.',
    ], also: { title: 'Spelling teams', steps: ['Peel, seal, coal and bowl have vowel teams.', 'Check which team each choice uses.'] } },
    { id: 'rhyme', ask: '', tip: 'Say both words. The ends should sound just the same.', lines: [
      'Which word rhymes with “meat”?|seat|set|sit',
      'Which word rhymes with “goat”?|float|flat|got',
      'Which word rhymes with “seed”?|need|nod|side',
      'Which word rhymes with “crow”?|throw|cow|crew',
      'Which word rhymes with “road”?|toad|rod|rude',
    ], whys: [
      'Meat and seat both end with “eat”.',
      'Goat and float both end with “oat”.',
      'Seed and need both end with “eed”.',
      'Crow and throw both end with long “o”.',
      'Road and toad both end with “oad”.',
    ], also: { title: 'Change the start', steps: ['Say the word without its first sound.', 'The rhyme keeps that same ending.'] } },
  ],
};
