import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMyProfile = vi.fn();
const signOut = vi.fn(async () => ({ error: null }));
const getSession = vi.fn();
let fire: (event: string, session: unknown) => void = () => {};

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        fire = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signOut: () => signOut(),
      getSession: () => getSession(),
    },
  },
}));
const switchToLinkedAccount = vi.fn();
vi.mock('../data/legacy', () => ({ switchToLinkedAccount: (token: string) => switchToLinkedAccount(token) }));
vi.mock('../data/profile', async (load) => ({ ...(await load<typeof import('../data/profile')>()), fetchMyProfile }));

const { AuthProvider, useAuth } = await import('./AuthContext');
const { FriendlyError, NoProfileError } = await import('../data/profile');

function Who() {
  const { status, message } = useAuth();
  return <p>{status}{message ? `: ${message}` : ''}</p>;
}

const session = { user: { id: 'pupil-1' }, access_token: 't' };
const profile = { id: 'pupil-1', display_name: 'Brave Kiwi', avatar: null, role: 'student', school_admin: false };

describe('loading the profile after sign-in', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fetchMyProfile.mockReset();
    switchToLinkedAccount.mockReset();
    signOut.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('a Wi-Fi hiccup is tried again instead of signing the pupil out', async () => {
    fetchMyProfile.mockRejectedValueOnce(new FriendlyError("We couldn't load your profile. Please try again.")).mockResolvedValue(profile);
    const first = render(<AuthProvider><Who /></AuthProvider>);
    await act(async () => {
      fire('INITIAL_SESSION', session);
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText('signed-in')).toBeInTheDocument();
    expect(fetchMyProfile).toHaveBeenCalledTimes(2);
    expect(signOut).not.toHaveBeenCalled();

    // Another Safari tab signs out: this page's next request comes back "not signed in", so it shows the sign-in screen
    // instead of pretending to be signed in ("Class Warp isn't working right now").
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    await act(async () => {
      window.dispatchEvent(new Event('hub:signed-out-reply'));
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText('signed-out: You were signed out. Please sign in again.')).toBeInTheDocument();

    // A leaver’s linked new email swaps straight into their old account, without retrying.
    first.unmount();
    fetchMyProfile.mockReset();
    signOut.mockClear();
    switchToLinkedAccount.mockResolvedValue(true);
    fetchMyProfile.mockRejectedValueOnce(new NoProfileError('no profile')).mockResolvedValue(profile);
    render(<AuthProvider><Who /></AuthProvider>);
    await act(async () => {
      fire('SIGNED_IN', { user: { id: 'new-email' }, access_token: 'ghost' });
      await vi.runAllTimersAsync();
    });
    expect(switchToLinkedAccount).toHaveBeenCalledWith('ghost');
    expect(fetchMyProfile).toHaveBeenCalledTimes(1);
    expect(signOut).not.toHaveBeenCalled();
    await act(async () => {
      fire('SIGNED_IN', session);
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText('signed-in')).toBeInTheDocument();
  });

  it('still signs out (with a message) if the profile never loads, or a new email has no linked account', async () => {
    fetchMyProfile.mockRejectedValue(new FriendlyError("We couldn't load your profile. Please try again."));
    const first = render(<AuthProvider><Who /></AuthProvider>);
    await act(async () => {
      fire('INITIAL_SESSION', session);
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText("signed-out: We couldn't load your profile. Please try again.")).toBeInTheDocument();
    expect(fetchMyProfile).toHaveBeenCalledTimes(3);
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(switchToLinkedAccount).not.toHaveBeenCalled();
    first.unmount();

    switchToLinkedAccount.mockRejectedValue(new FriendlyError('This email isn’t linked to a Games Hub account. Ask the school office.'));
    fetchMyProfile.mockReset().mockRejectedValue(new NoProfileError('no profile'));
    render(<AuthProvider><Who /></AuthProvider>);
    await act(async () => {
      fire('SIGNED_IN', { user: { id: 'stranger' }, access_token: 'x' });
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText('signed-out: This email isn’t linked to a Games Hub account. Ask the school office.')).toBeInTheDocument();
    expect(signOut).toHaveBeenCalledTimes(2);
  });
});
