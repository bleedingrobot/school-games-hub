/**
 * The Job Board: 24 jobs, six in each of four places, and what each asks. The first three are open; after that one new job a
 * day can be cleared (the hub sends the allowance), so the board lasts about 21 school days. Every job has three stars: done,
 * its bonus goal, and a gold star for a right maths answer.
 *
 * Times and needs are tuned with `node scripts/toybox-play.mjs`: run it after changing any number here.
 */
import { BuildRun, DominoRun } from './runs/build.js';
import { SmashRun } from './runs/smash.js';
import { SkipRun } from './runs/skip.js';
import { GullRun } from './runs/gulls.js';
import { PhotoRun } from './runs/photo.js';
import { CraneRun } from './runs/crane.js';

export const FREE_JOBS = 3;

/** What each kind of job is about: one line on its card, and what a right answer to Power Tea does. */
export const KINDS = {
  build: { icon: '🏗️', how: 'Drag blocks to the white outlines. Help the crew finish in time!', boost: 'The crew works twice as fast!' },
  dominoes: { icon: '🁢', how: 'Drag a block into every gap. Then push the first domino!', boost: 'The crew works twice as fast!' },
  smash: { icon: '💥', how: 'Pull the iron ball back, aim, and let go!', boost: 'Your next ball is GIANT!' },
  skip: { icon: '🗑️', how: 'Drag the rubble into the skip, or throw it in!', boost: 'A magnet bins six pieces for you!' },
  sort: { icon: '🎨', how: 'Put each block in the bin of its own colour!', boost: 'A magnet sorts six blocks for you!' },
  gulls: { icon: '🐦', how: 'Tap the cheeky gulls before they fly off with your blocks!', boost: 'A big whistle scares every gull away!' },
  photo: { icon: '📸', how: 'Pick up each builder and put them on the mat with their name!', boost: 'The clock stops for 15 seconds!' },
  crane: { icon: '🪝', how: 'Tap to drop the slab. Stack it straight!', boost: 'The crane swings slowly for six slabs!' },
};

export const JOBS = [
  // ---- Building site
  { place: 'site', kind: 'build', name: 'First Day', builds: [['tower', -1, 0, 0.3], ['wall', 0.9, 0.2]], time: 60, crew: 3, bonus: { left: 20 } },
  { place: 'site', kind: 'smash', name: 'Old Chimney', builds: [['chimney', 0, -0.6], ['tall', -1, -0.9], ['tall', 1, -0.9]], shots: 5, share: 0.7, bonus: { shots: 3 }, view: { yaw: 0.7 } },
  { place: 'site', kind: 'skip', name: 'Skip It!', need: 18, every: 1.6, time: 50, bonus: { left: 15 }, view: { yaw: 3.0 } },
  { place: 'site', kind: 'dominoes', name: 'Domino Swirl', builds: [['dominoes', 0, 0, 0.5]], time: 45, crew: 2, bonus: { left: 20 } },
  { place: 'site', kind: 'crane', name: 'Crane Driver', need: 10, bonus: { perfect: 3 } },
  { place: 'site', kind: 'build', name: 'The Castle', builds: [['castle', 0, 0, 0.45]], time: 80, crew: 5, bonus: { left: 20 }, big: true },
  // ---- Toy table
  { place: 'table', kind: 'photo', name: 'Say Blocks!', need: 3, crew: 4, time: 60, bonus: { left: 18 } },
  { place: 'table', kind: 'sort', name: 'Colour Bins', need: 18, colours: 3, every: 1.7, time: 55, bonus: { left: 15 }, view: { yaw: 0.5 } },
  { place: 'table', kind: 'smash', name: 'Twin Towers Tumble', builds: [['skyscraper', -0.9, -0.6], ['skyscraper', 0.9, -0.6], ['pyramid', 0, -1.3]], shots: 4, share: 0.7, bonus: { shots: 1 } },
  { place: 'table', kind: 'gulls', name: 'Gull Attack', builds: [['tall', -1.3, 0], ['chimney', 0, -0.4], ['tall', 1.3, 0]], need: 16, lose: 4, every: 2.1, long: 4.4, bonus: { misses: 1 } },
  { place: 'table', kind: 'dominoes', name: 'Domino Snake', builds: [['snake', 0, 0, 0.5]], time: 50, crew: 2, bonus: { left: 22 } },
  { place: 'table', kind: 'build', name: 'Skyscraper City', builds: [['skyscraper', -1.1, 0, 0.2], ['skyscraper', 0.2, -0.6, 0.2], ['tall', 1.2, 0.4]], time: 90, crew: 5, bonus: { left: 22 }, big: true },
  // ---- Sky island
  { place: 'island', kind: 'crane', name: 'Windy Crane', need: 15, wind: 1, bonus: { perfect: 5 } },
  { place: 'island', kind: 'build', name: 'Water Bridge', builds: [['aqueduct', 0, -0.6], ['bridge', 0, 1]], time: 65, crew: 5, bonus: { left: 24 } },
  { place: 'island', kind: 'skip', name: 'Sky Skip', need: 26, every: 1.35, time: 58, bonus: { left: 12 } },
  { place: 'island', kind: 'smash', name: 'Castle Crash', builds: [['castle', 0, -0.9]], shots: 6, share: 0.36, ball: [0.4, 18], bonus: { shots: 1 } },
  { place: 'island', kind: 'photo', name: 'Moving Mats', need: 3, crew: 5, time: 70, drift: 0.45, bonus: { left: 18 } },
  { place: 'island', kind: 'build', name: 'The Lighthouse', builds: [['lighthouse', 0, 0, 0.8]], time: 95, crew: 6, bonus: { left: 28 }, big: true },
  // ---- Moon base
  { place: 'moon', kind: 'skip', name: 'Floaty Rubble', need: 26, every: 1.3, time: 56, bonus: { left: 12 } },
  { place: 'moon', kind: 'gulls', name: 'Space Gulls', builds: [['skyscraper', -1.2, 0], ['twisty', 0, -0.5], ['skyscraper', 1.2, 0]], need: 24, lose: 4, every: 1.75, long: 4, tough: 0.3, bonus: { misses: 1 } },
  { place: 'moon', kind: 'dominoes', name: 'Domino Flower', builds: [['flower', 0, 0, 0.5]], time: 60, crew: 2, bonus: { left: 24 } },
  { place: 'moon', kind: 'smash', name: 'Moon Fort', builds: [['twinTowers', 0, -0.6], ['bigPyramid', 0, -2]], shots: 5, share: 0.54, bonus: { shots: 1 } },
  { place: 'moon', kind: 'crane', name: 'Crane to the Stars', need: 22, wind: 0.5, bonus: { perfect: 8 } },
  { place: 'moon', kind: 'build', name: 'The Moon Rocket', builds: [['rocket', 0, 0, 0.5]], time: 105, crew: 6, bonus: { left: 28 }, big: true },
].map((job, i) => ({ id: i + 1, ...job }));

/** Sky High: the crane with no end, at the place picked. */
export const SKY_HIGH = { id: 0, place: 'site', kind: 'crane', name: 'Sky High', endless: true, bonus: {} };

export const bonusText = ({ bonus: b }) =>
  b.left ? `Finish with ${b.left} seconds left` : b.shots ? `Win with ${b.shots} ${b.shots === 1 ? 'ball' : 'balls'} left` : b.perfect ? `Drop ${b.perfect} perfect slabs` : b.misses ? `Lose only ${b.misses} block` : 'Make no mistakes';

const RUNS = { build: BuildRun, dominoes: DominoRun, smash: SmashRun, skip: SkipRun, sort: SkipRun, gulls: GullRun, photo: PhotoRun, crane: CraneRun };
export const startRun = (job, opts) => new RUNS[job.kind](job, opts);

/** Bolts for a go: a little for every job done, more the first time, more for the bonus goal. */
export const boltsFor = (job, { won, bonus, first }) => (won ? 8 + Math.ceil(job.id / 4) + (bonus ? 5 : 0) + (first ? 10 : 0) + (job.big && first ? 10 : 0) : 3);
