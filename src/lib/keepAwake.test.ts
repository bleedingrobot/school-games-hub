import { afterEach, describe, expect, it, vi } from 'vitest';
import { holdScreenAwake } from './keepAwake';

function fakeLock() {
  const release = vi.fn(() => Promise.resolve());
  const request = vi.fn(() => Promise.resolve({ release, released: false }));
  Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
  return { request, release };
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock');
});

describe('holdScreenAwake', () => {
  it('asks once for several holders and lets go after the last', async () => {
    const { request, release } = fakeLock();
    const a = holdScreenAwake();
    const b = holdScreenAwake();
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    a();
    expect(release).not.toHaveBeenCalled();
    b();
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('does nothing where the browser has no wake lock', () => {
    expect(() => holdScreenAwake()()).not.toThrow();
  });
});
