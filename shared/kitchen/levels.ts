/**
 * Kitchen Sync's 30 kitchens in five places, and Dinner Rush (docs/KITCHEN-PLAN.md). A kitchen is 13 across and 7 down:
 *   . floor   # bench   X nothing (a wall)   1-9 a box of food (`boxes`)   B chopping board   S pan   O pot   V oven   M mixer
 *   P plates   K sink   W serving window   T bin   ~ sand the tide covers now and then   > < ^ v a moving belt
 * `stars` is the points for one, two and three stars: set from scripts/kitchen-sim.mjs, so one chef can always get the first star.
 */
import type { RecipeId } from './food';

export const COLS = 13;
export const ROWS = 7;

export interface Kitchen {
  name: string;
  menu: readonly RecipeId[];
  boxes: string;
  map: readonly string[];
  secs: number;
  /** A new order this often, and how long each one waits, in seconds. */
  every: number;
  waits: number;
  /** Food left cooking burns after this many seconds (0: never). */
  burns: number;
  plates: number;
  stars: readonly [number, number, number];
}

export const WORLDS = ['Corner Café', 'Snow Lodge', 'Beach Shack', 'Night Market', 'Cake Palace'] as const;
export const PER_WORLD = 6;
/** The level number of Dinner Rush. */
export const RUSH = 0;

const k = (name: string, menu: readonly RecipeId[], boxes: string, map: readonly string[], [secs, every, waits, burns, plates]: readonly number[], stars: readonly [number, number, number]): Kitchen =>
  ({ name, menu, boxes, map, secs, every, waits, burns, plates, stars });

export const LEVELS: readonly Kitchen[] = [
  k('First Salads', ['salad'], 'le to', ['X#1#2#B#B#PPX', '#...........#', '#...........#', '#...#####...#', '#...........#', '#...........#', 'X##T##W##P##X'], [120, 12, 70, 0, 9], [320, 500, 670]),
  k('Crunch Time', ['salad', 'bigsalad'], 'le to cu', ['X1#2#3#B#B##X', '#...........P', '#...........#', 'B..##...##..#', '#...........#', '#...........P', 'X###W###W##TX'], [130, 11, 70, 0, 9], [360, 550, 740]),
  k('Burger Time', ['burger'], 'bu pa', ['X#S#S###1#2#X', '#...........#', 'P...........#', '#..#######..W', 'P...........#', '#...........#', 'X##T##1#2###X'], [130, 10, 70, 0, 9], [440, 680, 910]),
  k('Cheese, Please', ['burger', 'cheeseburger'], 'bu pa ch', ['X#1#2#3##B#BX', 'S...........#', '#...........P', 'S...##.##...#', '#...........K', 'T...........#', 'X####W##W###X'], [140, 11, 70, 0, 4], [470, 720, 960]),
  k('Soup’s Up', ['tomsoup', 'salad'], 'to le', ['X1#2##B#B#1#X', '#...........#', 'O...........P', '#...#...#...#', 'O...........K', '#...#...#...#', 'X##W##W##T##X'], [140, 11, 70, 0, 4], [320, 550, 780]),
  k('Café Party', ['salad', 'burger', 'cheeseburger', 'tomsoup'], 'le to bu pa ch', ['X1#2#B#B#3#4X', '5...........S', '#..##...##..#', 'P...........S', 'O..##...##..#', 'K...........O', 'X##T#W##W###X'], [170, 11, 70, 20, 5], [390, 700, 1010]),

  k('Cocoa Cabin', ['cocoa'], 'mi co', ['X1#2###B##B#X', '#.....#.....#', '#.....#.....O', '#.....#.....#', 'P.....#.....O', '#...........#', 'X#W##K#T##W#X'], [140, 11, 70, 20, 4], [220, 340, 450]),
  k('Toastie Time', ['toastie', 'cocoa'], 'br ch mi co', ['X1#2#B#S#S##X', '3.....#.....O', '4.....#.....#', '#.....#.....P', 'B.....#.....#', '#...........K', 'X###T##W##W#X'], [150, 11, 70, 20, 4], [270, 440, 600]),
  k('Stew Season', ['stew'], 'po ca on', ['X1#2#3#B#B#BX', '#...........#', '####.....####', '#...........O', 'P..#######..#', 'K...........O', 'X#T##W##W###X'], [150, 14, 80, 20, 4], [240, 370, 500]),
  k('The Long Bench', ['kumsoup', 'toastie'], 'ku on br ch', ['X1#2#B###3#4X', '#...........#', 'B...........#', '#.#########.#', 'O...........S', 'O...........S', 'XT#W##P#K#W#X'], [150, 13, 80, 20, 4], [330, 560, 780]),
  k('Snowed In', ['cocoa', 'stew'], 'po ca on mi co', ['X1#2#3#4#5##X', '#...........#', 'B.....#.....O', '#.....#.....#', 'B.....#.....O', '#.....#.....#', 'X#B##T#P#K#WX'], [150, 13, 80, 20, 4], [230, 390, 550]),
  k('Lodge Feast', ['stew', 'cocoa', 'toastie', 'kumsoup'], 'po ca on mi co br ch ku', ['X1#2#3#B#B#BX', '4.....#.....O', '5.....#.....#', '6...........O', '7.....#.....#', '8.....#.....S', 'X#T#PK##W#W#X'], [180, 13, 80, 18, 5], [130, 410, 690]),

  k('Fruit Cups', ['fruitcup'], 'st pi', ['X1###2#B#B##X', '#...........#', '#...........P', '#.##~~#~~##.#', '#...........#', 'W...........K', 'X#T##P##W###X'], [130, 9, 60, 18, 4], [300, 460, 610]),
  k('Fish and Chips', ['fishchips'], 'fi po', ['X1#B#B#2#B##X', '#...........#', 'S...........O', '#.##~~#~~##.#', 'S...........O', 'P...........K', 'X##T##W##W##X'], [150, 13, 75, 18, 4], [430, 710, 990]),
  k('Smoothie Surf', ['smoothie', 'fruitcup'], 'st ba mi pi', ['X1#2#3#4#B#BX', '#...........#', 'M...........P', '#..#~~~~~#..#', 'M...........P', '#...........K', 'X##T##W##W##X'], [150, 12, 70, 18, 4], [350, 550, 740]),
  k('High Tide', ['fishchips', 'pinesmoothie'], 'fi po pi ba mi', ['X1#2#B#B#3#4X', '#.....~.....5', 'S.....#.....M', '#...........#', 'O.....#.....P', 'S.....~.....K', 'X#T#W####W##X'], [160, 14, 80, 18, 4], [440, 680, 910]),
  k('Fish Burger Bay', ['fishburger', 'smoothie'], 'bu fi le st ba mi', ['X1#2#3#B#B#BX', '#...........S', '#..~~~.~~~..#', 'W..#######..S', '#..~~~.~~~..M', '4...........P', 'X5#6#W##T#K#X'], [160, 14, 80, 18, 4], [400, 620, 830]),
  k('Beach Bash', ['fishchips', 'fishburger', 'smoothie', 'fruitcup'], 'fi po bu le st ba mi pi', ['X1#2#B#B#3#4X', 'S...........5', 'S..##~~~##..6', 'O...........7', 'M..##~~~##..8', 'P...........B', 'XK#T#W##W#P#X'], [180, 13, 80, 16, 5], [350, 690, 1030]),

  k('Rice and Roll', ['sushi'], 'ri fi no', ['X1#2#3#B#B##X', '#...........#', 'O...........P', '#.>>>>>>>>#.#', 'O...........P', '#...........K', 'X##T##W##W##X'], [140, 12, 70, 16, 4], [550, 850, 1150]),
  k('Belt Up', ['sushi', 'vegsushi'], 'ri fi no cu', ['X1#2#3#4#B#BX', '#...........#', 'O.....v.....P', '#.....v.....#', 'O.....v.....P', '#.....#.....K', 'X##T#W###W##X'], [150, 12, 70, 16, 4], [540, 900, 1260]),
  k('Pizza Night', ['pizza'], 'du to ch', ['X1#2#3#B#B#BX', '#...........#', 'V.>>>>>>>#..#', '#...........P', 'V..#<<<<<<..#', '#...........K', 'X#T##W##W##PX'], [150, 14, 80, 16, 4], [330, 510, 680]),
  k('Round and Round', ['pizza', 'mushpizza'], 'du to ch mu', ['X1#2#3#4#B#BX', '#...........#', 'V..>>>>>v...P', '#..^XXXXv...#', 'V..^<<<<<...B', '#...........K', 'X#T##W##W##PX'], [160, 14, 80, 16, 4], [330, 500, 670]),
  k('Street Food', ['ricebowl', 'sushi'], 'ri fi cu no', ['X1#2#3#4#B#BX', 'O...........S', '#.....#.....#', 'O.>>>>#<<<<.S', '#.....#.....#', 'P...........K', 'X#T##W##W##PX'], [160, 14, 80, 16, 4], [500, 850, 1190]),
  k('Market Madness', ['pizza', 'sushi', 'ricebowl'], 'du to ch ri fi no cu', ['X1#2#3#B#B#BX', 'V...........4', '#..>>>>>v...5', 'V..#XXXXv...6', 'S..#<<<<<...7', 'O...........O', 'XPT#W#K#W##PX'], [180, 14, 80, 15, 5], [300, 780, 1260]),

  k('Pancake Morning', ['pancakes'], 'fl eg mi st', ['X1#2#3#4#B##X', '#...........#', 'M...........S', '#..##.#.##..#', 'M...........S', 'P...........K', 'X##T##W##W##X'], [160, 14, 80, 16, 4], [340, 520, 700]),
  k('Chocolate Dream', ['choccake'], 'fl eg co', ['X1#2#3#B#B##X', 'M...........V', '#...........#', 'M..#>>>>>#..V', '#...........#', 'P...........K', 'X##T##W##W##X'], [160, 14, 80, 16, 4], [380, 590, 790]),
  k('Carrot Top', ['carrotcake', 'pancakes'], 'fl eg ca mi st', ['X1#2#3#4#5##X', 'B.....#.....V', '#.....#.....#', 'B...........V', 'M.....#.....S', 'M.....#.....P', 'X#T##W#W##K#X'], [170, 15, 85, 16, 4], [310, 630, 950]),
  k('Pavlova Party', ['pavlova'], 'eg ki st', ['X1##2##3#B#BX', '#...........#', 'M..~~~.~~~..V', '#..#######..#', 'M..~~~.~~~..V', 'P...........K', 'X##T##W##W##X'], [170, 15, 85, 16, 4], [400, 610, 820]),
  k('High Tea', ['choccake', 'carrotcake', 'cocoa'], 'fl eg co ca mi', ['X1#2#3#4#5#BX', 'M...........B', '#.>>>>>>>>#.#', 'M...........V', 'O.#<<<<<<<<.V', 'P...........K', 'X##T##W##W##X'], [170, 14, 85, 15, 4], [270, 530, 780]),
  k('Palace Banquet', ['pavlova', 'choccake', 'pancakes'], 'fl eg co ki st mi', ['X1#2#3#B#B#BX', '4...........V', '5..~~>>>>v..#', '6..#XXXXXv..V', 'M..#<<<<<<..S', 'M...........S', 'XPT#W#K#W#P#X'], [200, 15, 90, 15, 5], [320, 730, 1140]),
];

/** Dinner Rush: one kitchen whose menu grows, against a clock that every meal winds back up. */
export const RUSH_KITCHEN: Kitchen = k('Dinner Rush', ['salad', 'burger', 'tomsoup', 'cheeseburger', 'stew'], 'le to bu pa ch po ca on',
  ['X1#2#3#B#B#BX', '4...........S', '5..##...##..S', '6...........O', '7..##...##..O', '8...........P', 'XT#P#W#W#K##X'], [100, 10, 75, 20, 5], [0, 0, 0]);
/** How many recipes are on the Dinner Rush menu once this many meals are served. */
export const rushMenu = (served: number) => Math.min(RUSH_KITCHEN.menu.length, 2 + Math.floor(served / 5));
/** Seconds a meal gives in Dinner Rush: less and less, so every rush ends. */
export const rushGives = (served: number) => Math.max(2, 13 - served * 0.4);

export const kitchenOf = (lv: number): Kitchen => (lv === RUSH ? RUSH_KITCHEN : LEVELS[Math.max(0, Math.min(LEVELS.length, lv) - 1)]);
export const starsFor = (lv: number, points: number) => (lv === RUSH ? 0 : LEVELS[lv - 1].stars.filter((n) => points >= n).length);
