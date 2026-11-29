import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();
vi.mock('../lib/supabase', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
const { forgetJuniorClasses } = await import('./juniorClasses');
const { fetchWekaClass } = await import('./weka');
const { fetchTuiClass } = await import('./tui');

beforeEach(() => {
  rpc.mockReset();
  forgetJuniorClasses();
});

describe('junior games class numbers', () => {
  it('one call answers every junior game on the Games tab, and a failure is asked again next time', async () => {
    rpc.mockResolvedValueOnce({ data: { weka: { players: 3, baskets: 1 }, tui: { players: 2, nests: 0 } }, error: null });
    const [weka, tui] = await Promise.all([fetchWekaClass('c1'), fetchTuiClass('c1')]);
    expect(weka).toEqual({ players: 3, baskets: 1 });
    expect(tui).toEqual({ players: 2, nests: 0 });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('teacher_junior_classes', { target_class: 'c1' });

    forgetJuniorClasses();
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'down' } });
    await expect(fetchWekaClass('c2')).rejects.toThrow('Weka’s Stepping Stones');
    rpc.mockResolvedValueOnce({ data: { weka: { players: 1, baskets: 0 } }, error: null });
    expect(await fetchWekaClass('c2')).toEqual({ players: 1, baskets: 0 });
    expect(rpc).toHaveBeenCalledTimes(3);
  });
});
