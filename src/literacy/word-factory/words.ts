/**
 * Word Factory's orders: a word made from parts, what it means, and a sentence with a gap for the boss fights. The machine
 * joins the parts by one of four rules (`Join`). All made up for this game.
 */
export type Join = 'plain' | 'drop-e' | 'double' | 'y-to-i';
export interface FactoryWord {
  word: string;
  prefix: string;
  base: string;
  suffix: string;
  join: Join;
  meaning: string;
  gap: [before: string, after: string];
}
export interface Wing {
  name: string;
  /** What this part of the factory teaches, said once at the start. */
  lesson: string;
  prefixes: string[];
  suffixes: string[];
  words: FactoryWord[];
}

/** What each part does to a word. */
export const PART_MEANS: Record<string, string> = {
  un: 'not, or the opposite', re: 'again', mis: 'wrongly', dis: 'not, or the opposite', pre: 'before',
  er: 'a person or thing that does it, or more', ing: 'happening now', ed: 'already happened', est: 'the most', y: 'full of it, or like it',
  ful: 'full of', less: 'without', ness: 'being like that', ly: 'in that way', able: 'can be done', ment: 'the act or result of it',
};

export function joined(base: string, suffix: string, join: Join): string {
  if (join === 'drop-e') return base.slice(0, -1) + suffix;
  if (join === 'double') return base + base.slice(-1) + suffix;
  if (join === 'y-to-i') return `${base.slice(0, -1)}i${suffix}`;
  return base + suffix;
}

/** "un+break+able/double | meaning | sentence with ___" */
function read(line: string): FactoryWord {
  const [parts, meaning, sentence] = line.split(' | ');
  const [sum, join = 'plain'] = parts.split('/') as [string, Join?];
  const [prefix, base, suffix] = sum.split('+');
  const [before, after] = sentence.split('___');
  return { word: prefix + joined(base, suffix, join), prefix, base, suffix, join, meaning, gap: [before.trim(), after.trim()] };
}

export const WINGS: Wing[] = [
  {
    name: 'Loading Dock',
    lesson: 'Parts at the front or the back of a word change what it means. Un can mean not. Re means again.',
    prefixes: ['un', 're'],
    suffixes: ['er', 'ing', 'ed'],
    words: [
      're+play+ | to play something again | That goal was so good, let’s ___ it in slow motion.',
      'un+lock+ | to open something with a key | The shed is shut tight. I need the key to ___ it.',
      'un+kind+ | not nice to others | Calling people names is ___.',
      '+teach+er | a person who helps you learn | Our ___ read us a story.',
      're+fill+ | to fill something up again | Please ___ the empty water jug.',
      'un+pack+ | to take things out of a bag | We had to ___ our bags to find the torch at the bottom.',
      '+paint+er | a person who paints | The ___ is up a ladder doing the roof.',
      'un+safe+ | dangerous | It is ___ to swim in a flooded river.',
      're+build+ | to put something back up after it fell down | The sandcastle fell, so we had to ___ it.',
      'un+fair+ | not right, because someone gets a worse deal | It’s ___ if only one team gets a break.',
      '+sing+er | a person who sings | The ___ held a very long note.',
      're+heat+ | to make food hot again | Dad will ___ the leftover pizza.',
      'un+tidy+ | messy | My room is so ___ that I lost my shoes.',
      '+farm+er | a person who grows food or keeps animals | The ___ milked the cows before breakfast.',
      're+wind+ | to make a video go back to the start | Can you ___ the video to the start?',
      'un+well+ | sick | He stayed home because he felt ___.',
      '+jump+ing | pushing off the ground into the air, right now | The kids are ___ on the trampoline.',
      '+climb+ed | went up a tree or a hill, before now | Yesterday we ___ to the top of the hill.',
      'un+wrap+ | to take the paper off | I can’t wait to ___ my present.',
      're+use+ | to use something again | Don’t throw the jar away, we can ___ it.',
    ].map(read),
  },
  {
    name: 'Stamping Room',
    lesson: 'Sometimes a word has to change before you add a part. Drop the e, or double the last letter.',
    prefixes: [],
    suffixes: ['er', 'ing', 'ed', 'est', 'y'],
    words: [
      '+bake+er/drop-e | a person who makes bread and cakes | The ___ gets up at four to make the bread.',
      '+run+ing/double | moving fast on your feet, right now | The dog is ___ after the ball.',
      '+dance+er/drop-e | a person who dances | The ___ spun on one toe.',
      '+swim+er/double | a person who moves through water | The ___ dived into the pool.',
      '+big+est/double | bigger than all the others | A blue whale is the ___ animal in the world.',
      '+smile+ing/drop-e | making a happy face, right now | She is ___ because she won.',
      '+shine+y/drop-e | bright, like polished metal | He rubbed the old coin until it was ___.',
      '+sun+y/double | with lots of sun | It was a hot, ___ day at the beach.',
      '+write+er/drop-e | a person who makes up stories or books | The ___ is working on a new book.',
      '+hot+est/double | hotter than all the others | February was the ___ month of the year.',
      '+drive+er/drop-e | a person who drives | The bus ___ waved at us.',
      '+mud+y/double | covered in wet dirt | Take off your ___ boots at the door.',
      '+noise+y/drop-e | very loud | The ___ parrot woke us all up.',
      '+win+er/double | a person who comes first | The ___ of the race got a medal.',
      '+stop+ed/double | came to an end, before now | The rain ___ and we went outside.',
      '+ice+y/drop-e | slippery and freezing | Watch out, the path is ___ this morning.',
      '+chop+ed/double | cut into pieces, before now | Mum ___ the carrots for the soup.',
      '+brave+est/drop-e | braver than all the others | The ___ firefighter went in first.',
      '+jump+er | a person or animal that leaps into the air | A kangaroo is a very good ___.',
      '+paint+ed | put colour on, before now | We ___ the fence green last week.',
    ].map(read),
  },
  {
    name: 'Paint Shop',
    lesson: 'When a word ends in a consonant and y, change the y to i before you add most parts.',
    prefixes: ['un'],
    suffixes: ['ful', 'less', 'ness', 'ly', 'est'],
    words: [
      '+happy+ness/y-to-i | the feeling of being glad | Her face was full of ___.',
      '+care+less | not taking care | It was ___ to leave the gate open.',
      '+hope+ful | thinking something good will happen | We are ___ that the sun will come out.',
      '+pain+ful | hurting a lot | The bee sting was ___.',
      '+quick+ly | in a fast way | Run ___ or we will miss the bus!',
      '+fear+less | not scared of anything | The ___ knight walked up to the dragon.',
      '+easy+ly/y-to-i | with no trouble at all | She won the race ___.',
      '+kind+ness | being nice to others | Thank you for your ___ when I was sad.',
      '+funny+est/y-to-i | funnier than all the others | That is the ___ joke I have ever heard.',
      '+help+ful | giving lots of help | My ___ brother carried the bags.',
      '+beauty+ful/y-to-i | lovely to look at | The sunset was ___.',
      '+angry+ly/y-to-i | in a cross, grumpy way | “Go away!” he shouted ___.',
      '+dark+ness | when there is no light | The ___ of the cave made it hard to see.',
      '+harm+less | not able to hurt you | That spider looks scary, but it’s ___.',
      '+heavy+est/y-to-i | heavier than all the others | The ___ box had all the books in it.',
      '+end+less | going on and on | The car trip felt ___.',
      '+loud+ly | in a noisy way | The crowd cheered ___.',
      '+lazy+ness/y-to-i | the habit of not wanting to do any work | The room was a mess because of his ___.',
      '+cheer+ful | happy and bright | He whistled a ___ tune.',
      'un+happy+ly/y-to-i | in a sad way | “I lost my kite,” she said ___.',
    ].map(read),
  },
  {
    name: 'Rocket Lab',
    lesson: 'Mis means wrongly, dis means not, and pre means before. Able means it can be done.',
    prefixes: ['un', 're', 'mis', 'dis', 'pre'],
    suffixes: ['able', 'ment', 'ing', 'ful'],
    words: [
      'mis+spell+ | to write a word with the wrong letters | It is easy to ___ a tricky word.',
      'dis+agree+ | to think something different from someone | We ___ about which team is best.',
      'pre+heat+ | to make the oven hot before you cook | You need to ___ the oven before you bake the cake.',
      '+wash+able | can be cleaned with soap and water | These pens are ___, so your shirt will be fine.',
      '+enjoy+ment | the feeling of having fun | They clapped and laughed with ___.',
      'un+break+able | so strong that it can’t be smashed | I dropped the ___ cup and nothing happened.',
      'dis+appear+ | to go out of sight | The magician made the rabbit ___.',
      'mis+behave+ | to act in a naughty way | The puppies always ___ when we go out.',
      '+pay+ment | money you give for something | The shop takes ___ by card.',
      'dis+honest+ | not truthful or fair | It is ___ to tell a lie to win.',
      'un+stop+able/double | so strong that nothing can hold it back | Our team was ___ and won every game.',
      '+treat+ment | what a doctor or vet does to make you better | The sick seal needed ___ from the vet.',
      're+use+able/drop-e | can be used again, not thrown away | Take a ___ bag to the supermarket.',
      'dis+like+ | to not enjoy something | I ___ the smell of wet socks.',
      'mis+place+ | to put something in the wrong spot and lose it | Don’t ___ your ticket or you can’t get in.',
      '+enjoy+able | lots of fun to do | It was an ___ day out.',
      'un+believe+able/drop-e | so amazing that you can hardly think it’s true | What an ___ goal!',
      '+agree+ment | when people decide on the same thing | We came to an ___ about whose turn it was.',
      'dis+obey+ | to not do what you are told | Good guide dogs never ___ their owner.',
      '+move+ment | a change of place that you can see or feel | I saw a sudden ___ in the bushes.',
    ].map(read),
  },
];

/** The bonus rush: one base, and every real word the machine can make from it with these parts. */
export interface Rush {
  base: string;
  prefixes: string[];
  suffixes: string[];
  words: string[];
}
/** One for each shift. The machine drops the e by itself in the rush. */
export const RUSHES: Rush[] = [
  { base: 'play', prefixes: ['re', 'mis'], suffixes: ['ed', 'er', 'ful', 'ing', 'able'], words: ['played', 'player', 'playful', 'playing', 'playable', 'replay', 'replayed', 'replaying', 'replayable', 'misplay', 'misplayed', 'misplaying'] },
  { base: 'help', prefixes: ['un'], suffixes: ['ed', 'er', 'ful', 'ing', 'less'], words: ['helped', 'helper', 'helpful', 'helping', 'helpless', 'unhelped', 'unhelpful'] },
  { base: 'pack', prefixes: ['un', 're'], suffixes: ['ed', 'er', 'ing'], words: ['packed', 'packer', 'packing', 'unpack', 'unpacked', 'unpacking', 'repack', 'repacked', 'repacking'] },
  { base: 'use', prefixes: ['re', 'mis', 'un'], suffixes: ['ed', 'er', 'ful', 'ing', 'able', 'less'], words: ['used', 'user', 'useful', 'using', 'usable', 'useless', 'reuse', 'reused', 'reusing', 'reusable', 'misuse', 'misused', 'misusing', 'unused', 'unusable'] },
  { base: 'place', prefixes: ['mis', 're', 'dis'], suffixes: ['ed', 'ing', 'ment'], words: ['placed', 'placing', 'placement', 'misplace', 'misplaced', 'misplacing', 'misplacement', 'replace', 'replaced', 'replacing', 'replacement', 'displace', 'displaced', 'displacing', 'displacement'] },
  { base: 'move', prefixes: ['re', 'un'], suffixes: ['ed', 'er', 'ing', 'ment'], words: ['moved', 'mover', 'moving', 'movement', 'remove', 'removed', 'remover', 'removing', 'unmoved', 'unmoving'] },
  { base: 'cover', prefixes: ['un', 're', 'dis'], suffixes: ['ed', 'ing', 'y'], words: ['covered', 'covering', 'uncover', 'uncovered', 'uncovering', 'recover', 'recovered', 'recovering', 'recovery', 'discover', 'discovered', 'discovering', 'discovery'] },
  { base: 'colour', prefixes: ['re', 'un', 'dis'], suffixes: ['ed', 'ful', 'ing', 'less'], words: ['coloured', 'colourful', 'colouring', 'colourless', 'recolour', 'recoloured', 'recolouring', 'uncoloured', 'discolour', 'discoloured', 'discolouring'] },
  { base: 'like', prefixes: ['un', 'dis'], suffixes: ['ed', 'ing', 'ly', 'ness'], words: ['liked', 'liking', 'likely', 'likeness', 'unlike', 'unlikely', 'dislike', 'disliked', 'disliking'] },
  { base: 'agree', prefixes: ['dis'], suffixes: ['ed', 'able', 'ing', 'ment'], words: ['agreed', 'agreeable', 'agreeing', 'agreement', 'disagree', 'disagreed', 'disagreeable', 'disagreeing', 'disagreement'] },
  { base: 'print', prefixes: ['re', 'mis', 'pre'], suffixes: ['ed', 'er', 'ing', 'able'], words: ['printed', 'printer', 'printing', 'printable', 'reprint', 'reprinted', 'reprinting', 'misprint', 'misprinted', 'misprinting'] },
  { base: 'view', prefixes: ['re', 'pre'], suffixes: ['ed', 'er', 'ing'], words: ['viewed', 'viewer', 'viewing', 'review', 'reviewed', 'reviewer', 'reviewing', 'preview', 'previewed', 'previewer', 'previewing'] },
];
/** Real words that can turn up when parts are mixed. Making one is not a mistake, it just isn't what was ordered. */
const REAL = new Set([
  ...WINGS.flatMap((w) => w.words.map((x) => x.word)), ...RUSHES.flatMap((x) => x.words),
  'shining', 'smiley', 'agreeable', 'relock', 'unwind', 'unfunny', 'darkly', 'kindly', 'careful', 'painless', 'hopeless', 'cheerless', 'climber', 'jumped', 'climbing', 'singing', 'teaching', 'painting',
  'farming', 'locked', 'locker', 'locking', 'building', 'builder', 'heating', 'heated', 'heater', 'filled', 'filling', 'wrapper', 'baked', 'dancing', 'danced', 'smiled', 'driving', 'writing', 'swimming',
  'winning', 'hottest', 'chopping', 'stopping', 'stopper', 'runner', 'darkest', 'kindest', 'quickest', 'loudest', 'laziest', 'angriest', 'happiest', 'easiest', 'painfully', 'spelling', 'heatable', 'breakable',
  'payable', 'treatable', 'believable', 'obeying', 'washing', 'breaking', 'paying', 'treating', 'enjoying', 'disagreement', 'disagreeable', 'dishonestly', 'repay', 'prepay', 'mistreat', 'reappear', 'unlike', 'retreat',
]);
export const isReal = (word: string) => REAL.has(word);

/** What the machine makes from the parts in a rush, or '' for the base on its own. */
export function rushWord(base: string, prefix: string, suffix: string): string {
  if (!prefix && !suffix) return '';
  const drop = base.endsWith('e') && (/^[aeiouy]/.test(suffix) && !(base.endsWith('ee') && !suffix.startsWith('e')));
  return prefix + (drop ? base.slice(0, -1) + suffix : base + suffix);
}

export const orderLine = (w: FactoryWord) => `I need a word that means: ${w.meaning}.`;
export const wordLine = (w: FactoryWord) => `${w.word[0].toUpperCase()}${w.word.slice(1)}.`;
export const gapLine = (w: FactoryWord) => `${w.gap[0]} ${w.word}${/^[.,!?]/.test(w.gap[1]) ? '' : ' '}${w.gap[1]}`.trim();
export const allVoiceLines = () => [...new Set([...WINGS.map((w) => w.lesson), ...WINGS.flatMap((w) => w.words.flatMap((x) => [orderLine(x), wordLine(x)]))])];
