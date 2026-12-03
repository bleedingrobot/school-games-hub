import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();
const read = vi.fn();
const select = vi.fn(() => ({ maybeSingle: read }));
const from = vi.fn((table: string) => {
  void table;
  return { select };
});
let authChange: (event: string, session: unknown) => void = () => {};
vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: (...args: unknown[]) => rpc(...args),
    from: (table: string) => from(table),
    auth: {
      onAuthStateChange: (callback: typeof authChange) => {
        authChange = callback;
        return { data: { subscription: { unsubscribe() {} } } };
      },
      signOut: vi.fn(async () => ({ error: null })),
    },
  },
}));
vi.mock('./profile', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./profile')>()),
  fetchMyProfile: vi.fn(async (id: string) => ({ id, display_name: id, avatar: {}, role: 'student' })),
}));

import { AuthProvider } from '../auth/AuthContext';
import { fetchMonstersEnabled} from './monsters';
import { CLASS_KEEP_MS, readSettings } from './classSettings';
import { FRESH_HOME_MS, forgetSettings, forgetSettingsOlderThan, replaceSettingsIfChanged } from './settingsMemory';

const ROW = { monsters_enabled: true, lord_enabled: false, clans_enabled: true, multiplayer_enabled: true, space_maths: 'on', lord_forest_per_day: 3 };
const tableReads = () => from.mock.calls.filter(([table]) => table === 'app_settings').length;

beforeEach(() => {
  rpc.mockReset();
  rpc.mockResolvedValue({ data: true, error: null });
  read.mockReset();
  read.mockResolvedValue({ data: ROW, error: null });
  from.mockClear();
  select.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('the remembered row is forgotten', () => {

  it('on sign-out, when a different pupil signs in, (on the home page) when older than 30 seconds, and a picked class is shared briefly', async () => {
    render(<AuthProvider><p>hub</p></AuthProvider>);
    const signIn = async (id: string) => {
      await act(async () => {
        authChange('SIGNED_IN', { user: { id } });
        await new Promise((r) => setTimeout(r, 5));
      });
    };
    await signIn('pupil-a');
    await fetchMonstersEnabled();
    await signIn('pupil-a'); // the same pupil again (a token refresh): still remembered
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(1);

    await signIn('pupil-b');
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(2);

    await act(async () => {
      authChange('SIGNED_OUT', null);
      await new Promise((r) => setTimeout(r, 5));
    });
    await waitFor(() => expect(tableReads()).toBe(2));
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(3);

    // The home page reads again when the row is older than 30 seconds; other pages keep the 5-minute memory.
    forgetSettings();
    read.mockClear();
    from.mockClear();
    vi.useFakeTimers({ toFake: ['Date'] });
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(1);
    vi.advanceTimersByTime(FRESH_HOME_MS - 1000);
    expect(forgetSettingsOlderThan(FRESH_HOME_MS)).toBe(false); // younger: reused
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(1);
    vi.advanceTimersByTime(2000);
    await fetchMonstersEnabled(); // other pages ask with the 5-minute rule: still reused at 31 s
    expect(tableReads()).toBe(1);
    expect(forgetSettingsOlderThan(FRESH_HOME_MS)).toBe(true); // older: the home page reads it again
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(2);

    // Tab return: an unchanged row means no remount; a changed one is put in place and does.
    expect(replaceSettingsIfChanged({ ...ROW })).toBe(false);
    expect(replaceSettingsIfChanged({ ...ROW, lord_enabled: true })).toBe(true);
    await fetchMonstersEnabled();
    expect(tableReads()).toBe(2);

    // A teacher's picked class: the Games tab's ~40 switches share one read, a failed read is asked again, a saved setting
    // drops it at once, and after CLASS_KEEP_MS it is read again.
    const classReads = () => rpc.mock.calls.filter(([name]) => name === 'teacher_class_settings').length;
    rpc.mockReset();
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'down' } });
    expect(await readSettings([], 'class-1')).toBeNull();
    rpc.mockResolvedValue({ data: ROW, error: null });
    const rows = await Promise.all(Array.from({ length: 40 }, () => readSettings([], 'class-1')));
    expect(rows.every((row) => row?.monsters_enabled === true)).toBe(true);
    expect(classReads()).toBe(2);
    await readSettings([], 'class-2');
    expect(classReads()).toBe(3);
    forgetSettings(); // a teacher saved a setting
    await readSettings([], 'class-1');
    expect(classReads()).toBe(4);
    vi.advanceTimersByTime(CLASS_KEEP_MS + 1);
    await readSettings([], 'class-1');
    expect(classReads()).toBe(5);
  });
});
