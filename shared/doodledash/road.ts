/**
 * Doodle Street and the rest of a pupil's own save (docs/DOODLEDASH-PLAN.md): rivals open and beaten, the word album, pens and
 * hats won, and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { HATS, NEW_RIVALS_A_DAY, OPEN_AT_START, PENS, RIVALS, type Hat, type Look, type Pen } from './config';
import { WORDS } from './words';

export interface DashSave {
  look: Look;
  /** For each rival, three yes or no marks added up (`starsOf`): 1 a win, 2 Nib got every word, 4 a word within 5 seconds. */
  stars: number[];
  /** Rivals open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  /** The album: for each word, the quickest it was ever guessed, in tenths of a second (0: not yet). */
  album: number[];
  lost: { rival: number; times: number };
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { rivals: number; stars: number; words: number; marathon: number; fast: number | null };
}

export const newSave = (): DashSave => ({
  look: { pen: 'navy', hat: 'none' }, stars: RIVALS.map(() => 0), open: OPEN_AT_START, openDay: '', album: WORDS.map(() => 0), lost: { rival: -1, times: 0 }, guided: false,
  board: { rivals: 0, stars: 0, words: 0, marathon: 0, fast: null },
});

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];
const whole = (v: unknown, most: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= most ? (v as number) : 0);

function count(stars: readonly number[], album: readonly number[], marathon: number): DashSave['board'] {
  const times = album.filter((t) => t > 0);
  return {
    rivals: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0), words: times.length, marathon, fast: times.length ? Math.min(...times) / 10 : null,
  };
}

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): DashSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<DashSave>;
  if (Array.isArray(r.stars)) s.stars = s.stars.map((_, i) => whole(r.stars?.[i], 7));
  if (Array.isArray(r.album)) s.album = s.album.map((_, i) => whole(r.album?.[i], 999));
  s.open = Math.max(OPEN_AT_START, whole(r.open, RIVALS.length));
  if (typeof r.openDay === 'string') s.openDay = r.openDay;
  if (r.lost && Number.isInteger(r.lost.rival) && Number.isInteger(r.lost.times)) s.lost = { rival: r.lost.rival, times: r.lost.times };
  s.guided = r.guided === true;
  if (r.look && PENS.includes(r.look.pen) && HATS.includes(r.look.hat)) s.look = { pen: r.look.pen, hat: r.look.hat };
  s.board = count(s.stars, s.album, whole(r.board?.marathon, 1000));
  return s;
}

/** Opens the day's new rivals once the open ones are beaten. */
export function openRivals(s: DashSave, day: { today: string; unlimited: boolean; double: boolean }): DashSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? RIVALS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(RIVALS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(RIVALS.length, s.open + NEW_RIVALS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

export const canPlay = (s: DashSave, rival: number) => rival < s.open && (rival === 0 || !!(s.stars[rival - 1] & 1));

/** After a match with a rival. `gift`: beaten for the first time. */
export function afterRival(s: DashSave, rival: number, r: { won: boolean; all: boolean; quick: boolean }): { save: DashSave; gift: boolean; newStars: number } {
  if (!r.won) return { save: { ...s, lost: { rival, times: s.lost.rival === rival ? s.lost.times + 1 : 1 } }, gift: false, newStars: 0 };
  const before = s.stars[rival];
  const mark = before | 1 | (r.all ? 2 : 0) | (r.quick ? 4 : 0);
  const stars = s.stars.map((m, i) => (i === rival ? mark : m));
  return { save: { ...s, stars, lost: { rival: -1, times: 0 }, board: count(stars, s.album, s.board.marathon) }, gift: !(before & 1), newStars: bits(mark) - bits(before) };
}

/** Nib guessed a word: into the album. The same save back if it's no quicker than before. */
export function afterWord(s: DashSave, word: number, ms: number): { save: DashSave; isNew: boolean } {
  const t = Math.max(1, Math.round(ms / 100));
  const had = s.album[word];
  if (had === undefined || (had > 0 && had <= t)) return { save: s, isNew: false };
  const album = s.album.map((a, i) => (i === word ? t : a));
  return { save: { ...s, album, board: count(s.stars, album, s.board.marathon) }, isNew: !had };
}

export const afterMarathon = (s: DashSave, words: number): DashSave => ({ ...s, board: { ...s.board, marathon: Math.max(words, s.board.marathon) } });

const won = (s: DashSave) => RIVALS.filter((_, i) => s.stars[i] & 1).map((r) => r.gift as { pen?: Pen; hat?: Hat });
export const pensWon = (s: DashSave): Pen[] => PENS.filter((p) => p === 'navy' || won(s).some((g) => g.pen === p));
export const hatsWon = (s: DashSave): Hat[] => HATS.filter((h) => h === 'none' || won(s).some((g) => g.hat === h));

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: DashSave, kept: DashSave): DashSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const album = mine.album.map((a, i) => (a && kept.album[i] ? Math.min(a, kept.album[i]) : a || kept.album[i]));
  return {
    ...mine, stars, album, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: count(stars, album, Math.max(mine.board.marathon, kept.board.marathon)),
  };
}
