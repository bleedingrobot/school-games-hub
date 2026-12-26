/**
 * The Mega Blast: two short sentences to join into one. The way they go together (`link`) decides which joining words fit
 * and where they go, so every good answer counts. The two parts have different whos, so either can come first.
 */
export type Link =
  /** `a` is why `b` happened. */
  | 'cause'
  /** `b` is a surprise after `a`. */
  | 'surprise'
  /** They happened together. */
  | 'together';
export interface Blast {
  a: string;
  b: string;
  link: Link;
}
const list = (link: Link, pairs: [string, string][]): Blast[] => pairs.map(([a, b]) => ({ a, b, link }));

export const BLASTS: Blast[] = [
  ...list('cause', [
    ['the power went out', 'the TV went black'],
    ['the monster stepped on a nail', 'the whole street heard a yell'],
    ['the road was icy', 'the bus slid into a hedge'],
    ['the baby had just fallen asleep', 'we tiptoed past'],
    ['the bridge had fallen down', 'the trucks turned back'],
    ['the dog barked', 'the cat shot up a tree'],
    ['the soup was too hot', 'Mia burnt her tongue'],
    ['the robot ran out of fuel', 'we walked home'],
    ['the wind blew hard', 'our tent fell over'],
    ['the pilot pressed the wrong button', 'the seat shot into the air'],
    ['Tama dropped his lunch', 'the seagulls had a feast'],
    ['the river was rising', 'the farmer moved the sheep'],
  ]),
  ...list('surprise', [
    ['the mech had only one arm', 'the monster still lost'],
    ['the monster was enormous', 'the mouse felt brave'],
    ['the box felt light', 'a frog jumped out'],
    ['our team was losing at half-time', 'we won the game'],
    ['the cake was burnt', 'everyone wanted more'],
    ['the sun was shining', 'the wind was freezing'],
    ['the test was hard', 'Ana got every answer right'],
    ['the boat had a hole in it', 'the crew sailed home safely'],
    ['the dragon looked fierce', 'the kitten wanted a cuddle'],
    ['the map was very old', 'the treasure was still there'],
  ]),
  ...list('together', [
    ['the band played', 'the sun went down'],
    ['Dad washed the car', 'the twins fed the cat'],
    ['Nana read the paper', 'Grandad fed the hens'],
    ['we waited for the bus', 'a plane circled overhead'],
    ['the dentist looked at my teeth', 'my brother read a comic'],
    ['the chef chopped the onions', 'the waiter wiped the tables'],
    ['the kettle boiled', 'the cat washed its paws'],
    ['the builder fixed the fence', 'the kids made a hut'],
  ]),
];

/** `middle`: first part, joining word, second part. `front`: joining word, first part, second part. */
export type Place = 'middle' | 'front';
export interface Answer {
  word: string;
  place: Place;
  /** Which part comes first. */
  first: 'a' | 'b';
}
export type Mark = 'strong' | 'fine' | 'no';

/** The joining words on offer: ones that fit and ones that say something else. */
export const OFFERS: Record<Link, string[]> = {
  cause: ['because', 'so', 'but', 'although'],
  surprise: ['but', 'although', 'so', 'because'],
  together: ['while', 'as', 'although', 'so'],
};
const FRONT = ['because', 'although', 'while', 'as', 'when'];
export const canStart = (word: string) => FRONT.includes(word);

export function markBlast(blast: Blast, { word, place, first }: Answer): Mark {
  const aFirst = first === 'a';
  if (place === 'front' && !canStart(word)) return 'no';
  // Which part the joining word belongs to: the one straight after it.
  const joinsA = place === 'front' ? aFirst : !aFirst;
  if (blast.link === 'cause') return word === 'because' ? (joinsA ? 'strong' : 'no') : word === 'so' ? (joinsA ? 'no' : 'strong') : 'no';
  if (blast.link === 'surprise') return word === 'although' ? (joinsA ? 'strong' : 'fine') : word === 'but' ? (joinsA ? 'fine' : 'strong') : 'no';
  return word === 'while' || word === 'as' ? 'strong' : 'no';
}

export function writeBlast(blast: Blast, { word, place, first }: Answer): string {
  const [one, two] = first === 'a' ? [blast.a, blast.b] : [blast.b, blast.a];
  const text = place === 'front' ? `${word} ${one}, ${two}.` : `${one}${['but', 'so'].includes(word) ? ',' : ''} ${word} ${two}.`;
  return `${text[0].toUpperCase()}${text.slice(1)}`;
}

/** Every good way to join the two, the clearest first. */
export function goodAnswers(blast: Blast): Answer[] {
  const all: Answer[] = [];
  for (const mark of ['strong', 'fine'] as const) {
    for (const word of OFFERS[blast.link]) for (const place of ['middle', 'front'] as const) for (const first of ['a', 'b'] as const) {
      if (markBlast(blast, { word, place, first }) === mark) all.push({ word, place, first });
    }
  }
  return all;
}

export const WHY: Record<Link, string> = {
  cause: 'One part is the reason for the other. “Because” goes with the reason. “So” goes with what happened next.',
  surprise: 'The second part is a surprise after the first. “But” and “although” show a surprise.',
  together: 'Both parts happened at the same time. “While” and “as” show that.',
};
