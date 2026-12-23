/**
 * Videos a teacher sets as follow-up (docs/plans/khan-lessons/PLAN.md). The database keeps who was set which skill's video and
 * whether they watched it; the videos themselves are in shared/maths/lessons.ts. Every call is checked on the server.
 */
import { supabase } from '../lib/supabase';
import type { FocusScope } from './focus';
import { FriendlyError } from './profile';

function fail(error: { code?: string; message?: string } | null, fallback: string): never {
  if (error?.code && ['22023', '42501'].includes(error.code) && error.message && !error.message.includes('permission denied')) {
    throw new FriendlyError(error.message);
  }
  throw new FriendlyError(fallback);
}

export const readMyLessonVideos = (raw: unknown): string[] => (Array.isArray(raw) ? raw.filter((s): s is string => typeof s === 'string') : []);

/** The skills whose video my teacher set for me and I haven't watched yet, newest first. */
export async function fetchMyLessonVideos(): Promise<string[]> {
  const { data, error } = await supabase.rpc('my_lesson_videos');
  if (error) fail(error, 'We couldn’t load your videos.');
  return readMyLessonVideos(data);
}

/** Tells the teacher's list this one was opened, or watched. A video nobody set is not saved. Never holds the pupil up. */
export async function lessonVideoSeen(skill: string, finished: boolean): Promise<void> {
  try {
    await supabase.rpc('lesson_video_seen', { skill, finished });
  } catch {
    /* only the teacher's tick is lost */
  }
}

export interface SetVideo {
  student: string;
  name: string;
  skill: string;
  setAt: string;
  openedAt: string | null;
  watchedAt: string | null;
}

/** The videos set for a class in the last 28 days, one row for each pupil. */
export async function fetchClassLessonVideos(classId: string): Promise<SetVideo[]> {
  const { data, error } = await supabase.rpc('teacher_lesson_videos', { target_class: classId });
  if (error || !Array.isArray(data)) fail(error, 'We couldn’t load the videos you set.');
  return data as SetVideo[];
}

/** Sets a skill's video. Returns how many pupils got it. */
export async function setLessonVideo(classId: string, scope: FocusScope, targets: string[], skill: string): Promise<number> {
  const { data, error } = await supabase.rpc('teacher_set_lesson_video', {
    target_class: classId,
    scope,
    targets: scope === 'class' ? null : targets,
    skill,
  });
  if (error) fail(error, 'We couldn’t set that video.');
  return Number(data ?? 0);
}

export async function takeBackLessonVideo(classId: string, skill: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_take_back_lesson_video', { target_class: classId, skill });
  if (error) fail(error, 'We couldn’t take that back.');
}
