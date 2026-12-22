/**
 * A pupil's own save in Tandem Drift (docs/TANDEM-PLAN.md): courses open and finished, stars, golden wheels, the car they
 * picked and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { COURSES } from './courses';
import { CARS_N, type Job } from './duo';

/** Courses open on the first day, and how many more open each day once those are finished. */
export const OPEN_AT_START = 3;
export const NEW_A_DAY = 2;
export const WHEELS = 3;

/** The cars by number: the stars each one takes. Drawn by src/games/tandem/cars.ts in the same order. */
export const CARS: readonly { name: string; stars: number }[] = [
  { name: 'Beach Buggy', stars: 0 }, { name: 'Bathtub', stars: 4 }, { name: 'Tractor', stars: 9 }, { name: 'Banana', stars: 15 }, { name: 'Rubber Duck', stars: 22 }, { name: 'Old Boot', stars: 30 },
  { name: 'Hot Dog', stars: 38 }, { name: 'Teacup', stars: 47 }, { name: 'Rocket', stars: 56 }, { name: 'Watermelon', stars: 66 }, { name: 'Dinosaur', stars: 76 }, { name: 'Golden Buggy', stars: 88 },
].slice(0, CARS_N);

export interface TandemSave {
  /** For each course: 1 finished, 2 all its golden wheels, 4 inside the time, added up. */
  stars: number[];
  /** The most golden wheels got in one go on each course. */
  wheels: number[];
  /** Courses open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  car: number;
  /** The job they start with: the wheel or the pedals. */
  job: Job;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. `fast`: the best time on First Drive, ms (none yet: left out). */
  board: { courses: number; stars: number; road: number; fast?: number };
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
const count = (stars: readonly number[]) => ({ courses: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0) });
const quickest = (a?: number, b?: number) => (a && b ? Math.min(a, b) : a || b);
const board = (stars: readonly number[], road: number, fast?: number): TandemSave['board'] => ({ ...count(stars), road, ...(fast ? { fast } : {}) });
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];

export const newSave = (): TandemSave => ({
  stars: COURSES.map(() => 0), wheels: COURSES.map(() => 0), open: OPEN_AT_START, openDay: '', car: 0, job: 0, guided: false, board: { courses: 0, stars: 0, road: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): TandemSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof TandemSave, unknown>>;
  const list = (v: unknown, hi: number) => COURSES.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  const best = (r.board && typeof r.board === 'object' ? r.board : {}) as { road?: unknown; fast?: unknown };
  s.stars = list(r.stars, 7);
  s.wheels = list(r.wheels, WHEELS);
  s.open = whole(r.open, OPEN_AT_START, COURSES.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  s.job = r.job === 1 ? 1 : 0;
  s.board = board(s.stars, whole(best.road, 0, 20_000, 0), whole(best.fast, 0, 3_600_000, 0));
  const car = whole(r.car, 0, CARS.length - 1, 0);
  s.car = CARS[car].stars <= s.board.stars ? car : 0;
  return s;
}

/** Opens the day's new courses once the open ones are finished. */
export function openCourses(s: TandemSave, day: { today: string; unlimited: boolean; double: boolean }): TandemSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? COURSES.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(COURSES.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(COURSES.length, s.open + NEW_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

/** Course 1 to 30: open, or finished before (with a friend who was further on). */
export const canPlay = (s: TandemSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!(s.stars[lv - 2] & 1)));
/** The next course not finished yet that can be played, or 0. */
export const nextCourse = (s: TandemSave) => s.stars.findIndex((m, i) => !(m & 1) && canPlay(s, i + 1)) + 1;

/** After a course is finished: what it was worth. */
export function afterCourse(s: TandemSave, lv: number, r: { wheels: number; ms: number }): { save: TandemSave; mark: number; cars: number[]; best: boolean } {
  const mark = 1 | (r.wheels >= WHEELS ? 2 : 0) | (r.ms <= COURSES[lv - 1].par * 1000 ? 4 : 0);
  const stars = s.stars.map((m, i) => (i === lv - 1 ? m | mark : m));
  const now = board(stars, s.board.road, lv === 1 ? quickest(s.board.fast, r.ms) : s.board.fast);
  return {
    save: { ...s, stars, wheels: s.wheels.map((b, i) => (i === lv - 1 ? Math.max(b, r.wheels) : b)), board: now },
    mark, cars: CARS.flatMap((h, i) => (h.stars > s.board.stars && h.stars <= now.stars ? [i] : [])), best: lv === 1 && !!s.board.fast && r.ms < s.board.fast,
  };
}
export const afterRoad = (s: TandemSave, road: number): TandemSave => ({ ...s, board: { ...s.board, road: Math.max(s.board.road, road) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: TandemSave, kept: TandemSave): TandemSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  return {
    ...mine, stars, wheels: mine.wheels.map((m, i) => Math.max(m, kept.wheels[i])), open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay,
    guided: mine.guided || kept.guided, board: board(stars, Math.max(mine.board.road, kept.board.road), quickest(mine.board.fast, kept.board.fast)),
  };
}
