/** Admin -> Site health: the school's errors from pupils' and teachers' screens (site_errors_list, src/lib/errorLog.ts). */
import { supabase } from '../lib/supabase';
import type { ErrorKind } from '../lib/errorLog';
import { FriendlyError } from './profile';

export interface SiteError {
  kind: ErrorKind;
  page: string;
  message: string;
  source: string;
  browsers: string[];
  times: number;
  /** Different people who saw it (the first 30 a day). */
  people: number;
  /** Up to 5 of their display names. */
  names: string[];
  daysSeen: number;
  firstAt: string;
  lastAt: string;
}

export async function fetchSiteErrors(days: number): Promise<SiteError[]> {
  const { data, error } = await supabase.rpc('site_errors_list', { days });
  if (error || !Array.isArray(data)) {
    throw new FriendlyError(error?.code === '42501' ? 'This page is for school admins.' : 'We couldn’t load the errors. Please try again.');
  }
  return data as SiteError[];
}
