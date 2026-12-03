import { expect, it, vi } from 'vitest';
import { KEEP_MS, settingsReader } from './settingsOf';

it('reads a pupil\'s settings once for a request, again after a few seconds, and never keeps a failed read', async () => {
  let t = 0;
  let fail = false;
  const read = vi.fn(async (player: string) => (fail ? { data: null, error: { code: 'XX000' } } : { data: { player, diamond_enabled: true }, error: null }));
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const settings = settingsReader('diamond', read, () => t);

  // Diamond Drop asks three things on one call: one read.
  const [a, b, c] = await Promise.all([settings('p1'), settings('p1'), settings('p1')]);
  expect(a).toEqual({ player: 'p1', diamond_enabled: true });
  expect(b).toBe(a);
  expect(c).toBe(a);
  expect(read).toHaveBeenCalledTimes(1);
  await settings('p2');
  expect(read).toHaveBeenCalledTimes(2);

  // A teacher's switch reaches the pupil within a few seconds.
  t = KEEP_MS + 1;
  await settings('p1');
  expect(read).toHaveBeenCalledTimes(3);

  // A failed read gives null and the next call tries again.
  t = 3 * KEEP_MS;
  fail = true;
  expect(await settings('p1')).toBeNull();
  fail = false;
  expect(await settings('p1')).toEqual({ player: 'p1', diamond_enabled: true });
  expect(read).toHaveBeenCalledTimes(5);
});
