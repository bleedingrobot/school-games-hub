import type { BankSkill } from '../bank';

/** RS.Y3.WRD.PHO.P1: Less common spellings */
export const RARE_SPELLINGS: BankSkill = {
  id: 'rare-spellings',
  help: { title: 'Some letters team up to make a surprising sound', steps: ['Say each word quietly to yourself.', 'Listen for the sound, and don’t trust the look.'] },
  types: [
    { id: 'sc', ask: '', quiet: true, tip: 'Look at the letter after “sc”. Before “e” or “i”, you often hear just “s”.', lines: [
      'In which word does sc sound like s?|scissors|scooter|scarf',
      'In which word does sc sound like s in sun?|scene|scone|scab',
      'Which word starts with an s sound and no k sound?|scent|scout|scale',
      'In which word does sc make one sound?|science|scrape|score',
      'In which word can you hear the c as k?|scare|scene|scissors',
    ], whys: [
      '“i” follows “sc” in scissors, so it sounds like the start of sun.',
      '“e” follows “sc” in scene, so the “c” is silent. Scab has a “k” sound.',
      'The “c” in scent is silent. Scout and scale have a “k” sound.',
      '“i” follows “sc” in science, so the two letters make one sound.',
      '“a” follows “sc” in scare, so you hear the “c” as “k”.',
    ], also: { title: 'Words that belong together', steps: ['Ascend, descend and scythe have a quiet “c”.', 'Scoop, scarf and scout keep the “k” sound.'] } },
    { id: 'eigh', ask: '', quiet: true, tip: '“eigh” often says long “a”, but not always. Try “ay” and “eye”, and keep the real word.', lines: [
      'Which word has the long a sound, as in day?|eight|height|high',
      'In which word does eigh sound like ay?|sleigh|height|heat',
      'Which word has the same vowel sound as “late”?|weigh|weed|white',
      'Which word has a different vowel sound from the others?|height|weight|eight',
      'Which word rhymes with “eight”?|late|light|let',
    ], whys: [
      'Eight rhymes with gate. Height and high have the sound in eye.',
      'Sleigh rhymes with day. Height rhymes with kite, and heat has long “e”.',
      '“eigh” in weigh sounds just like the “a” in late.',
      'Height rhymes with kite, but weight and eight rhyme with gate.',
      'Eight and late end with the same sounds, though they look different.',
    ], also: { title: 'Words that belong together', steps: ['Neighbour, freight and weight use “eigh” for long “a”.'] } },
    { id: 'silent-start', ask: '', quiet: true, tip: '“k” and “g” are usually silent before “n”. “w” is silent before “r”.', lines: [
      'In which word is the k silent?|knee|kite|king',
      'In which word is the w silent?|wrist|wing|wet',
      'In which word is the g silent?|gnome|game|glue',
      'Which word starts with an n sound?|knock|kick|kettle',
      'Which word starts with an r sound?|wrap|wax|wasp',
    ], whys: [
      '“kn” at the start says just “n”, so the “k” in knee is silent.',
      '“w” is silent before “r” in wrist. You hear it in wing and wet.',
      '“g” is silent before “n”, so gnome starts with an “n” sound.',
      '“kn” says “n” in knock. Kick and kettle start with a “k” sound.',
      '“wr” says “r” in wrap. Wax and wasp start with a “w” sound.',
    ], also: { title: 'Words that belong together', steps: ['Knife, knit and know share a silent “k”.', 'Write, wrong and wreck share a silent “w”.'] } },
    { id: 'silent-end', ask: '', quiet: true, tip: 'Check for “mb”, “mn” or “st”. One letter in the pair may be silent.', lines: [
      'In which word is the b silent?|lamb|crab|web',
      'Which word ends with an m sound?|thumb|cub|rub',
      'In which word is the n silent?|autumn|button|kitten',
      'In which word is the t silent?|castle|carton|cactus',
      'Which word ends with an m sound, but is written with b last?|comb|club|grab',
    ], whys: [
      '“mb” at the end of lamb says just “m”. In crab and web you hear “b”.',
      'The “b” after “m” is silent, so thumb ends with an “m” sound.',
      'At the end of autumn, “mn” sounds like just “m”.',
      'In castle, the “t” after “s” makes no sound.',
      'Comb ends in “mb” with a silent “b”. In club and grab you hear it.',
    ], also: { title: 'Words that belong together', steps: ['Climb, limb and crumb end with a silent “b”.', 'Listen, whistle and fasten hide a silent “t”.'] } },
    { id: 'gh-ph', ask: '', quiet: true, tip: 'In “igh”, “gh” is silent. After “au” or “ou”, try “f”. “ph” usually says “f”.', lines: [
      'In which word does gh sound like f?|laugh|light|ghost',
      'In which word does gh make no sound?|night|rough|cough',
      'In which word does ph sound like f?|phone|uphill|hop',
      'Which word ends with an f sound?|tough|dough|though',
      'Which word starts with an f sound?|photo|pilot|pillow',
    ], whys: [
      'Laugh ends like half. Light has a silent “gh”, and ghost starts like go.',
      '“igh” in night has a silent “gh”. Rough and cough end with “f”.',
      '“ph” in phone says “f”. In uphill, “p” and “h” belong to different words.',
      'Tough ends like stuff. Dough and though end with the sound in go.',
      'Photo starts with “ph”, which says “f”. Pilot and pillow start with “p”.',
    ], also: { title: 'Words that belong together', steps: ['Rough, cough and enough end with an “f” sound.', 'Dolphin, graph and alphabet use “ph” for “f”.', 'Sight, high and bright have a silent “gh”.'] } },
    { id: 'ch', ask: '', quiet: true, tip: 'Try “ch” three ways: as in chip, as “k” and as “sh”. Keep the real word.', lines: [
      'In which word does ch sound like k?|school|chair|cheese',
      'In which word does ch sound like sh?|chef|chop|echo',
      'In which word does ch sound like k in kite?|chemist|chicken|chimney',
      'In which word does ch sound like ch in chip?|cherry|choir|anchor',
      'Which word starts with a sh sound?|chef|chess|choir',
    ], whys: [
      'In school, “ch” says “k”. Chair and cheese start like chip.',
      'Chef starts like shop. Chop starts like chip, and echo has a “k” sound.',
      'Chemist starts like kite. Chicken and chimney start like chip.',
      'Cherry starts like chip. In choir and anchor, “ch” says “k”.',
      'Chef starts like shop. Chess starts like chip, and choir like queen.',
    ], also: { title: 'Words that belong together', steps: ['Christmas, ache and stomach use “ch” for a “k” sound.', 'Machine, parachute and brochure use “ch” as in shop.'] } },
    { id: 'soft-c-g', ask: '', quiet: true, tip: 'Before “e”, “i” or “y”, “c” often says “s” and “g” often says “j”.', lines: [
      'In which word does c sound like s?|city|cat|cup',
      'In which word does g sound like j?|giant|goat|gate',
      'In which word does c sound like s in sand?|circle|carpet|cousin',
      'In which word does g sound like g in goat?|garden|gem|giraffe',
      'In which word can you hear c as k and also c as s?|circus|cactus|princess',
    ], whys: [
      '“i” comes after “c” in city, so the “c” sounds like “s”.',
      '“i” follows “g” in giant, so the “g” says “j”.',
      'The first “c” in circle comes before “i”, so it sounds like “s”.',
      '“a” follows “g” in garden, so it sounds like the “g” in goat.',
      'Circus has “ci” with an “s” sound, then “cu” with a “k” sound.',
    ], also: { title: 'Words that belong together', steps: ['Cell, cycle and pencil have a “c” that says “s”.', 'Gym, magic and page have a “g” that says “j”.'] } },
    { id: 'odd-vowels', ask: '', quiet: true, tip: 'The same letters can say different sounds. Try the sound in each word.', lines: [
      'In which word does ea sound like e in bed?|bread|beach|beak',
      'In which word does ea sound like ay?|steak|steam|speak',
      'In which word does ou sound like u in up?|young|cloud|shout',
      'In which word does ie sound like ee?|chief|pie|tie',
      'In which word does ui sound like i in pin?|build|fruit|suit',
    ], whys: [
      'Bread rhymes with bed. Beach and beak have the long “e” sound.',
      'Steak rhymes with make. Steam and speak have the long “e” sound.',
      'Young rhymes with sung. Cloud and shout have the sound in cow.',
      'Chief rhymes with leaf. Pie and tie have the sound in eye.',
      'Build rhymes with filled. Fruit and suit have the sound in boot.',
    ], also: { title: 'Words that belong together', steps: ['Head and spread use “ea” like bed. Great and break use it like day.', 'Piece and thief use “ie” for long “e”.', 'Touch, country and double use “ou” like cup.'] } },
  ],
};
