/** Literacy talking to the database : the subject picked, the player's own literacy ladder, and a class's literacy for its teacher. */
import { parseLiteracyFocus, type LiteracyFocus } from '../../shared/literacy/focus';
import type { LiteracyFact } from '../../shared/literacy/skills';
import type { FactStats } from '../../shared/maths/leitner';
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

/** Saves Maths or Literacy, so the games that have both know which to ask. */
export async function saveMySubject(subject: 'maths' | 'literacy'): Promise<void> {
  const { error } = await supabase.rpc('set_my_subject' as never, { subject } as never);
  if (error) throw new FriendlyError('We couldn’t save your pick.');
}

/** Is literacy open to me? */
export async function fetchLiteracyOpen(): Promise<boolean> {
  const { data, error } = await supabase.rpc('my_literacy_open' as never);
  if (error) throw new FriendlyError('We couldn’t check that.');
  return (data as unknown) === true;
}

/** A literacy record in the shape every ladder's code takes (never timed). */
export type LiteracyRecord = FactStats & LiteracyFact;

export interface MyLiteracyLadder {
  facts: LiteracyRecord[];
  /** The teacher's focus running for me, if any. */
  focus: LiteracyFocus | null;
}

export async function fetchMyLiteracyLadder(): Promise<MyLiteracyLadder> {
  const { data, error } = await supabase.rpc('my_literacy_ladder' as never);
  const raw = data as { facts?: LiteracyRecord[]; focus?: unknown } | null;
  if (error || !Array.isArray(raw?.facts)) throw new FriendlyError('We couldn’t load your literacy ladder.');
  return { facts: raw.facts, focus: parseLiteracyFocus(raw.focus) };
}

// ---------------------------------------------------------------- teachers (migration 20261227073900)

export interface LiteracyStudent {
  id: string;
  name: string;
  /** The part of their school email before the @, as on the maths Skill map. */
  realName: string | null;
  facts: LiteracyRecord[];
  /** The teacher's literacy focus running for them, as the database sends it (parseLiteracyFocus reads it). */
  focus?: unknown;
  /** The question types that became secure in the last 7 days. */
  secured: string[];
  /** The last 7 days: question type, answers, right. */
  week: [key: string, answers: number, right: number][];
}

export interface ClassLiteracy {
  /** Can the class's students use literacy? */
  open: boolean;
  /** Only a school admin can open or close it. */
  mayOpen: boolean;
  students: LiteracyStudent[];
}

export async function fetchClassLiteracy(classId: string): Promise<ClassLiteracy> {
  const { data, error } = await supabase.rpc('teacher_class_literacy' as never, { target_class: classId } as never);
  if (error || !data) throw new FriendlyError('We couldn’t load this class’s literacy.');
  return data as ClassLiteracy;
}

export async function openLiteracyToClass(classId: string, open: boolean): Promise<void> {
  const { error } = await supabase.rpc('literacy_open_class' as never, { target_class: classId, now_open: open } as never);
  if (error) throw new FriendlyError('We couldn’t change that. Please try again.');
}

// ---------------------------------------------------------------- the word games' saves (migration 20261227080117)

/** This player's save of one word game, or null before the first. `won`: how many of its achievements and trophies they have. */
export async function loadWordGame(game: string): Promise<{ stash: unknown; version: number; won: number } | null> {
  const { data, error } = await supabase.rpc('my_word_game' as never, { game } as never);
  if (error) throw new FriendlyError('We couldn’t load your game.');
  return data as { stash: unknown; version: number; won: number } | null;
}

type WordGameSaved = { saved: true; version: number; won: number; counted: boolean } | { saved: false; version: number; stash: unknown };
export async function saveWordGame(game: string, version: number, stash: unknown, finished: boolean): Promise<WordGameSaved> {
  const { data, error } = await supabase.rpc('save_word_game' as never, { game, version, stash, finished } as never);
  if (error || !data) throw new FriendlyError('We couldn’t save your game.');
  return data as WordGameSaved;
}
