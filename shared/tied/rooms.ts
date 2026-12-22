/**
 * Every room of Tied Together, drawn in letters (docs/TIED-PLAN.md "Rooms"). A level is a row of these, joined floor to floor.
 *
 *   #  ground or wall     ~  icy ground          =  thin platform (jump up through it)    ^  spikes
 *   D  door, opened by b (stand on it), h (only Noodle or a box is heavy enough) or l (stays open)
 *   E  second door, opened by c          B  bridge, there while b or h is pressed
 *   C  box    M  ferry (slides to the next wall and back)    S  spring    %  crumbly    P Q  beat blocks, in turns
 *   k  key    L  lock    *  golden bead    1-9  spots the helper uses (air)
 *
 * The top row goes on upwards and the bottom row downwards, for ever. The first four and last three columns are flat and empty.
 */
import type { Kind } from './types';

export interface Drawing { kind: Kind; hint: readonly [string, string]; rows: readonly string[] }

/** What to do, said to Noodle and to Bean. */
const BOOST = ['Stand still by the wall so Bean can jump on your head. Then hold right to be pulled up!', 'Jump on Noodle’s head, then up the wall. Keep walking right to pull Noodle up!'] as const;
const HAUL = ['Bean can jump up there. Hold right and Bean will pull you up!', 'Jump up, then keep walking right to pull Noodle up behind you!'] as const;
const SQUEEZE = ['Too big for the gap! Wait for Bean to open the door.', 'Only you fit through the gap! Stand on the button for Noodle.'] as const;
const DOORS = ['Stand on the button so Bean can get through. Bean will hold the next one for you.', 'Go through while Noodle stands on the button. Then stand on the next one!'] as const;
const HEAVY = ['Only you are heavy enough for the big button. Stand on it for Bean!', 'You’re too light for the big button. Go through, then hold the next one!'] as const;
const BRIDGE = ['Stand on the button to hold the bridge up for Bean!', 'Cross while Noodle holds the bridge. Then hold it for Noodle!'] as const;
const SWING = ['Let Bean jump first. Then jump and hold right: the rope will catch you!', 'You can jump this! Then keep walking right, so you can pull Noodle up.'] as const;
const DANGLE = ['Stand at the edge and hold on. When Bean has the key, walk left to pull Bean up!', 'Drop into the hole on the rope and get the key. Noodle will pull you up!'] as const;
const HOLD = ['Drop into the hole and get the key. Only you can reach! Bean will pull you up.', 'Hold down to grip the ground while Noodle hangs. Then walk left to pull Noodle up!'] as const;
const CRATE = ['Push the box into the hole. It will hold the button down!', 'That box is heavy! Let Noodle push it into the hole.'] as const;
const STAIRS = ['Push the box up to the wall, then use it as a step!', 'Let Noodle push the box to the wall. Then climb up!'] as const;
const RIDE = ['Hop on the ferry together and ride it over!', 'Hop on the ferry together and ride it over!'] as const;
const SPRING = ['Bounce on the spring, then steer right!', 'Bounce on the spring, then steer right!'] as const;
const PERCH = ['Stand under the ledge so Bean can jump on your head and reach the button!', 'Jump on Noodle’s head, then up to the button on the ledge!'] as const;
const CRUMBLE = ['Those blocks crumble! Go together and don’t stop.', 'Those blocks crumble! Go together and don’t stop.'] as const;
const BEAT = ['Blocks come and go. Step on when they turn solid!', 'Blocks come and go. Step on when they turn solid!'] as const;
const LANES = ['You go over the top. Stand on your button to open Bean’s door!', 'You go through the tunnel. Stand on your button to open Noodle’s door!'] as const;
const WALK = ['Stay close! The rope turns red when it is tight.', 'Stay close! The rope turns red when it is tight.'] as const;
const GAPS = ['Jump the gaps one at a time, close together.', 'Jump the gaps one at a time, close together.'] as const;
const SPIKES = ['Jump over the spikes!', 'Jump over the spikes!'] as const;
const ICE = ['Slippery! Slow down early.', 'Slippery! Slow down early.'] as const;

export const ALL_HINTS: readonly (readonly [string, string])[] = [BOOST, HAUL, SQUEEZE, DOORS, HEAVY, BRIDGE, SWING, DANGLE, HOLD, CRATE, STAIRS, RIDE, SPRING, PERCH, CRUMBLE, BEAT, LANES, WALK, GAPS, SPIKES, ICE];

export const ROOMS = {
  // ---- walks
  hello: { kind: 'walk', hint: WALK, rows: [
    '............*.........',
    '......................',
    '........##...##.......',
    '######################',
  ] },
  hills: { kind: 'walk', hint: WALK, rows: [
    '.............*..........',
    '........................',
    '............###.........',
    '........####..####......',
    '......######..#####.....',
    '########################',
  ] },
  steps: { kind: 'walk', hint: WALK, rows: [
    '....................',
    '...........*........',
    '...............#####',
    '............########',
    '.........###########',
    '......##############',
    '####################',
  ] },
  down: { kind: 'walk', hint: WALK, rows: [
    '....................',
    '..........*.........',
    '######..............',
    '#########...........',
    '#########...........',
    '#############.......',
    '#############.......',
    '####################',
  ] },
  gaps: { kind: 'walk', hint: GAPS, rows: [
    '..............*..........',
    '.........................',
    '.........................',
    '######..#####..####..####',
    '######..#####..####..####',
  ] },
  stones: { kind: 'walk', hint: GAPS, rows: [
    '............*............',
    '.........................',
    '.........................',
    '######..##..##..##..#####',
    '######..##..##..##..#####',
  ] },
  posts: { kind: 'walk', hint: GAPS, rows: [
    '...........*..............',
    '..........................',
    '.............##...........',
    '..........#..##..#........',
    '######.##.#..##..#..######',
    '######.##.#..##..#..######',
  ] },
  spikes: { kind: 'walk', hint: SPIKES, rows: [
    '..........*..............',
    '.........................',
    '.......^.....^^.....^....',
    '#########################',
  ] },
  spikehill: { kind: 'walk', hint: SPIKES, rows: [
    '............*............',
    '.........................',
    '...........^.............',
    '......^..#####..^........',
    '#########################',
  ] },
  ice: { kind: 'walk', hint: ICE, rows: [
    '.............*...........',
    '.........................',
    '.........................',
    '####~~~~~~..~~~~~~..#####',
    '##########..######..#####',
  ] },
  icespikes: { kind: 'walk', hint: ICE, rows: [
    '...........*.............',
    '.........................',
    '.........^.....^^........',
    '####~~~~~~~~~~~~~~~~~####',
  ] },
  icesteps: { kind: 'walk', hint: ICE, rows: [
    '.....................',
    '..........*..........',
    '..............~~~####',
    '..........~~~~#######',
    '......~~~~###########',
    '####~~###############',
  ] },
  // ---- up a wall together
  haul: { kind: 'boost', hint: HAUL, rows: [
    '.............*........',
    '......................',
    '......................',
    '.........#############',
    '........1#############',
    '######################',
  ] },
  boost3: { kind: 'boost', hint: BOOST, rows: [
    '.............*........',
    '......................',
    '......................',
    '.........#############',
    '.........#############',
    '........1#############',
    '######################',
  ] },
  boost4: { kind: 'boost', hint: BOOST, rows: [
    '.............*........',
    '......................',
    '......................',
    '.........#############',
    '.........#############',
    '.........#############',
    '........1#############',
    '######################',
  ] },
  boostbead: { kind: 'boost', hint: BOOST, rows: [
    '......................',
    '......................',
    '.....*................',
    '.........#############',
    '.........#############',
    '........1#############',
    '######################',
  ] },
  icewall: { kind: 'boost', hint: BOOST, rows: [
    '..............*.......',
    '......................',
    '......................',
    '.........####~~~~~####',
    '.........#############',
    '.........#############',
    '........1#############',
    '######################',
  ] },
  // ---- doors
  squeeze: { kind: 'squeeze', hint: SQUEEZE, rows: [
    '.........#.........',
    '.........#....*....',
    '.........D.........',
    '.........D.........',
    '.......1....b......',
    '###################',
  ] },
  tunnel: { kind: 'squeeze', hint: SQUEEZE, rows: [
    '.........##........',
    '.........##..*.....',
    '.........DD........',
    '.........DD........',
    '.......1....b......',
    '###################',
  ] },
  doors: { kind: 'doors', hint: DOORS, rows: [
    '..........D.....*...',
    '..........D.........',
    '..........D.........',
    '........b.D..b......',
    '####################',
  ] },
  heavy: { kind: 'doors', hint: HEAVY, rows: [
    '......*...D.........',
    '..........D.........',
    '..........D.........',
    '........h.D..b......',
    '####################',
  ] },
  icedoors: { kind: 'doors', hint: HEAVY, rows: [
    '..........D....*....',
    '..........D.........',
    '..........D.........',
    '........h.D..b......',
    '####~~~~~~~~~~~~####',
  ] },
  bridge: { kind: 'bridge', hint: BRIDGE, rows: [
    '..........*..........',
    '.....................',
    '........b....b.......',
    '#########BBBB########',
    '#########....########',
    '#########....########',
  ] },
  heavybridge: { kind: 'bridge', hint: BRIDGE, rows: [
    '.............*.......',
    '.....................',
    '........h....b.......',
    '#########BBBB########',
    '#########....########',
    '#########^^^^########',
    '#####################',
  ] },
  perch: { kind: 'perch', hint: PERCH, rows: [
    '.......*....#.......',
    '............#.......',
    '..........l.#.......',
    '........===.#.......',
    '............D.......',
    '............D.......',
    '.........1..D.......',
    '####################',
  ] },
  lanes: { kind: 'lanes', hint: LANES, rows: [
    '................E.*......',
    '................E........',
    '...........l....E........',
    '......#################..',
    '.....=.......D....c......',
    '#########################',
  ] },
  // ---- gaps
  swing: { kind: 'swing', hint: SWING, rows: [
    '...............*.........',
    '.........................',
    '.........................',
    '#########....############',
    '#########....############',
    '#########....############',
  ] },
  swingspikes: { kind: 'swing', hint: SWING, rows: [
    '...........*..............',
    '..........................',
    '..........................',
    '#########....#############',
    '#########....#############',
    '#########....#############',
    '#########....#############',
    '#########....#############',
    '#########....#############',
    '#########....#############',
    '#########^^^^#############',
    '##########################',
  ] },
  dangle: { kind: 'dangle', hint: DANGLE, rows: [
    '.................L..*...',
    '.................L......',
    '.................L......',
    '..........1......L......',
    '############..##########',
    '############..##########',
    '############..##########',
    '############..##########',
    '############.k##########',
    '############^^##########',
    '########################',
  ] },
  hold: { kind: 'dangle', hint: HOLD, rows: [
    '.................L..*...',
    '.................L......',
    '.................L......',
    '...........2.....L......',
    '############..##########',
    '############..##########',
    '############..##########',
    '############..##########',
    '############..##########',
    '############..##########',
    '############k.##########',
    '############^^##########',
    '########################',
  ] },
  // ---- boxes, ferries, springs
  crate: { kind: 'crate', hint: CRATE, rows: [
    '..................D..*..',
    '..................D.....',
    '..................D.....',
    '......C...........D.....',
    '###########b############',
    '########################',
  ] },
  cratehill: { kind: 'crate', hint: CRATE, rows: [
    '...................D.....',
    '...................D..*..',
    '......C............D.....',
    '#############b####.D.....',
    '##################.D.....',
    '#########################',
  ] },
  stairs: { kind: 'stairs', hint: STAIRS, rows: [
    '.................*......',
    '........................',
    '........................',
    '..............##########',
    '......C.......##########',
    '########################',
  ] },
  ride: { kind: 'ride', hint: RIDE, rows: [
    '.............*...........',
    '.........................',
    '.........................',
    '#######MMM........#######',
    '#######...........#######',
    '#######...........#######',
  ] },
  rideup: { kind: 'ride', hint: RIDE, rows: [
    '...............*..........',
    '..........................',
    '...................#######',
    '#######MMM.........#######',
    '#######............#######',
    '#######^^^^^^^^^^^^#######',
    '##########################',
  ] },
  spring: { kind: 'spring', hint: SPRING, rows: [
    '.........*...........',
    '.....................',
    '...........##########',
    '...........##########',
    '...........##########',
    '........S..##########',
    '#####################',
  ] },
  twosprings: { kind: 'spring', hint: SPRING, rows: [
    '......................*....',
    '...........................',
    '....................#######',
    '..........#################',
    '..........#################',
    '..........#################',
    '.......S.S#################',
    '###########################',
  ] },
  crumble: { kind: 'crumble', hint: CRUMBLE, rows: [
    '...........*...........',
    '.......................',
    '.......................',
    '########%%%%%%%########',
    '########.......########',
    '########.......########',
  ] },
  crumblehop: { kind: 'crumble', hint: CRUMBLE, rows: [
    '...........*..............',
    '..........................',
    '..........................',
    '########%%%%..%%%%########',
    '########..........########',
    '########..........########',
  ] },
  beat: { kind: 'beat', hint: BEAT, rows: [
    '...........*...........',
    '.......................',
    '.......................',
    '#######PPPQQQPPP#######',
    '#######.........#######',
    '#######.........#######',
  ] },
  beatlong: { kind: 'beat', hint: BEAT, rows: [
    '.............*...............',
    '.............................',
    '.............................',
    '#######QQQQPPPQQQPPPP########',
    '#######..............########',
    '#######..............########',
  ] },
} satisfies Record<string, Drawing>;
export type RoomName = keyof typeof ROOMS;
/** The last room of every level: a flat bit with the finish arch in the middle. */
export const END: Drawing = { kind: 'end', hint: ['Get to the finish together!', 'Get to the finish together!'], rows: ['..............', '......G.......', '##############'] };
