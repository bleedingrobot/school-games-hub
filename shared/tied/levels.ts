/** Tied Together's 30 levels in five worlds, and Rope Rush: which rooms, in which order (docs/TIED-PLAN.md). */
import { END, ROOMS, type Drawing, type RoomName } from './rooms';
import type { Room, World } from './types';
import { T } from './physics';

export interface LevelPlan {
  name: string;
  /** Finish inside this many seconds for the third star. */
  par: number;
  rooms: readonly RoomName[];
}

export const WORLDS = ['Sunny Garden', 'Toy Workshop', 'Frosty Peak', 'Windy Treetops', 'Night Fair'] as const;
export const LEVELS_A_WORLD = 6;
export const BEADS = 3;

const L = (name: string, par: number, ...rooms: RoomName[]): LevelPlan => ({ name, par, rooms });
export const LEVELS: readonly LevelPlan[] = [
  L('Hello, Rope', 60, 'hello', 'haul', 'hills'),
  L('Mind the Gap', 60, 'gaps', 'steps', 'squeeze', 'down'),
  L('Heads Up', 60, 'hills', 'boost3', 'spikes', 'doors'),
  L('Swing Time', 60, 'stones', 'swing', 'down', 'squeeze'),
  L('Knock Knock', 60, 'doors', 'haul', 'spikes', 'heavy'),
  L('Garden Party', 60, 'steps', 'boost4', 'swing', 'tunnel', 'gaps'),
  L('Heavy Boots', 60, 'heavy', 'crate', 'hills', 'squeeze'),
  L('Box Step', 60, 'stairs', 'spikehill', 'doors', 'boost3'),
  L('Key Hole', 60, 'gaps', 'dangle', 'crate', 'down'),
  L('Bridge Buddies', 60, 'bridge', 'steps', 'heavybridge', 'squeeze'),
  L('High Button', 60, 'perch', 'stones', 'stairs', 'dangle'),
  L('The Big Machine', 60, 'cratehill', 'perch', 'bridge', 'boost4', 'dangle'),
  L('Slippy Slide', 60, 'ice', 'haul', 'icespikes', 'doors'),
  L('Hold Tight', 60, 'icesteps', 'hold', 'swing', 'down'),
  L('Cold Shoulder', 60, 'icedoors', 'icewall', 'ice', 'tunnel'),
  L('Deep Freeze', 60, 'icespikes', 'swingspikes', 'hold', 'icesteps'),
  L('Snow Stairs', 60, 'stairs', 'icewall', 'heavybridge', 'icespikes'),
  L('Top of the Peak', 60, 'ice', 'icewall', 'dangle', 'icedoors', 'swingspikes', 'icesteps'),
  L('Ferry Folk', 60, 'ride', 'boost3', 'spring', 'down'),
  L('Boing!', 60, 'spring', 'posts', 'twosprings', 'swing'),
  L('Crumble Tumble', 60, 'crumble', 'perch', 'ride', 'spikehill'),
  L('High and Low', 60, 'lanes', 'rideup', 'crumble', 'boostbead'),
  L('Leafy Leaps', 60, 'posts', 'swingspikes', 'crumblehop', 'lanes'),
  L('The Tall Tree', 60, 'twosprings', 'boost4', 'rideup', 'crumblehop', 'hold', 'spring'),
  L('Lights On, Lights Off', 60, 'beat', 'doors', 'boost4', 'posts'),
  L('Fair Swap', 60, 'lanes', 'beat', 'crate', 'swing'),
  L('Prize Key', 60, 'hold', 'beatlong', 'perch', 'crumblehop'),
  L('Big Wheel', 60, 'rideup', 'heavybridge', 'twosprings', 'beat', 'dangle'),
  L('Firework Run', 60, 'crumble', 'spikehill', 'beatlong', 'swingspikes', 'lanes'),
  L('Tied for Ever', 60, 'cratehill', 'boost4', 'beatlong', 'hold', 'rideup', 'perch', 'swing'),
];

export const RUSH = 0;
export const RUSH_ROOMS = 40;
/** After how many rooms the next questions come: half way in a level, every five rooms in a rush. */
export const gatesOf = (lv: number): number[] => (lv === RUSH ? [5, 10, 15, 20, 25, 30, 35] : [Math.ceil(LEVELS[lv - 1].rooms.length / 2)]);
export const worldOf = (lv: number): number => (lv === RUSH ? 0 : Math.floor((lv - 1) / LEVELS_A_WORLD));

const EASY: RoomName[] = ['hello', 'hills', 'gaps', 'steps', 'spikes', 'down', 'haul', 'squeeze', 'doors', 'swing', 'spring'];
const MID: RoomName[] = ['stones', 'boost3', 'heavy', 'bridge', 'tunnel', 'ice', 'spikehill', 'crate', 'stairs', 'crumble', 'ride', 'boost4', 'perch', 'icesteps'];
const HARD: RoomName[] = ['posts', 'icespikes', 'heavybridge', 'dangle', 'hold', 'lanes', 'swingspikes', 'icedoors', 'icewall', 'rideup', 'twosprings', 'crumblehop', 'beat', 'beatlong'];

function rushRooms(seed: number): RoomName[] {
  let a = seed >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: RoomName[] = [];
  while (out.length < RUSH_ROOMS) {
    const n = out.length;
    const from = n < 5 ? EASY : n < 14 ? [...EASY, ...MID] : n < 24 ? MID : [...MID, ...HARD];
    const next = from[Math.floor(random() * from.length)];
    if (!out.slice(-4).includes(next)) out.push(next);
  }
  return out;
}

/** Sets a row of drawings into one level. */
export function build(name: string, drawings: readonly Drawing[]): World {
  const firstFloor = (d: Drawing, x: number) => d.rows.findIndex((r) => '#~'.includes(r[x]));
  const tops: number[] = [];
  let floor = 0;
  let min = 0;
  let max = 0;
  let width = 0;
  for (const d of drawings) {
    const top = floor - firstFloor(d, 0);
    tops.push(top);
    min = Math.min(min, top);
    max = Math.max(max, top + d.rows.length);
    width += d.rows[0].length;
    floor = top + firstFloor(d, d.rows[0].length - 1);
  }
  const h = max - min + 1;
  const w: World = { name, w: width, h, rows: [], col: [], rooms: [], buttons: [], crates: [], ferries: [], keys: [], beads: [] };
  const grid = Array.from({ length: h }, () => Array<string>(width).fill('.'));
  let x0 = 0;
  drawings.forEach((d, i) => {
    const top = tops[i] - min;
    const n = d.rows[0].length;
    const room: Room = { kind: d.kind, x0, x1: x0 + n, floor: top + firstFloor(d, 0), low: 0, hint: d.hint, marks: {}, buttons: [], crates: [], ferry: -1, key: -1 };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < n; x++) {
        const gx = x0 + x;
        const row = y - top;
        const c = d.rows[Math.max(0, Math.min(d.rows.length - 1, row))][x];
        if (row < 0) grid[y][gx] = '#DEL'.includes(c) ? c : '.';
        else if (row >= d.rows.length) grid[y][gx] = c === '#' || c === '~' ? '#' : '.';
        else {
          let keep = '.';
          if ('#~=^DELBPQS%G'.includes(c)) keep = c;
          else if (c === 'b' || c === 'h' || c === 'l' || c === 'c') {
            room.buttons.push(w.buttons.length);
            w.buttons.push({ x: gx, y, room: i, group: c === 'c' ? 1 : 0, heavy: c === 'h', sticky: c === 'l' });
          } else if (c === 'C') {
            room.crates.push(w.crates.length);
            w.crates.push([gx, y]);
          } else if (c === 'k') {
            room.key = w.keys.length;
            w.keys.push([gx, y]);
          } else if (c === '*') w.beads.push([gx, y]);
          else if (c === 'M' && d.rows[row][x - 1] !== 'M') {
            let len = 1;
            while (d.rows[row][x + len] === 'M') len++;
            let to = x + len;
            while (to < n && d.rows[row][to] === '.') to++;
            room.ferry = w.ferries.length;
            w.ferries.push({ x0: gx, x1: x0 + to, y, n: len });
          } else if (/\d/.test(c)) room.marks[c] = [gx, y];
          grid[y][gx] = keep;
        }
      }
    }
    w.buttons.sort((a, b) => a.room - b.room || a.x - b.x);
    room.low = (top + d.rows.length + 1) * T;
    for (let x = 0; x < n; x++) w.col.push(i);
    w.rooms.push(room);
    x0 += n;
  });
  w.rows = grid.map((r) => r.join(''));
  return w;
}

const built = new Map<string, World>();
/** The level, built once. */
export function worldFor(lv: number, seed: number): World {
  const key = lv === RUSH ? `r${seed}` : String(lv);
  let w = built.get(key);
  if (!w) {
    if (built.size > 8) built.clear();
    const plan = lv === RUSH ? { name: 'Rope Rush', rooms: rushRooms(seed) } : LEVELS[lv - 1];
    const drawings: Drawing[] = plan.rooms.map((r) => ROOMS[r]);
    if (lv === RUSH) drawings.forEach((d, i) => (drawings[i] = { ...d, rows: d.rows.map((r) => r.replace('*', '.')) }));
    else {
      // Three beads a level: from the first room, the middle and the last (the others' are left out).
      const n = drawings.length;
      const keep = [0, Math.floor(n / 2), n - 1];
      drawings.forEach((d, i) => (drawings[i] = keep.includes(i) ? d : { ...d, rows: d.rows.map((r) => r.replace('*', '.')) }));
    }
    w = build(plan.name, [...drawings, END]);
    built.set(key, w);
  }
  return w;
}
