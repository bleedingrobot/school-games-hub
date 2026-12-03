/**
 * Legacy players (docs/plans/legacy-players/PLAN.md): a Year 6 leaver keeps their account by linking a new Google email to it.
 * The pupil asks on the sign-in screen, a school admin approves on Admin → Leaving pupils, then signing in with the new email
 * swaps straight into the old account (the "legacy" server function hands back a one-time key, like a QR badge).
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config';
import { supabase } from '../lib/supabase';
import { FriendlyError } from './profile';

export type LegacyAskStatus = 'pending' | 'approved' | 'declined';

async function callLegacy(body: object, token?: string): Promise<Record<string, unknown> & { error?: string }> {
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/legacy`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new FriendlyError('Can’t reach the internet. Check the wifi and try again.');
  }
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown> & { error?: string };
  if (!response.ok) throw new FriendlyError(data.error ?? 'That didn’t work. Try again in a minute.');
  return data;
}

/** Sends the request (or checks on one already sent). */
export async function askToKeepAccount(oldEmail: string, newEmail: string): Promise<{ status: LegacyAskStatus; newEmail: string }> {
  const data = await callLegacy({ action: 'ask', oldEmail, newEmail });
  const status = data.status === 'approved' || data.status === 'declined' ? data.status : 'pending';
  return { status, newEmail: typeof data.newEmail === 'string' ? data.newEmail : newEmail.trim().toLowerCase() };
}

/**
 * Signed in with a new email that has no account of its own: if it's linked, sign in to the old account instead.
 * Returns true once the old account is signed in. Throws a FriendlyError saying why not.
 */
export async function switchToLinkedAccount(token: string): Promise<true> {
  const data = await callLegacy({ action: 'claim' }, token);
  if (typeof data.key !== 'string') throw new FriendlyError('That didn’t work. Try again in a minute.');
  const { data: signed, error } = await supabase.auth.verifyOtp({ token_hash: data.key, type: 'magiclink' });
  if (error || !signed.user) throw new FriendlyError('That didn’t work. Try again in a minute.');
  return true;
}

export type LegacyStatus = 'pending' | 'approved' | 'declined' | 'removed';

export interface LegacyRequest {
  id: number;
  status: LegacyStatus;
  player: string;
  name: string;
  realName: string | null;
  className: string | null;
  year: number | null;
  leftYear: number;
  oldEmail: string;
  newEmail: string;
  requestedAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  claimedAt: string | null;
}

/** School admins only: every request, waiting ones first. */
export async function fetchLegacyRequests(): Promise<LegacyRequest[]> {
  const { data, error } = await supabase.rpc('admin_legacy_requests');
  if (error) throw new FriendlyError(error.code === '42501' ? 'Only a school admin can see this.' : 'Couldn’t load the requests. Please try again.');
  return (data ?? []) as LegacyRequest[];
}

/** Approve or decline a waiting request; "decline" on an approved one removes the link. */
export async function decideLegacyRequest(id: number, approve: boolean): Promise<LegacyStatus> {
  const { data, error } = await supabase.rpc('admin_legacy_decide', { request: id, approve });
  if (error) {
    throw new FriendlyError(error.code === '22023' || error.code === '42501' ? error.message : 'That didn’t save. Please try again.');
  }
  return data as LegacyStatus;
}
