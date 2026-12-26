/**
 * How a literacy question is said aloud. A voice reads "long a" as "long uh" and "ea" as a word, so what Hear it says is not
 * always what the box shows: letters are said by name ("E Y"), long vowels as a letter name too ("long A") and word parts the way
 * they sound in a word. Bella's clips (public/voice/literacy, made by scripts/voice-clips.py) are recorded from these words,
 * and a device's own voice reads the same words when a clip can't play. Holds no questions, so any screen may use it.
 */
import { GAP } from './show';

/** "ey" → "E Y". Capitals are read as letter names. */
export const letterNames = (letters: string): string => [...letters.toUpperCase()].join(' ');

/** Beginnings and endings that a voice would spell out or say wrong on their own. */
const PART: Record<string, string> = {
  re: 'ree', pre: 'pree', bi: 'bye', tri: 'try', uni: 'yoo-nee', quad: 'kwod', oct: 'okt', dec: 'deck', cent: 'sent', dis: 'diss', mis: 'miss',
  multi: 'mul-tee', semi: 'semmee', ful: 'full', ism: 'izzum', logy: 'luh-jee', ly: 'lee', ed: 'E D', er: 'ur',
};

/** What is left of a word when its beginning or ending is missing, and isn't a word: "__agon" is just said "blank". */
const NOT_A_WORD = new Set(['agon', 'ury', 'ade', 'imetre', 'enary', 'athlon', 'opus', 'plets', 'ruplets', 'bio', 'geo', 'zoo', 'eco', 'archaeo', 'optim']);

/** The sentence with its gap said as the word "blank": "Not happy is __happy" → "Not happy is blank happy". */
export function blankAloud(sentence: string): string {
  return sentence.replace(new RegExp(`([\\p{L}’]*)${GAP}([\\p{L}’]*)`, 'u'), (_, before: string, after: string, at: number) => {
    const said = !before && /(^|[.?!]) ?“?$/.test(sentence.slice(0, at)) ? 'Blank' : 'blank';
    return [before, said, after].filter((part) => part && !NOT_A_WORD.has(part)).join(' ');
  });
}

const LETTERS_ONLY = /^(?:[b-hj-z]|[aeiou]{2}|ey|oe|ay|igh|ear|augh|ough|eigh|aigh|aw|au|ew|ue|ie|dge|ge|ce|kn|wr|mb|sc|gn|le|el|al|il|ck|ch|sh|th|ph|wh|ng|ar|ir|ur|or|ow|oy|oi|ves|ies|bl|sp|st|tr|sw|ss|ei|ure|wor)$/;

/** What a line says when its “or” is the joining word, and not the letters in "fork". */
const JOINING = /\b(?:join|link|comma|choice|means|shows?|sets|sits)|“(?:and|but|so)”/i;
/** Choices to pick from that are joining words: "or" beside them is the word. */
export const joiningWords = (labels: readonly string[]): boolean => labels.some((l) => /^(?:and|but|so|because|if|when|while)$/i.test(l));

/** Text from a question, in words a voice says right. `label`: a choice by itself, so "a" there is the letter. */
export function sayWords(text: string, label = false): string {
  const bare = text.replace(/[.“”]/g, '');
  if (label && (/^[a-z]$/.test(bare) || LETTERS_ONLY.test(bare))) return `${letterNames(bare)}.`;
  return (
    text
      // y-to-i: "happy + ness" → "happy, plus ness"; a last lone s or ed is letters.
      .replace(/(\p{L}+) \+ (\p{L}+)/gu, (_, word: string, end: string) => `${word}, plus ${end}`)
      .replace(/\b([Ll]ong) ([aeiou])\b/g, (_, long: string, v: string) => `${long} ${letterNames(v)}`)
      .replace(/\boo sound\b/g, 'ooh sound')
      .replace(/\bo sound\b/g, 'O sound')
      .replace(/\bf to ves\b/g, 'F to V E S')
      // "does ch sound like k?", "sound like ay", "how do you say the zz?"
      .replace(/\bdoes (?!(?:not|it|he|she|they|one|this|that)\b)([ai]|[a-z]{2,4}) (sound|make|say)\b/g, (_, letters: string, verb: string) => `does ${letterNames(letters)} ${verb}`)
      .replace(/\ban ay sound\b/g, 'a long A sound')
      .replace(/\b(like|a) sh\b/g, '$1 shh')
      .replace(/\blike (ay|ee|oh)\b/g, (_, sound: string) => `like long ${sound[0].toUpperCase()}`)
      .replace(/\b(like|the) (i in|ch|ts|wh)\b/g, (_, before: string, letters: string) => (letters === 'i in' ? `${before} the I in` : `${before} ${letterNames(letters)}`))
      .replace(/\bzz\b/g, 'Z Z')
      // "the same ch sound as", "F becomes ph", "its ei".
      .replace(/\bsame ch sound\b/g, 'same C H sound')
      .replace(/\b(ph|ss|ei|sw)\b(?!”)/g, letterNames)
      .replace(/\beach a in\b/g, 'each A in')
      // The end of a line of a poem; twice a day.
      .replace(/ \/ /g, ', ')
      .replace(/\b2x\b/g, 'two times')
      .replace(/“([a-z]+)”/g, (all, letters: string) => (letters === 'a' || (LETTERS_ONLY.test(letters) && !(letters === 'or' && JOINING.test(text))) ? `“${letterNames(letters)}”` : all))
      // A letter by itself. Not a or I (nearly always words), nor the end of "it’s" or "Year 8s" or the start of "c-can’t".
      .replace(/(?<![\p{L}\d’-])([b-hj-z])(?![\p{L}’-])/gu, letterNames)
      .replace(/(?<![\p{L}’-])(\p{Ll}+)(?![\p{L}’-])/gu, (word) => PART[word] ?? word)
      .replace(/\bcm\b/g, 'centimetres')
  );
}

/** Beginnings, endings and other bits of words that help talks about ("ends in “ight”"): said letter by letter. */
const SPELT = new Set(
  ('af ain ake ame ange ant arf ave bb ber bl br bu ci cian ck cl cr ct cu de dd dif dr eed eep ent ere es ess et ff fa fe fl fr gh gr ia ian ible ic ich idge ied ier ig ight ike ile ily ine ion ire ite ious ke lf lk ll mn mp nch nd nk nt oad oat ' +
    'oes og oll ome ook ool orn ose oul ould ous pl ple pr ren se sch scr shr sion sk sl sm sn sp spl spr ss st str sw tch te ter ther thr tion tr ture uff ure ve wa wi').split(' '),
);

/** Text from a Help me card or a reason: as a question is said, with the letters it talks about in curly quotes spelled out. */
export const helpWords = (text: string): string =>
  sayWords(
    text
      .replace(/“([a-z]+)”/g, (all, letters: string) => (SPELT.has(letters) ? `“${letterNames(letters)}”` : all))
      .replace(/“(n?)’([a-z]{1,2})”/g, (_, n: string, rest: string) => `“${n ? 'N, ' : ''}apostrophe ${letterNames(rest)}”`),
  );
