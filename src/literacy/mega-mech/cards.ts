/**
 * Mega Mech's cards. Every "who" is one person or thing and every "did what" is in the past tense, so any who goes with any
 * did what. Silly sentences are fine: a sentence only has to be put together properly.
 */
export type Kind = 'who' | 'did' | 'where' | 'when' | 'how' | 'join';
export interface Card {
  id: string;
  kind: Kind;
  text: string;
  power: number;
  /** For `join`: "and" can't start a sentence that joins two parts, "because" can. */
  front?: boolean;
}
export const KIND_NAME: Record<Kind, string> = { who: 'Who', did: 'Did what', where: 'Where', when: 'When', how: 'How', join: 'Joining word' };

const cards = (kind: Kind, list: [text: string, power: number][]): Card[] =>
  list.map(([text, power]) => ({ id: `${kind}-${text.toLowerCase().replace(/[^a-z]+/g, '-')}`, kind, text, power, ...(kind === 'join' ? { front: !['and', 'but', 'so'].includes(text) } : {}) }));

export const CARDS: Card[] = [
  ...cards('who', [
    ['the giant mech', 5], ['a brave pilot', 4], ['the grumpy robot', 4], ['a flying sheep', 5], ['my little sister', 4],
    ['a very angry kea', 7], ['the school principal', 7], ['a ninja hedgehog', 8], ['the world’s biggest pie', 8], ['a robot dinosaur', 9],
    ['a cloud of hungry seagulls', 9], ['the queen of the pirates', 10], ['a rocket-powered cow', 11], ['a ghost in gumboots', 11], ['a hundred-year-old dragon', 13], ['the captain of the moon', 13],
  ]),
  ...cards('did', [
    ['kicked the monster', 6], ['punched the monster', 6], ['tripped the monster up', 5], ['threw a bus at the monster', 7], ['yelled at the monster', 5],
    ['tickled the monster', 7], ['dropped a piano on the monster', 9], ['fired ten rockets', 9], ['sneezed on the monster', 8], ['spun the monster around', 9],
    ['squirted sauce at the monster', 9], ['swung a lamp post', 10], ['fired lightning at the monster', 12], ['burped a fireball', 12], ['bounced the monster off a cloud', 12], ['froze the monster solid', 13],
    ['launched the monster into space', 16], ['called in a meteor', 16],
  ]),
  ...cards('where', [
    ['in the city', 3], ['on the beach', 3], ['behind the library', 3], ['on top of the museum', 5], ['under the bridge', 5], ['in the middle of the road', 5],
    ['inside a volcano', 7], ['at the swimming pool', 6], ['in front of the whole school', 7], ['on the back of a whale', 9], ['at the bottom of the sea', 9], ['on the moon', 10],
  ]),
  ...cards('when', [
    ['last night', 3], ['at midnight', 3], ['after lunch', 3], ['on Monday morning', 4], ['during the storm', 5], ['at breakfast time', 4],
    ['at the end of the day', 5], ['in the blink of an eye', 8], ['just in time', 6], ['on the last day of school', 7], ['during a full moon', 9], ['a thousand years ago', 9],
  ]),
  ...cards('how', [
    ['bravely', 3], ['quickly', 3], ['loudly', 3], ['with a giant spoon', 5], ['angrily', 5], ['without a sound', 6],
    ['very carefully', 5], ['like a superhero', 7], ['with one finger', 8], ['furiously', 8], ['with a mighty roar', 9], ['at the speed of light', 11],
  ]),
  ...cards('join', [['and', 4], ['because', 8], ['but', 6], ['so', 6], ['when', 8], ['while', 9], ['although', 12], ['before', 10], ['after', 10]]),
];
const BY_ID = new Map(CARDS.map((c) => [c.id, c]));
export const cardById = (id: string): Card => BY_ID.get(id) ?? CARDS[0];

/** The cards everyone starts with. */
export const STARTERS: string[] = [
  ...CARDS.filter((c) => c.kind === 'who').slice(0, 5), ...CARDS.filter((c) => c.kind === 'did').slice(0, 5),
  ...CARDS.filter((c) => c.kind === 'where').slice(0, 3), ...CARDS.filter((c) => c.kind === 'when').slice(0, 3), ...CARDS.filter((c) => c.kind === 'how').slice(0, 3),
  ...CARDS.filter((c) => c.kind === 'join').slice(0, 2),
].map((c) => c.id);

/** One word that ends in -ly can sit between the who and the did what. */
const slipsIn = (c: Card) => c.kind === 'how' && /^\w+ly$/.test(c.text);

export interface Shape {
  /** "who did where", one word a card: a new shape in a fight is worth more. */
  shape: string;
  /** Starts with a when, where or how. */
  opener: boolean;
  /** Two parts joined up. */
  joined: boolean;
  /** Where the comma goes: after this many cards, or 0. */
  comma: number;
}
export type Problem = { say: string; at: number };

/** One who-did-what, with extras. Gives where it stopped, or a problem. */
function clause(cards: Card[], start: number, openerOk: boolean): { end: number; opener: boolean } | Problem {
  let i = start;
  const seen = new Set<Kind>();
  const extra = (c: Card | undefined): c is Card => c !== undefined && (c.kind === 'where' || c.kind === 'when' || c.kind === 'how');
  let opener = false;
  if (extra(cards[i])) {
    if (!openerOk) return { say: `Who comes first in this part. Put “${cards[i].text}” after the action.`, at: i };
    seen.add(cards[i].kind);
    opener = true;
    i++;
    if (extra(cards[i])) return { say: `One starter is enough. Put “${cards[i].text}” after the action.`, at: i };
  }
  if (cards[i] === undefined) return { say: 'Who is this about? Add a Who card.', at: i };
  if (cards[i].kind === 'did') return { say: `Who ${cards[i].text}? Put a Who card in front.`, at: i };
  if (cards[i].kind === 'join') return { say: start === i ? `“${cards[i].text}” needs to join two parts. Put a who and an action on each side.` : `Finish this part before “${cards[i].text}”.`, at: i };
  i++; // the who
  if (cards[i] && slipsIn(cards[i])) {
    if (seen.has('how')) return { say: 'One How card is enough for each part.', at: i };
    seen.add('how');
    i++;
  }
  if (cards[i] === undefined) return { say: `What did ${cards[i - 1].kind === 'who' ? cards[i - 1].text : cards[i - 2].text} do? Add a Did what card.`, at: i };
  if (cards[i].kind === 'who') return { say: 'Two Who cards are side by side. Each one needs its own action.', at: i };
  if (cards[i].kind !== 'did') return { say: `Say what happened first. Put “${cards[i].text}” ${cards[i].kind === 'join' ? 'after an action' : 'after the action, or right at the start'}.`, at: i };
  i++;
  while (extra(cards[i])) {
    if (cards[i].text.endsWith('ly') && cards[i - 1].kind !== 'did') return { say: `Put “${cards[i].text}” right beside the action.`, at: i };
    if (seen.has(cards[i].kind)) return { say: `One ${KIND_NAME[cards[i].kind]} card is enough for each part.`, at: i };
    seen.add(cards[i].kind);
    i++;
  }
  return { end: i, opener };
}

/** Is this a proper sentence? Many orders are right: "last night" can start it or end it. */
export function check(cards: Card[]): { ok: true; shape: Shape } | { ok: false; problem: Problem } {
  const no = (problem: Problem) => ({ ok: false as const, problem });
  const kinds = cards.map((c) => c.kind).join(' ');
  const first = cards[0];
  if (!first) return no({ say: 'Tap some cards to make a sentence.', at: 0 });
  const early = first.kind === 'join';
  if (early && !first.front) return no({ say: `“${first.text}” goes in the middle, to join two parts.`, at: 0 });
  const one = clause(cards, early ? 1 : 0, !early);
  if ('say' in one) return no(one);
  let i = one.end;
  if (early) {
    if (i >= cards.length) return no({ say: `“${first.text}…” leaves us waiting! What else happened? Add another who and action.`, at: i });
    const two = clause(cards, i, false);
    if ('say' in two) return no(two);
    if (two.end < cards.length) return no({ say: 'Two parts are enough for one sentence.', at: two.end });
    return { ok: true, shape: { shape: kinds, opener: false, joined: true, comma: one.end } };
  }
  const comma = one.opener ? 1 : 0;
  if (i >= cards.length) return { ok: true, shape: { shape: kinds, opener: one.opener, joined: false, comma } };
  if (cards[i].kind !== 'join') return no({ say: cards[i].kind === 'did' ? 'Two actions need a joining word and a new who.' : 'A new part needs a joining word in front.', at: i });
  i++;
  const two = clause(cards, i, false);
  if ('say' in two) return no(two);
  if (two.end < cards.length) return no({ say: 'Two parts are enough for one sentence.', at: two.end });
  return { ok: true, shape: { shape: kinds, opener: one.opener, joined: true, comma } };
}

/** Whether a comma follows this card: after a starter or a first joined part, and before "and", "but" and "so". */
export function commaAfter(cards: Card[], shape: Shape, i: number): boolean {
  const next = cards[i + 1];
  return shape.comma === i + 1 || (next?.kind === 'join' && ['and', 'but', 'so'].includes(next.text));
}
/** What each card says in this sentence: the second time, "the monster" is "it". */
export function textsOf(cards: Card[]): string[] {
  let named = false;
  return cards.map(({ text }) => {
    if (!text.includes('the monster')) return text;
    const said = named ? text.replace('the monster', 'it') : text;
    named = true;
    return said;
  });
}
/** The sentence as it should be written: a capital, its commas and a full stop. */
export function written(cards: Card[], shape: Shape): string {
  const words = textsOf(cards).map((text, i) => text + (commaAfter(cards, shape, i) ? ',' : '')).join(' ');
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}.`;
}
