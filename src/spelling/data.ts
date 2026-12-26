/** Weekly spelling tests: the database calls (migration …_spelling_tests.sql). Every call checks who is asking. */
import type { Activity, DayPlan } from '../../shared/spelling/days';
import type { Colour } from '../../shared/spelling/weeks';
import { FriendlyError } from '../data/profile';
import { supabase } from '../lib/supabase';

export type Stage = 'practice' | 'test' | 'closed';
export type GoKind = 'first' | 'test';

/** A word in a set week, with everything a student's screen needs, so later changes to the word bank never change a test. */
export interface Item {
  word: string;
  parts: string[];
  sentence: string;
  /** Bella's clips: the word, and its sentence. */
  clip: string;
  say: string;
  colours: Colour[];
}
export interface TeacherWeek {
  id: number;
  title: string;
  rule: string;
  practice: string | null;
  year: number | null;
  week: number | null;
  items: Item[];
  firstTry: boolean;
  /** The daily plan and the Monday it starts on, or null for a week without one. */
  days: DayPlan | null;
  starts: string | null;
  stage: Stage;
  createdAt: string;
  started: boolean;
  tested: number;
}
export type WeekDraft = Pick<TeacherWeek, 'title' | 'rule' | 'practice' | 'year' | 'week' | 'items' | 'firstTry' | 'days' | 'starts'>;
export interface SpellingStudent {
  id: string;
  name: string;
  /** Their login name, for a teacher who hasn't hidden real names. */
  realName: string | null;
  colour: Colour;
}
export interface ClassSpelling {
  open: boolean;
  mayOpen: boolean;
  students: SpellingStudent[];
  weeks: TeacherWeek[];
  asks: { word: string; sentence: string }[];
}
export interface ResultWord {
  word: string;
  parts: string[];
  back: boolean;
  typed: string | null;
  right: boolean | null;
  changed: boolean;
}
export interface ResultGo {
  id: number;
  kind: GoKind;
  again: boolean;
  done: boolean;
  colour: Colour;
  words: ResultWord[];
}
export interface StudentResult {
  student: string;
  practised: number;
  /** The days whose activity they have done (0 is Monday). Not the first try or the test: their goes say. */
  days: number[];
  goes: ResultGo[];
}

export interface PracticeWord extends Omit<Item, 'colours'> {
  times: number;
  /** Missed in the first try (or there wasn't one). With a daily plan the rest of the list comes too. */
  missed: boolean;
}
export interface MyDay {
  day: number;
  activity: Activity;
  opens: string;
  open: boolean;
  done: boolean;
}
export interface MyWeek {
  id: number;
  title: string;
  rule: string;
  stage: Stage;
  firstTry: boolean;
  first: number | null;
  firstDone: boolean;
  test: number | null;
  testDone: boolean;
  testAgain: boolean;
  score: number | null;
  outOf: number | null;
  days: MyDay[] | null;
  practice: PracticeWord[];
}
export interface MySpelling {
  weeks: MyWeek[];
  toWin: string[];
  won: string[];
}
export interface GoWord {
  clip: string;
  say: string;
  typed: string | null;
  /** Only once the go is finished. */
  word?: string;
  parts?: string[];
  back?: boolean;
  right?: boolean;
}
export interface Go {
  id: number;
  week: number;
  kind: GoKind;
  again: boolean;
  done: boolean;
  words: GoWord[];
}

async function call<T>(name: string, args: Record<string, unknown>, sorry: string): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    const ours = ['22023', '42501', '55000'].includes(error.code ?? '') && error.message && !error.message.includes('permission denied');
    throw new FriendlyError(ours ? error.message : sorry);
  }
  return data as T;
}

const LOAD = 'We couldn’t load the spelling. Check the internet and try again.';
const SAVE = 'That didn’t save. Check the internet and try again.';

export const fetchClassSpelling = (classId: string) => call<ClassSpelling>('spelling_class', { target_class: classId }, LOAD);
export const saveWeek = (classId: string, id: number | null, details: WeekDraft) => call<number>('spelling_week_save', { target_class: classId, target: id, details }, SAVE);
export const setDays = (week: number, days: DayPlan | null, starts: string | null) => call<void>('spelling_week_days', { target: week, new_days: days, new_starts: starts }, SAVE);
export const setStage = (week: number, stage: Stage | 'away') => call<void>('spelling_week_stage', { target: week, new_stage: stage }, SAVE);
export const setColour = (classId: string, students: string[], colour: Colour) => call<void>('spelling_set_colour', { target_class: classId, students, new_colour: colour }, SAVE);
export const fetchResults = (week: number) => call<StudentResult[]>('spelling_results', { target: week }, LOAD);
export const changeMark = (go: number, pos: number, right: boolean | null) => call<void>('spelling_change_mark', { target: go, at_pos: pos, now_right: right }, SAVE);
export const letAgain = (week: number, student: string) => call<void>('spelling_let_again', { target: week, target_student: student }, SAVE);
export const askForWord = (word: string, sentence: string) => call<void>('spelling_ask', { new_word: word, new_sentence: sentence }, SAVE);
export const unaskWord = (word: string) => call<void>('spelling_unask', { old_word: word }, SAVE);
export const openToClass = (classId: string, open: boolean) => call<void>('spelling_open_class', { target_class: classId, now_open: open }, SAVE);

/** A teacher trying a week as a green, blue or red student. */
export interface Trying {
  week: number;
  colour: Colour;
}
export const fetchMySpelling = (trying: Trying | null) => call<MySpelling>('my_spelling', { try_week: trying?.week ?? null, try_colour: trying?.colour ?? null }, LOAD);
export const startGo = (week: number, kind: GoKind, trying: Trying | null) => call<Go>('spelling_start', { target: week, new_kind: kind, try_colour: trying?.colour ?? null }, 'That didn’t open. Check the internet and try again.');
export const saveWord = (go: number, pos: number, typed: string) => call<'ok' | 'closed' | 'done' | 'not-yours'>('spelling_save', { target: go, at_pos: pos, new_typed: typed }, SAVE);
export const finishGo = (go: number) => call<Go>('spelling_finish', { target: go }, 'We couldn’t finish that. Your words are saved. Try again.');
export const notePractised = (week: number, word: string) => call<void>('spelling_practise', { target: week, new_word: word }, SAVE);
export const dayDone = (week: number, day: number) => call<void>('spelling_day_done', { target: week, at_day: day }, SAVE);
