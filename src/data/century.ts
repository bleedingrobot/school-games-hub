/**
 * Century Club talking to the server (docs/plans/ladder-100/PLAN.md): `my_century()` for the page, and the `century`
 * function to start a set and mark answers.
 */
import type { Mode, Pick } from '../../shared/century/config';
import type { LiteracyEnd } from '../../shared/literacy/show';
import type { PublicQuestion } from '../../shared/maths/serverQuestions';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

export interface CenturyDay {
  day?: string;
  /** Counted answers in all; `literacy` of them were literacy. */
  answered: number;
  literacy?: number;
  right_answers: number;
  speed: number;
  chill: number;
  speed_sets: number;
  chill_sets: number;
  best_flame: number;
  done_at: string | null;
}

export interface CenturyStats {
  answers: number;
  days_100: number;
  best_day: number;
  streak: number;
  best_streak: number;
  full_weeks: number;
  speed_sets: number;
  chill_sets: number;
  best_flame: number;
  new_skills: number;
}

export interface MyCentury {
  on: boolean;
  today: CenturyDay | null;
  stats: CenturyStats | null;
  week: { day: string; answered: number; done: boolean }[];
}

export async function fetchMyCentury(): Promise<MyCentury> {
  const { data, error } = await supabase.rpc('my_century' as never);
  if (error || !data) throw new FriendlyError('We couldn’t load Century Club.');
  const raw = data as Partial<MyCentury>;
  return { on: raw.on !== false, today: raw.today ?? null, stats: raw.stats ?? null, week: Array.isArray(raw.week) ? raw.week : [] };
}

export interface StartedSet {
  seed: string;
  mode: Mode;
  pick: Pick;
  skills: string[];
  questions: PublicQuestion[];
  checks?: string[];
  counted: number;
}

export interface MarkedReply {
  results: { slot: number; right: boolean; answer: number; counted: boolean; end?: LiteracyEnd }[];
  reached: number[];
  setDone: boolean;
  day: CenturyDay | null;
}

/** Calls the `century` function. Throws a FriendlyError with the server's words (and `code`) when it says no. */
async function callCentury<T>(body: Record<string, unknown>): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new FriendlyError('Please sign in again.');
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/century`, {
      method: 'POST',
      signal: AbortSignal.timeout(12_000),
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new FriendlyError('Century Club couldn’t be reached. Check the internet and try again.');
  }
  let parsed: Record<string, unknown> = {};
  try {
    parsed = (await response.json()) as Record<string, unknown>;
  } catch {
    // An empty reply: the status says what happened.
  }
  if (!response.ok) {
    const error = new FriendlyError(typeof parsed.error === 'string' ? parsed.error : 'Something went wrong. Try again.');
    (error as FriendlyError & { code?: string }).code = typeof parsed.code === 'string' ? parsed.code : undefined;
    throw error;
  }
  return parsed as T;
}

export const startSet = (mode: Mode, pick: Pick, skill?: string) => callCentury<StartedSet>({ action: 'start', mode, pick, ...(skill ? { skill } : {}) });

export const sendAnswers = (seed: string, items: { slot: number; value: number; ms: number }[], flame: number) =>
  callCentury<MarkedReply>({ action: 'answers', seed, items, flame });

/** Show me: a literacy question's answer and why, for the question they are on. */
export const showQuestion = (seed: string, slot: number) => callCentury<LiteracyEnd>({ action: 'show', seed, slot });

/** Daily 100s done, for the ladder-only looks in other games (shared/century/unlocks.ts). 0 if it can't load. */
export async function fetchCenturyDays(): Promise<number> {
  const { data, error } = await supabase.rpc('my_century_days' as never);
  return error || typeof data !== 'number' ? 0 : data;
}
