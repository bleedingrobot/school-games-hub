/**
 * Booster Draft's creatures (docs/BOOSTER-PLAN.md): 48 of our own, eight in each of six teams. Each has two numbers, Bump
 * (how hard it bumps) and Hearts (how long it stays in), and one trick at most. Their pictures are in src/games/booster/art/cards/.
 *
 * Saves keep a card by its place in CARDS, so add new ones at the end and never move one.
 */

export const TEAMS = [
  { id: 'sprouts', name: 'Sprouts', emoji: '🌱', colour: '#3f8a35', pale: '#dcf4cf', cheer: ['All my line +1 heart', 'All my line +3 hearts'] },
  { id: 'splashers', name: 'Splashers', emoji: '🌊', colour: '#1f78b8', pale: '#cfeaff', cheer: ['Bubble for the front one', 'Bubbles for the front four'] },
  { id: 'sparks', name: 'Sparks', emoji: '⚡', colour: '#a86a00', pale: '#fff0b8', cheer: ['Zap 2 to one foe', 'Zap 2 to three foes'] },
  { id: 'cogs', name: 'Cogs', emoji: '⚙️', colour: '#5b6675', pale: '#e3e9f0', cheer: ['Cogs get Tough 1', 'All my line gets Tough 1'] },
  { id: 'spooks', name: 'Spooks', emoji: '👻', colour: '#7146b5', pale: '#e9dcff', cheer: ['A mini ghost joins the back', 'A big ghost joins the back'] },
  { id: 'fluffs', name: 'Fluffs', emoji: '🐾', colour: '#b8482f', pale: '#ffdfd2', cheer: ['Fluffs get +1 bump', 'Fluffs get +3 bump'] },
] as const;
/** This many of a team in the line wakes its small cheer, then its big one. */
export const CHEER_AT = [2, 4] as const;

export type When = 'start' | 'front' | 'bump' | 'hurt' | 'out' | 'friend' | 'after' | 'pick';
export type Who = 'me' | 'next' | 'all' | 'team' | 'any' | 'foe' | 'foes' | 'last';
export interface Trick {
  when: When;
  /** zap: takes hearts. grow: bump and hearts. bubble: stops one hit. pop: a small one takes its place. snack: a snack. */
  do: 'zap' | 'grow' | 'bubble' | 'pop' | 'snack';
  who?: Who;
  n?: number;
  bump?: number;
  hearts?: number;
}
export interface Card {
  id: string;
  name: string;
  team: number;
  tier: 1 | 2 | 3;
  bump: number;
  hearts: number;
  emoji: string;
  /** Every hit takes this many fewer hearts (never less than 1). */
  tough?: number;
  /** Its bump also hits the one behind. */
  splash?: number;
  /** Bumps first: a foe knocked out by it can't bump back. */
  quick?: boolean;
  trick?: Trick;
}

const c = (id: string, name: string, emoji: string, team: number, tier: 1 | 2 | 3, bump: number, hearts: number, more: Partial<Card> = {}): Card =>
  ({ id, name, emoji, team, tier, bump, hearts, ...more });
const grow = (when: When, who: Who, bump: number, hearts: number): Partial<Card> => ({ trick: { when, do: 'grow', who, bump, hearts } });
const zap = (when: When, who: Who, n: number): Partial<Card> => ({ trick: { when, do: 'zap', who, n } });
const bubble = (when: When, who: Who): Partial<Card> => ({ trick: { when, do: 'bubble', who } });
const pop = (bump: number, hearts: number): Partial<Card> => ({ trick: { when: 'out', do: 'pop', bump, hearts } });

export const CARDS: readonly Card[] = [
  c('pip', 'Pip Sprout', '🌱', 0, 1, 2, 3, grow('after', 'me', 1, 1)),
  c('button', 'Button Mushroom', '🍄', 0, 1, 2, 3, grow('out', 'next', 1, 2)),
  c('carrot', 'Carrot Cadet', '🥕', 0, 1, 3, 3, grow('start', 'next', 0, 1)),
  c('sunny', 'Sunny Flower', '🌻', 0, 2, 3, 5, grow('start', 'all', 0, 1)),
  c('cactus', 'Cactus Cuddles', '🌵', 0, 2, 2, 7, zap('hurt', 'foe', 2)),
  c('pumpkin', 'Pumpkin Pal', '🎃', 0, 2, 3, 5, grow('after', 'me', 1, 2)),
  c('oak', 'Granny Oak', '🌳', 0, 3, 4, 10, grow('after', 'all', 0, 1)),
  c('broccoli', 'Broccoli Giant', '🥦', 0, 3, 5, 7, grow('friend', 'me', 1, 1)),

  c('shrimp', 'Bubble Shrimp', '🦐', 1, 1, 2, 2, bubble('start', 'me')),
  c('duck', 'Puddle Duck', '🦆', 1, 1, 2, 4, grow('hurt', 'me', 1, 0)),
  c('crab', 'Crabby Nipper', '🦀', 1, 1, 3, 3, grow('front', 'me', 1, 0)),
  c('turtle', 'Turtle Taxi', '🐢', 1, 2, 2, 7, bubble('out', 'next')),
  c('squid', 'Squirty Squid', '🦑', 1, 2, 4, 4, { splash: 2 }),
  c('puffer', 'Puffer Fish', '🐡', 1, 2, 3, 6, zap('hurt', 'any', 2)),
  c('whale', 'Wavy Whale', '🐳', 1, 3, 5, 11, bubble('start', 'next')),
  c('octo', 'Octo DJ', '🐙', 1, 3, 5, 8, bubble('start', 'team')),

  c('firefly', 'Fizz Firefly', '🪲', 2, 1, 2, 3, zap('start', 'any', 1)),
  c('sheep', 'Static Sheep', '🐑', 2, 1, 2, 4, zap('hurt', 'foe', 1)),
  c('comet', 'Little Comet', '☄️', 2, 1, 4, 2, { quick: true }),
  c('cloud', 'Grumble Cloud', '⛈️', 2, 2, 3, 5, zap('start', 'foes', 1)),
  c('rocket', 'Rocket Hamster', '🚀', 2, 2, 5, 3, { quick: true }),
  c('magnet', 'Magnet Moth', '🧲', 2, 2, 3, 4, zap('friend', 'any', 1)),
  c('dragon', 'Thunder Dragon', '🐉', 2, 3, 5, 8, zap('start', 'foe', 4)),
  c('star', 'Shooting Star', '🌟', 2, 3, 6, 6, { quick: true, splash: 2 }),

  c('tin', 'Tin Can Tim', '🥫', 3, 1, 2, 3, { tough: 1 }),
  c('mouse', 'Wind-up Mouse', '🐭', 3, 1, 3, 2, pop(1, 1)),
  c('toaster', 'Toaster Bot', '🍞', 3, 1, 2, 3, grow('start', 'next', 1, 0)),
  c('rhino', 'Robo Rhino', '🦏', 3, 2, 3, 5, { tough: 1 }),
  c('fixit', 'Fix-it Bot', '🤖', 3, 2, 2, 6, grow('bump', 'next', 1, 1)),
  c('digger', 'Digger Doug', '🚜', 3, 2, 4, 5, { splash: 1 }),
  c('mech', 'Mega Mech', '🦾', 3, 3, 5, 8, { tough: 2 }),
  c('clock', 'Clockwork King', '⏰', 3, 3, 4, 8, grow('start', 'team', 2, 2)),

  c('boo', 'Boo Sheet', '👻', 4, 1, 2, 2, pop(2, 1)),
  c('sock', 'Sock Ghost', '🧦', 4, 1, 2, 3, zap('out', 'any', 2)),
  c('bat', 'Bat Bestie', '🦇', 4, 1, 2, 2, grow('friend', 'me', 1, 1)),
  c('ghoul', 'Wobbly Ghoul', '🫠', 4, 2, 3, 4, pop(3, 3)),
  c('muffin', 'Mummy Muffin', '🧁', 4, 2, 3, 5, grow('out', 'next', 2, 2)),
  c('cat', 'Broom Cat', '🐈‍⬛', 4, 2, 4, 4, grow('out', 'all', 1, 0)),
  c('count', 'Count Cuddles', '🧛', 4, 3, 5, 8, grow('bump', 'me', 0, 3)),
  c('train', 'Ghost Train', '🚂', 4, 3, 5, 7, pop(5, 5)),

  c('puppy', 'Puppy Pouncer', '🐶', 5, 1, 3, 2, grow('start', 'next', 1, 1)),
  c('bunny', 'Bouncy Bunny', '🐰', 5, 1, 2, 3, grow('front', 'me', 1, 1)),
  c('hamster', 'Hungry Hamster', '🐹', 5, 1, 2, 3, { trick: { when: 'pick', do: 'snack', n: 1 } }),
  c('panda', 'Panda Tumbler', '🐼', 5, 2, 4, 5, grow('hurt', 'me', 1, 0)),
  c('fox', 'Foxy Fiddler', '🦊', 5, 2, 3, 5, grow('start', 'team', 1, 0)),
  c('kiwi', 'Captain Kiwi', '🥝', 5, 2, 4, 4, grow('start', 'next', 2, 1)),
  c('bear', 'Big Bear Hug', '🐻', 5, 3, 6, 9, grow('hurt', 'me', 2, 0)),
  c('mammoth', 'Woolly Mammoth', '🦣', 5, 3, 6, 9, { splash: 2 }),
];

const plus = (t: Trick, l: number) => [t.bump ? `+${t.bump * l} bump` : '', t.hearts ? `+${t.hearts * l} ${t.hearts * l === 1 ? 'heart' : 'hearts'}` : ''].filter(Boolean).join(' and ');
const WHEN: Record<When, string> = {
  start: 'When the battle starts', front: 'When it steps to the front', bump: 'After each bump', hurt: 'When it is bumped', out: 'When it goes out',
  friend: 'When a friend goes out', after: 'After every battle', pick: 'When you keep it',
};

/** What a card does, at level `l`, in a pupil's words. */
export function cardWords(n: number, l = 1): string {
  const x = CARDS[n];
  const team = TEAMS[x.team].name;
  const parts: string[] = [];
  if (x.tough) parts.push(`Tough ${x.tough * l}: every hit takes ${x.tough * l} fewer.`);
  if (x.quick) parts.push('Quick: bumps first.');
  if (x.splash) parts.push(`Splash ${x.splash * l}: also hits the one behind.`);
  const t = x.trick;
  if (t) {
    const n2 = (t.n ?? 1) * l;
    const to: Record<Who, string> = { me: 'it gets', next: 'the friend behind gets', all: 'all friends get', team: `your other ${team} get`, any: 'any foe', foe: 'the front foe', foes: 'every foe', last: 'the last foe' };
    const does = t.do === 'zap' ? `zaps ${to[t.who ?? 'foe']} for ${n2}`
      : t.do === 'grow' ? `${to[t.who ?? 'me']} ${plus(t, l)}${t.when === 'after' ? ', for keeps' : ''}`
        : t.do === 'bubble' ? `${to[t.who ?? 'me']} a bubble${t.who === 'team' ? ' each' : ''}`
          : t.do === 'pop' ? `a little ${(t.bump ?? 1) * l}/${(t.hearts ?? 1) * l} friend pops up`
            : `you get ${n2} ${n2 === 1 ? 'snack' : 'snacks'}`;
    parts.push(`${WHEN[t.when]}, ${does}.`);
  }
  return parts.join(' ') || 'No tricks, just bumps.';
}
const SOON: Record<When, string> = { start: 'Start', front: 'At the front', bump: 'Each bump', hurt: 'Bumped', out: 'Goes out', friend: 'Friend out', after: 'After battles', pick: 'When kept' };
const TO: Record<Who, string> = { me: '', next: 'next friend ', all: 'all friends ', team: 'its team ', any: 'any foe', foe: 'front foe', foes: 'every foe', last: 'last foe' };
/** The same in a few words, for the face of the card. */
export function cardShort(n: number, l = 1): string {
  const x = CARDS[n];
  const t = x.trick;
  const bits = [x.quick ? 'Quick: bumps first' : '', x.tough ? `Tough ${x.tough * l}` : '', x.splash ? `Splash ${x.splash * l}` : ''];
  if (t) {
    const n2 = (t.n ?? 1) * l;
    const to = TO[t.who ?? (t.do === 'zap' ? 'foe' : 'me')];
    bits.push(`${SOON[t.when]}: ${t.do === 'zap' ? `zap ${to} ${n2}` : t.do === 'grow' ? `${to}${plus(t, l).replace(' and ', ' ')}` : t.do === 'bubble' ? `bubble${to && ` for ${to.trim()}`}` : t.do === 'pop' ? `a ${(t.bump ?? 1) * l}/${(t.hearts ?? 1) * l} friend pops up` : `${n2} ${n2 === 1 ? 'snack' : 'snacks'}`}`);
  }
  return bits.filter(Boolean).join(', ');
}
